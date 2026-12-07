import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = join(import.meta.dirname, '..', '..');
const TASHKEEL = /[ً-ْٰ]/u;
const TABLE_RULE = /^\|[\s:|-]+\|$/u;

const filesIn = (folder: string, extensions: readonly string[]): string[] =>
  readdirSync(join(ROOT, folder), { recursive: true, encoding: 'utf8' })
    .filter((path) => extensions.some((extension) => path.endsWith(extension)))
    .filter((path) => !path.endsWith('.test.ts'))
    .map((path) => join(ROOT, folder, path));

const linesWithTashkeel = (
  path: string,
  isInterface: (line: string, next: string | undefined) => boolean
): string[] => {
  const lines = readFileSync(path, 'utf8').split('\n');
  return lines
    .map((line, index) => ({ line, index }))
    .filter(({ line, index }) => isInterface(line, lines[index + 1]) && TASHKEEL.test(line))
    .map(({ index }) => `${relative(ROOT, path)}:${String(index + 1)}`);
};

describe('the interface text', () => {
  it('carries no tashkeel in the source', () => {
    const found = filesIn('src', ['.astro', '.ts', '.css']).flatMap((path) =>
      linesWithTashkeel(path, () => true)
    );
    expect(found).toEqual([]);
  });

  it('carries no tashkeel in the titles, headings, and table headers of the book', () => {
    const found = filesIn('content', ['.md']).flatMap((path) =>
      linesWithTashkeel(
        path,
        (line, next) =>
          line.startsWith('#') ||
          line.startsWith('title:') ||
          (line.startsWith('|') && next !== undefined && TABLE_RULE.test(next))
      )
    );
    expect(found).toEqual([]);
  });
});
