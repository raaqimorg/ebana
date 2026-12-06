import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { buildOutline, type OutlineNode } from './outline';

export type Book = {
  readonly entry: CollectionEntry<'book'>;
  readonly outline: readonly OutlineNode[];
};

export const loadBook = async (): Promise<Book> => {
  const [entry, sections] = await Promise.all([
    getEntry('book', 'index'),
    getCollection('sections'),
  ]);
  if (entry === undefined) throw new Error('content/index.md is missing');
  const outline = buildOutline(
    sections.map((section) => ({
      id: section.id,
      title: section.data.title,
      isFolder: section.filePath?.endsWith('/index.md') ?? false,
    }))
  );
  return { entry, outline };
};
