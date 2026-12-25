import type { APIRoute } from 'astro';
import { getDb } from '../lib/db';

export const GET: APIRoute = ({ site }) => {
  const db = getDb();
  const base = site?.toString().replace(/\/$/, '') ?? 'https://frugoliaero.cloud';
  const paginas = ['/', '/trabalhos', '/servicos', '/sobre', '/contato',
    ...db.categorias.map((c) => `/servicos/${c.id}`),
    ...db.trabalhos.map((t) => `/trabalhos/${t.id}`),
    ...(db.site.cursoAtivo ? ['/curso'] : [])];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paginas.map((p) => `  <url><loc>${base}${p}</loc></url>`).join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'content-type': 'application/xml; charset=utf-8' } });
};
