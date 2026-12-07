import { satteri } from '@astrojs/markdown-satteri';
import ranges from '@fontsource/ibm-plex-sans-arabic/unicode.json' with { type: 'json' };
import { defineConfig, fontProviders } from 'astro/config';
import { blocks } from './src/lib/blocks';
import { marks } from './src/lib/marks';
import { SITE } from './src/lib/site';
import { tables } from './src/lib/tables';

const PLEX_FILES = '@fontsource/ibm-plex-sans-arabic/files';

const plex = (subset: 'arabic' | 'latin', weight: number): string =>
  `${PLEX_FILES}/ibm-plex-sans-arabic-${subset}-${String(weight)}-normal.woff2`;

export default defineConfig({
  output: 'static',
  site: SITE.url,
  trailingSlash: 'always',
  markdown: {
    processor: satteri({ hastPlugins: [tables, blocks, marks], features: { rawHtml: true } }),
  },
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'IBM Plex Sans Arabic',
      cssVariable: '--font-ui',
      fallbacks: ['system-ui', 'sans-serif'],
      optimizedFallbacks: false,
      options: {
        variants: [
          {
            src: [plex('arabic', 400)],
            weight: 400,
            style: 'normal',
            unicodeRange: [ranges.arabic],
          },
          { src: [plex('latin', 400)], weight: 400, style: 'normal', unicodeRange: [ranges.latin] },
          {
            src: [plex('arabic', 600)],
            weight: 600,
            style: 'normal',
            unicodeRange: [ranges.arabic],
          },
          { src: [plex('latin', 600)], weight: 600, style: 'normal', unicodeRange: [ranges.latin] },
          {
            src: [plex('arabic', 700)],
            weight: 700,
            style: 'normal',
            unicodeRange: [ranges.arabic],
          },
          { src: [plex('latin', 700)], weight: 700, style: 'normal', unicodeRange: [ranges.latin] },
        ],
      },
    },
  ],
});
