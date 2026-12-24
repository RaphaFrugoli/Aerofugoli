// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readFileSync } from 'node:fs';

const site = JSON.parse(readFileSync(new URL('./src/data/site.json', import.meta.url), 'utf8'));

export default defineConfig({
  site: 'https://frugoliaero.cloud',
  trailingSlash: 'ignore',
  integrations: [
    sitemap({
      filter: (page) => site.cursoAtivo || !page.includes('/curso'),
    }),
  ],
  image: {
    layout: 'constrained',
    responsiveStyles: true,
  },
});
