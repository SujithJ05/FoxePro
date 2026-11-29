import fs from 'node:fs';
import path from 'node:path';

const MEDIA = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.mp4', '.webm']);

export type Sample = {
  slug: string;
  title: string;
  description: string;
  category: string;
  order: number;
  image?: string;
  video?: string;
  script?: string;
  preview?: string;
};

type Draft = {
  slug: string;
  title: string;
  description: string;
  category: string;
  order: number;
  image?: string;
  video?: string;
  script?: string;
  preview?: string;
};

function titleFromSlug(slug: string) {
  const words = slug.replace(/[-_]+/g, ' ').trim();
  return words.replace(/\b\w/g, (letter) => letter.toUpperCase());
}

/**
 * Samples live in public/samples/<service>/.
 * A new image, video, text file, or site folder is picked up on the next build.
 * Add a matching .json file when the card needs a specific title, description, or order.
 */
export function getSamples(service: string): Sample[] {
  const dir = path.join(process.cwd(), 'public', 'samples', service);
  if (!fs.existsSync(dir)) return [];

  const groups = new Map<string, Draft>();
  const group = (slug: string) => {
    let entry = groups.get(slug);
    if (!entry) {
      entry = { slug, title: titleFromSlug(slug), description: '', category: '', order: 0 };
      groups.set(slug, entry);
    }
    return entry;
  };

  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    if (item.name.startsWith('.')) continue;

    if (item.isDirectory()) {
      if (fs.existsSync(path.join(dir, item.name, 'index.html'))) {
        group(item.name).preview = `${item.name}/index.html`;
      }
      continue;
    }

    const ext = path.extname(item.name).toLowerCase();
    const slug = path.basename(item.name, ext);
    const filePath = path.join(dir, item.name);

    if (ext === '.json') {
      const data = JSON.parse(fs.readFileSync(filePath, 'utf8')) as Partial<Sample>;
      const entry = group(slug);
      if (data.title) entry.title = data.title;
      if (data.description) entry.description = data.description;
      if (data.category) entry.category = data.category;
      if (typeof data.order === 'number') entry.order = data.order;
      if (data.preview) entry.preview = data.preview;
      continue;
    }

    if (ext === '.txt') {
      group(slug).script = fs.readFileSync(filePath, 'utf8').trim();
      continue;
    }

    if (!MEDIA.has(ext)) continue;
    const entry = group(slug);
    const url = `/samples/${service}/${item.name}`;
    if (ext === '.mp4' || ext === '.webm') entry.video = url;
    else entry.image = url;
  }

  return [...groups.values()]
    .filter((sample) => sample.image || sample.video || sample.script || sample.preview)
    .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
}
