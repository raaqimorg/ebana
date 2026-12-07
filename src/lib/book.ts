import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { readingMinutes } from './markdown';
import { buildOutline, type OutlineNode } from './outline';

export type Note = {
  readonly minutes: number;
};

export type Book = {
  readonly entry: CollectionEntry<'book'>;
  readonly outline: readonly OutlineNode[];
  readonly notes: ReadonlyMap<string, Note>;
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
  const notes = new Map(
    sections.map((section): [string, Note] => [
      section.id,
      { minutes: readingMinutes(section.body ?? '') },
    ])
  );
  return { entry, outline, notes };
};
