import registry from '../data/instagram.json';

/**
 * Every Instagram profile on the site is listed in src/data/instagram.json.
 * Only `url` is required. `name`, `followers`, `avatar` and `updatedAt` are filled in
 * by scripts/update-instagram.mjs from Instagram's official API. Nothing here is guessed:
 * a field that has no data is simply not shown.
 */
type Entry = {
  url: string;
  name?: string;
  followers?: number;
  avatar?: string;
  updatedAt?: string;
};

export type InstagramProfile = {
  handle: string;
  url: string;
  name?: string;
  followers?: number;
  followersLabel?: string;
  avatar?: string;
  updatedAt?: string;
};

const entries = registry as Record<string, Entry>;
const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });

export function formatFollowers(count: number) {
  return compact.format(count);
}

export function getInstagramProfile(handleOrUrl: string): InstagramProfile {
  const wanted = handleOrUrl.replace(/^@/, '').toLowerCase();
  const match = Object.entries(entries).find(([handle]) => handle.toLowerCase() === wanted);
  if (!match) {
    throw new Error(`"${handleOrUrl}" is not listed in src/data/instagram.json. Add it there first.`);
  }

  const [handle, entry] = match;
  const hasFollowers = typeof entry.followers === 'number' && entry.followers >= 0;

  return {
    handle,
    url: entry.url,
    name: entry.name || undefined,
    followers: hasFollowers ? entry.followers : undefined,
    followersLabel: hasFollowers ? formatFollowers(entry.followers as number) : undefined,
    avatar: entry.avatar || undefined,
    updatedAt: entry.updatedAt || undefined,
  };
}

/** Sum of followers, or undefined unless every profile has a known count (no partial totals). */
export function totalFollowers(profiles: InstagramProfile[]) {
  if (profiles.length === 0) return undefined;
  if (profiles.some((profile) => profile.followers === undefined)) return undefined;
  return profiles.reduce((sum, profile) => sum + (profile.followers as number), 0);
}
