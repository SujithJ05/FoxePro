/**
 * Refreshes name, follower count and profile picture for every profile in
 * src/data/instagram.json, using Instagram's official Graph API (Business Discovery).
 *
 * Needs two values, set as environment variables (or in .env for local runs):
 *   INSTAGRAM_BUSINESS_ID    id of FoxePro's own Instagram Business/Creator account
 *   INSTAGRAM_ACCESS_TOKEN   Graph API token for that account
 * Optional: GRAPH_API_VERSION, for example v23.0. Unset uses Meta's default.
 *
 * Without credentials it does nothing and exits cleanly, so builds never break.
 * If one profile fails (for example it is a personal account), its previous data is kept.
 * A number is only ever written when Instagram returned it.
 */
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const dataFile = path.join(root, 'src', 'data', 'instagram.json');
const avatarDir = path.join(root, 'public', 'instagram');

// Minimal .env reader so local runs work without extra packages.
const envFile = path.join(root, '.env');
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (match && !(match[1] in process.env)) process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, '');
  }
}

const businessId = process.env.INSTAGRAM_BUSINESS_ID?.trim();
const token = process.env.INSTAGRAM_ACCESS_TOKEN?.trim();
const version = process.env.GRAPH_API_VERSION?.trim();

if (!businessId || !token) {
  console.log('[instagram] INSTAGRAM_BUSINESS_ID / INSTAGRAM_ACCESS_TOKEN not set. Keeping the existing data.');
  process.exit(0);
}

const registry = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
const endpoint = `https://graph.facebook.com/${version ? `${version}/` : ''}${businessId}`;
let changed = false;
let failures = 0;

async function lookup(handle) {
  const fields = `business_discovery.username(${handle}){username,name,followers_count,profile_picture_url}`;
  const url = `${endpoint}?fields=${encodeURIComponent(fields)}&access_token=${encodeURIComponent(token)}`;
  const response = await fetch(url);
  const body = await response.json().catch(() => ({}));
  if (!response.ok || !body.business_discovery) {
    throw new Error(body.error?.message ?? `HTTP ${response.status}`);
  }
  return body.business_discovery;
}

async function saveAvatar(handle, remoteUrl) {
  // Instagram picture links expire and cannot be hot-linked, so the file is stored with the site.
  const response = await fetch(remoteUrl);
  if (!response.ok) throw new Error(`avatar HTTP ${response.status}`);
  fs.mkdirSync(avatarDir, { recursive: true });
  const file = `${handle.replace(/[^a-z0-9._-]/gi, '_')}.jpg`;
  fs.writeFileSync(path.join(avatarDir, file), Buffer.from(await response.arrayBuffer()));
  return `/instagram/${file}`;
}

for (const [handle, entry] of Object.entries(registry)) {
  try {
    const info = await lookup(handle);
    const next = { ...entry };
    if (info.name) next.name = info.name;
    if (typeof info.followers_count === 'number') {
      next.followers = info.followers_count;
      next.updatedAt = new Date().toISOString();
    }
    if (info.profile_picture_url) {
      try {
        next.avatar = await saveAvatar(handle, info.profile_picture_url);
      } catch (error) {
        console.warn(`[instagram] ${handle}: picture not updated (${error.message})`);
      }
    }
    if (JSON.stringify(next) !== JSON.stringify(entry)) changed = true;
    registry[handle] = next;
    console.log(`[instagram] ${handle}: ${next.followers ?? 'no follower count'}`);
  } catch (error) {
    failures += 1;
    console.warn(`[instagram] ${handle}: skipped, previous data kept (${error.message})`);
  }
}

if (changed) fs.writeFileSync(dataFile, `${JSON.stringify(registry, null, 2)}\n`);
console.log(`[instagram] Done. ${changed ? 'Data updated.' : 'No changes.'}${failures ? ` ${failures} profile(s) skipped.` : ''}`);
