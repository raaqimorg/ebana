import { describe, expect, it } from 'bun:test';
import { imagesIn, pathsIn } from './check.ts';

describe('pathsIn', () => {
  it('reads every page path from the sitemap', () => {
    const sitemap =
      '<urlset><url><loc>https://ebana.raaqim.org/</loc></url><url><loc>https://ebana.raaqim.org/al-kalam/</loc></url></urlset>';
    expect(pathsIn(sitemap)).toEqual(['/', '/al-kalam/']);
  });
});

describe('imagesIn', () => {
  it('reads the share card path from a page', () => {
    const html =
      '<meta property="og:image" content="https://ebana.raaqim.org/opengraph/home-1a2b3c4d.png" />';
    expect(imagesIn(html)).toEqual(['/opengraph/home-1a2b3c4d.png']);
  });
});
