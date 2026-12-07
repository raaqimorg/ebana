import { satteri } from '@astrojs/markdown-satteri';
import ranges from '@fontsource-variable/noto-naskh-arabic/unicode.json' with { type: 'json' };
import { defineConfig, fontProviders } from 'astro/config';
import { blocks } from './src/lib/blocks';
import { SITE } from './src/lib/site';
import { tables } from './src/lib/tables';

const NOTO_FILES = '@fontsource-variable/noto-naskh-arabic/files';

export default defineConfig({
  output: 'static',
  site: SITE.url,
  trailingSlash: 'always',
  markdown: {
    processor: satteri({ hastPlugins: [tables, blocks] }),
  },
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Noto Naskh Arabic',
      cssVariable: '--font-reading',
      fallbacks: ['Geeza Pro', 'serif'],
      optimizedFallbacks: false,
      options: {
        variants: [
          {
            src: [`${NOTO_FILES}/noto-naskh-arabic-arabic-wght-normal.woff2`],
            weight: '400 700',
            style: 'normal',
            unicodeRange: [ranges.arabic],
          },
          {
            src: [`${NOTO_FILES}/noto-naskh-arabic-latin-wght-normal.woff2`],
            weight: '400 700',
            style: 'normal',
            unicodeRange: [ranges.latin],
          },
        ],
      },
    },
  ],
});
