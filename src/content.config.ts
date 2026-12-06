import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const BASE = './content';

const idFromPath = ({ entry }: { entry: string }): string =>
  entry.replace(/\/index\.md$/u, '').replace(/\.md$/u, '');

const book = defineCollection({
  loader: glob({ base: BASE, pattern: 'index.md', generateId: idFromPath }),
  schema: z.strictObject({
    title: z.string().min(1),
    author: z.string().min(1),
    subject: z.string().min(1),
    description: z.string().min(1),
  }),
});

const sections = defineCollection({
  loader: glob({ base: BASE, pattern: ['**/*.md', '!index.md'], generateId: idFromPath }),
  schema: z.strictObject({
    title: z.string().min(1),
    description: z.string().min(1).optional(),
  }),
});

export const collections = { book, sections };
