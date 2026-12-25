// @ts-check
import { defineConfig } from 'astro/config';
import node from '@astrojs/node';

export default defineConfig({
  site: 'https://frugoliaero.cloud',
  output: 'server',
  trailingSlash: 'ignore',
  // 0 = sem limite de tamanho no envio; o limite real é o espaço livre da VPS (ver src/lib/media.ts).
  adapter: node({ mode: 'standalone', bodySizeLimit: 0 }),
  // A checagem de origem é feita no src/middleware.ts, que funciona atrás do proxy do EasyPanel.
  security: { checkOrigin: false },
});
