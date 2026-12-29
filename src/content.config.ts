import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string().default(''),
    date: z.coerce.date(),
    coverImage: z.string().default(''),
    keywords: z.string().default(''),
    aiDesc: z.string().default(''),
    audio: z.string().default(''),
    audioLabel: z.string().default(''),
    audioAi: z.boolean().default(false),
    toc: z
      .array(
        z.object({
          id: z.string(),
          label: z.string(),
          depth: z.number().int().min(2).max(3).default(2),
        })
      )
      .default([]),
    draft: z.boolean().default(false),
    notify: z.boolean().default(true),
  }),
});

export const collections = { blog };
