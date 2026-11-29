import { getCollection } from 'astro:content';
import { getSamples } from './samples';
import { getInstagramProfile, totalFollowers } from './instagram';

/**
 * Campaigns belong to the Performance Marketing service, so their videos live inside that
 * service's samples folder: public/samples/performance-marketing/<campaign>/
 */
export const CAMPAIGN_SERVICE = 'performance-marketing';

/**
 * Campaigns come from src/content/campaigns/*.json. A campaign shows on the live site once it has
 * at least one creator profile or one video. Until then it is a draft: visible in `npm run dev`
 * (marked as draft) and left out of the production build.
 */
export async function getCampaigns() {
  const entries = (await getCollection('campaigns')).sort((a, b) => a.data.order - b.data.order);

  const campaigns = entries.map((entry) => {
    const profiles = entry.data.profiles.map(getInstagramProfile);
    const media = getSamples(`${CAMPAIGN_SERVICE}/${entry.id}`);
    const videos = media.filter((sample) => sample.video);
    return {
      id: entry.id,
      ...entry.data,
      profiles,
      media,
      videoCount: videos.length,
      followers: totalFollowers(profiles),
      published: profiles.length > 0 || media.length > 0,
    };
  });

  return campaigns
    .filter((campaign) => campaign.published || import.meta.env.DEV)
    .map((campaign, index) => ({ ...campaign, number: String(index + 1).padStart(2, '0') }));
}

export type Campaign = Awaited<ReturnType<typeof getCampaigns>>[number];
