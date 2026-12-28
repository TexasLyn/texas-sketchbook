import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { accents } from './lib/colors';
import { glob } from 'astro/loaders';

const writing = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/writing' }),
  schema: z.object({
    title: z.string(),
    subtitle: z.string().optional(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    featured: z.boolean().default(false),
    demo: z.boolean().default(true),
    draft: z.boolean().default(false),
    accent: z.enum(accents).default('lavender'),
    sketch: z.enum(['before-after', 'tunnel', 'infra', 'matrix']).optional(),
  }),
});

const notes = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/notes' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    demo: z.boolean().default(true),
    draft: z.boolean().default(false),
  }),
});

export const collections = { writing, notes };
