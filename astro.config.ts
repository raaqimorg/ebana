import { satteri } from '@astrojs/markdown-satteri';
import { defineConfig } from 'astro/config';
import { SITE } from './src/lib/site';
import { tables } from './src/lib/tables';

export default defineConfig({
  output: 'static',
  site: SITE.url,
  trailingSlash: 'always',
  markdown: {
    processor: satteri({ hastPlugins: [tables] }),
  },
});
