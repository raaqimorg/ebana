import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CARD_SIZE } from './lib/card';
import { hashOf, SERVICE_WORKER } from './lib/offline';
import { SITE } from './lib/site';

const ROOT = join(import.meta.dirname, '..');
const DIST = join(ROOT, 'dist');
const CARDS = join(ROOT, 'public', 'opengraph');

const files = (folder: string, ending: string): string[] =>
  readdirSync(folder, { recursive: true, encoding: 'utf8' }).filter((file) =>
    file.endsWith(ending)
  );

const pages = files(DIST, '.html').map((file) => ({
  file,
  html: readFileSync(join(DIST, file), 'utf8'),
}));

const meta = (html: string, key: string): string | undefined =>
  new RegExp(`<meta (?:property|name)="${key}" content="([^"]*)"`, 'u').exec(html)?.[1];

const imageOf = (html: string): string => {
  const url = meta(html, 'og:image');
  if (url === undefined) throw new Error('no og:image');
  return url;
};

const articleOf = (html: string): { image?: string } | undefined =>
  [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gu)]
    .map((match): { '@type'?: string; image?: string } => JSON.parse(match[1] ?? '{}'))
    .find((data) => data['@type'] === 'Article');

describe('the share card', () => {
  it('finds the built pages', () => {
    expect(pages.length).toBeGreaterThan(1);
  });

  it.each(pages)('$file points at a card the build ships', ({ html }) => {
    const url = imageOf(html);
    expect(url.startsWith(`${SITE.url}/opengraph/`)).toBe(true);
    expect(existsSync(join(DIST, new URL(url).pathname))).toBe(true);
    expect(meta(html, 'og:image:width')).toBe(String(CARD_SIZE.width));
    expect(meta(html, 'og:image:height')).toBe(String(CARD_SIZE.height));
    expect(meta(html, 'og:image:alt')).toBe(/<title>(.*?)<\/title>/u.exec(html)?.[1]);
    expect(meta(html, 'twitter:card')).toBe('summary_large_image');
  });

  it.each(pages.filter(({ html }) => articleOf(html) !== undefined))(
    '$file gives its Article the same card',
    ({ html }) => {
      expect(articleOf(html)?.image).toBe(imageOf(html));
    }
  );

  it('ships no card that no page uses', () => {
    const used = new Set(pages.map(({ html }) => new URL(imageOf(html)).pathname));
    const unused = files(CARDS, '.png').filter((file) => !used.has(`/opengraph/${file}`));
    expect(unused).toEqual([]);
  });
});

describe('the service worker', () => {
  const worker = readFileSync(join(DIST, SERVICE_WORKER), 'utf8');
  const manifest = JSON.parse(/^self\.MANIFEST = (.*);$/mu.exec(worker)?.[1] ?? '{}') as {
    hashes: string;
    prefetch: string[];
  };
  const hashes = JSON.parse(readFileSync(join(DIST, manifest.hashes), 'utf8')) as Record<
    string,
    string
  >;

  it('fingerprints every page as the build ships it', () => {
    const wrong = Object.entries(hashes).filter(
      ([path, hash]) => hashOf(readFileSync(join(DIST, path, 'index.html'))) !== hash
    );
    expect(wrong).toEqual([]);
  });

  it('fingerprints every page in the sitemap', () => {
    const sitemap = readFileSync(join(DIST, 'sitemap.xml'), 'utf8');
    const paths = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/gu)].map(
      (match) => new URL(match[1] ?? '').pathname
    );
    expect(Object.keys(hashes).toSorted()).toEqual(paths.toSorted());
  });

  it('prefetches only files the build ships', () => {
    const missing = manifest.prefetch.filter(
      (path) => !Object.hasOwn(hashes, path) && !existsSync(join(DIST, path))
    );
    expect(missing).toEqual([]);
  });
});

describe('indexing', () => {
  it('keeps the missing page out of search', () => {
    const missing = pages.find(({ file }) => file === '404.html');
    expect(missing === undefined ? undefined : meta(missing.html, 'robots')).toBe('noindex');
  });

  it.each(pages.filter(({ file }) => file !== '404.html'))('$file can be indexed', ({ html }) => {
    expect(meta(html, 'robots')).toBeUndefined();
  });
});
