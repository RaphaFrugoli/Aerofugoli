import { defineMiddleware } from 'astro:middleware';
import { sessaoValida } from './lib/auth';

function mesmaOrigem(request: Request): boolean {
  const origem = request.headers.get('origin');
  if (!origem) return true; // navegadores antigos: o cookie SameSite=Strict já protege
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  try { return new URL(origem).host === host; } catch { return false; }
}

export const onRequest = defineMiddleware(async (ctx, next) => {
  const p = ctx.url.pathname;
  const area = p === '/admin' || p.startsWith('/admin/') || p.startsWith('/api/admin/');
  if (!area) return next();

  if (ctx.request.method !== 'GET' && ctx.request.method !== 'HEAD' && !mesmaOrigem(ctx.request)) {
    return new Response('Origem não permitida', { status: 403 });
  }
  const livre = p === '/admin/entrar' || p === '/admin/entrar/';
  if (!livre && !sessaoValida(ctx.cookies)) {
    if (p.startsWith('/api/')) return new Response(JSON.stringify({ erro: 'Entre de novo no painel.' }), { status: 401, headers: { 'content-type': 'application/json' } });
    return ctx.redirect('/admin/entrar');
  }
  const res = await next();
  res.headers.set('x-robots-tag', 'noindex');
  res.headers.set('cache-control', 'no-store');
  return res;
});
