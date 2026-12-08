import { describe, expect, it } from 'vitest';
import { hashOf, manifestOf, pathOf, serviceWorkerOf, type Built } from './offline';

const bytes = (text: string): Uint8Array => new TextEncoder().encode(text);

const built: Built = {
  pages: [
    ['index.html', bytes('book')],
    ['al-kalimah/index.html', bytes('part')],
    ['al-kalimah/anwa-al-kalimah/index.html', bytes('lesson')],
    ['404.html', bytes('missing')],
    ['sitemap.xml', bytes('<urlset/>')],
  ],
  files: ['_astro/site.abc.css', '_astro/fonts/naskh.ttf'],
};

describe('pathOf', () => {
  it('names a page by the path it is served at', () => {
    expect(pathOf('index.html')).toBe('/');
    expect(pathOf('al-kalimah/anwa-al-kalimah/index.html')).toBe('/al-kalimah/anwa-al-kalimah/');
  });

  it('names no path for a file that is not a page', () => {
    expect(pathOf('404.html')).toBeUndefined();
    expect(pathOf('sitemap.xml')).toBeUndefined();
  });
});

describe('manifestOf', () => {
  const manifest = manifestOf(built);

  it('fingerprints every page and nothing else', () => {
    expect(manifest.pages).toEqual({
      '/': hashOf(bytes('book')),
      '/al-kalimah/': hashOf(bytes('part')),
      '/al-kalimah/anwa-al-kalimah/': hashOf(bytes('lesson')),
    });
  });

  it('prefetches every page and every built file', () => {
    expect(manifest.prefetch).toEqual([
      '/',
      '/al-kalimah/',
      '/al-kalimah/anwa-al-kalimah/',
      '/_astro/fonts/naskh.ttf',
      '/_astro/site.abc.css',
    ]);
  });
});

describe('serviceWorkerOf', () => {
  it('names a new manifest, and so a new worker, when one page changes', () => {
    const before = serviceWorkerOf(manifestOf(built), '');
    const after = serviceWorkerOf(
      manifestOf({
        ...built,
        pages: [['index.html', bytes('book, revised')], ...built.pages.slice(1)],
      }),
      ''
    );
    expect(after.file).not.toBe(before.file);
    expect(after.worker).not.toBe(before.worker);
  });

  it('keeps the same worker when nothing changes', () => {
    expect(serviceWorkerOf(manifestOf(built), '').worker).toBe(
      serviceWorkerOf(manifestOf(built), '').worker
    );
  });
});
