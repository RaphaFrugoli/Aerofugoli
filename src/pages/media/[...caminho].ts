// Entrega fotos e vídeos da pasta de dados, com suporte a avançar o vídeo (Range).
import type { APIRoute } from 'astro';
import fs from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { MEDIA_DIR } from '../../lib/db';

const TIPOS: Record<string, string> = {
  '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.avif': 'image/avif',
  '.mp4': 'video/mp4', '.m4v': 'video/mp4', '.mov': 'video/quicktime', '.webm': 'video/webm',
};

export const GET: APIRoute = async ({ params, request }) => {
  const alvo = path.resolve(MEDIA_DIR, params.caminho ?? '');
  if (!alvo.startsWith(MEDIA_DIR + path.sep)) return new Response(null, { status: 404 });
  let info: fs.Stats;
  try { info = fs.statSync(alvo); } catch { return new Response(null, { status: 404 }); }
  if (!info.isFile()) return new Response(null, { status: 404 });

  const headers = new Headers({
    'content-type': TIPOS[path.extname(alvo).toLowerCase()] ?? 'application/octet-stream',
    'accept-ranges': 'bytes',
    'cache-control': 'public, max-age=31536000, immutable',
  });
  const range = request.headers.get('range');
  const m = range?.match(/bytes=(\d*)-(\d*)/);
  if (m) {
    let inicio = m[1] ? Number(m[1]) : info.size - Number(m[2]);
    let fim = m[1] && m[2] ? Number(m[2]) : info.size - 1;
    if (!m[1]) fim = info.size - 1;
    if (inicio < 0) inicio = 0;
    if (inicio >= info.size || fim < inicio) {
      headers.set('content-range', `bytes */${info.size}`);
      return new Response(null, { status: 416, headers });
    }
    fim = Math.min(fim, info.size - 1);
    headers.set('content-range', `bytes ${inicio}-${fim}/${info.size}`);
    headers.set('content-length', String(fim - inicio + 1));
    return new Response(Readable.toWeb(fs.createReadStream(alvo, { start: inicio, end: fim })) as ReadableStream, { status: 206, headers });
  }
  headers.set('content-length', String(info.size));
  return new Response(Readable.toWeb(fs.createReadStream(alvo)) as ReadableStream, { status: 200, headers });
};
