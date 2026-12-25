// Fotos e vídeos guardados na pasta de dados da VPS.
import fs from 'node:fs';
import path from 'node:path';
import { Readable, Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import sharp from 'sharp';
import { MEDIA_DIR, DATA_DIR, idAleatorio, type Foto } from './db';

const VIDEO_EXT: Record<string, string> = { 'video/mp4': 'mp4', 'video/quicktime': 'mov', 'video/webm': 'webm', 'video/x-m4v': 'm4v' };
const MARGEM_LIVRE = 500 * 1024 * 1024; // deixa sempre 500 MB livres na VPS

export function espaco() {
  const s = fs.statfsSync(DATA_DIR);
  return { livre: s.bavail * s.bsize, total: s.blocks * s.bsize };
}

export function tamanhoPasta(dir = MEDIA_DIR): number {
  if (!fs.existsSync(dir)) return 0;
  let total = 0;
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, item.name);
    total += item.isDirectory() ? tamanhoPasta(p) : fs.statSync(p).size;
  }
  return total;
}

// O painel manda cada arquivo em pedaços de 8 MB. Cada pedaço termina rápido,
// então o envio não cai no limite de tempo do proxy do EasyPanel (60 s por requisição).
export const TAMANHO_PARTE = 8 * 1024 * 1024;

function arquivoTemporario(uid: string) {
  if (!/^[a-f0-9]{16,40}$/.test(uid)) throw new Error('ENVIO_INVALIDO');
  return path.join(DATA_DIR, 'tmp', `${uid}.parte`);
}

// Recebe um pedaço. Devolve o caminho do arquivo completo quando chegou o último.
export async function receberParte(corpo: ReadableStream<Uint8Array>, uid: string, parte: number, total: number, tamanhoTotal: number): Promise<string | null> {
  const tmp = arquivoTemporario(uid);
  if (!Number.isInteger(parte) || !Number.isInteger(total) || parte < 0 || total < 1 || parte >= total) throw new Error('ENVIO_INVALIDO');
  fs.mkdirSync(path.dirname(tmp), { recursive: true });
  if (parte === 0) {
    if (tamanhoTotal > limiteDisponivel()) throw new Error('SEM_ESPACO');
    fs.rmSync(tmp, { force: true });
  }
  const atual = fs.existsSync(tmp) ? fs.statSync(tmp).size : 0;
  const inicio = parte * TAMANHO_PARTE;
  if (atual < inicio) throw new Error('ENVIO_INVALIDO'); // faltou um pedaço anterior
  if (atual > inicio) fs.truncateSync(tmp, inicio); // pedaço repetido depois de uma falha
  let recebido = 0;
  const contador = new Transform({
    transform(chunk, _enc, cb) {
      recebido += chunk.length;
      if (recebido > TAMANHO_PARTE) cb(new Error('ENVIO_INVALIDO'));
      else cb(null, chunk);
    },
  });
  await pipeline(Readable.fromWeb(corpo as any), contador, fs.createWriteStream(tmp, { flags: 'a' }));
  return parte === total - 1 ? tmp : null;
}

export function descartarEnvio(uid: string) {
  try { fs.rmSync(arquivoTemporario(uid), { force: true }); } catch {}
}

function limiteDisponivel(): number {
  return Math.max(0, espaco().livre - MARGEM_LIVRE);
}

// Limpa envios abandonados com mais de um dia.
export function limparTemporarios() {
  const dir = path.join(DATA_DIR, 'tmp');
  if (!fs.existsSync(dir)) return;
  for (const nome of fs.readdirSync(dir)) {
    const p = path.join(dir, nome);
    if (Date.now() - fs.statSync(p).mtimeMs > 24 * 3600 * 1000) fs.rmSync(p, { force: true });
  }
}

export async function salvarFoto(arquivo: string, alt = ''): Promise<Foto> {
  try {
    const id = idAleatorio();
    const dir = path.join(MEDIA_DIR, 'fotos');
    fs.mkdirSync(dir, { recursive: true });
    const img = sharp(arquivo, { failOn: 'none' }).rotate();
    const g = await img.clone().resize({ width: 2400, height: 2400, fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toFile(path.join(dir, `${id}-g.webp`));
    await img.clone().resize({ width: 800, height: 800, fit: 'inside', withoutEnlargement: true }).webp({ quality: 72 }).toFile(path.join(dir, `${id}-p.webp`));
    return { grande: `/media/fotos/${id}-g.webp`, pequena: `/media/fotos/${id}-p.webp`, largura: g.width, altura: g.height, alt };
  } catch {
    throw new Error('FOTO_INVALIDA');
  } finally {
    fs.rmSync(arquivo, { force: true });
  }
}

export function salvarVideo(arquivo: string, tipo: string): string {
  const ext = VIDEO_EXT[tipo] ?? (tipo === '' || tipo.startsWith('video/') ? 'mp4' : '');
  if (!ext) { fs.rmSync(arquivo, { force: true }); throw new Error('VIDEO_INVALIDO'); }
  const nome = `${idAleatorio()}.${ext}`;
  const destino = path.join(MEDIA_DIR, 'videos', nome);
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  fs.renameSync(arquivo, destino);
  return `/media/videos/${nome}`;
}

// Apaga um arquivo de mídia, só se estiver dentro da pasta de mídia.
export function apagarMidia(url?: string) {
  if (!url || !url.startsWith('/media/')) return;
  const alvo = path.resolve(MEDIA_DIR, url.slice('/media/'.length));
  if (!alvo.startsWith(MEDIA_DIR + path.sep)) return;
  fs.rmSync(alvo, { force: true });
}

export function apagarFoto(f?: Foto | null) {
  if (!f) return;
  apagarMidia(f.grande);
  apagarMidia(f.pequena);
}
