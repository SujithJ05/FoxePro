import { defineCollection, z } from 'astro:content';

const services = defineCollection({
  type: 'data',
  schema: z.object({
    title: z.string(),
    description: z.string(),
    icon: z.string(),
    href: z.string(),
    colorClass: z.string(),
    iconColor: z.string(),
    order: z.number(),
    // Optional small tag on the home page card, for example "Coming soon".
    badge: z.string().optional(),
  }),
});

const creators = defineCollection({
  type: 'data',
  schema: ({ image }) => z.object({
    name: z.string(),
    role: z.string(),
    quote: z.string(),
    image: image(),
    order: z.number(),
  }),
});

// One file per campaign in src/content/campaigns/. Videos are picked up from
// public/samples/performance-marketing/<file name>/. Profiles are handles from src/data/instagram.json.
const campaigns = defineCollection({
  type: 'data',
  schema: z.object({
    title: z.string(),
    brand: z.string().optional(),
    format: z.string().default('Creator campaign'),
    summary: z.string(),
    order: z.number(),
    profiles: z.array(z.string()).default([]),
    // Only add real, verified results here. Leave empty to hide the block.
    highlights: z.array(z.object({ label: z.string(), value: z.string() })).default([]),
  }),
});

export const collections = { services, creators, campaigns };
