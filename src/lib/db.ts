// Banco de dados simples: um arquivo JSON na pasta de dados (volume do EasyPanel).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export const DATA_DIR = path.resolve(process.env.DATA_DIR || './data');
export const MEDIA_DIR = path.join(DATA_DIR, 'media');
const DB_FILE = path.join(DATA_DIR, 'db.json');
const SEED_DIR = path.resolve(process.env.SEED_DIR || './seed');

export interface Foto { grande: string; pequena: string; largura: number; altura: number; alt?: string }
export interface Trabalho {
  id: string; titulo: string; resumo: string; categorias: string[]; cliente: string; cidade: string;
  data: string; capa: Foto | null; galeria: Foto[]; videoLink: string; videoArquivo: string;
  equipamento: string; destaque: boolean; ordem: number; exemplo: boolean; texto: string;
}
export interface Pergunta { pergunta: string; resposta: string }
export interface Categoria {
  id: string; nome: string; chamada: string; descricao: string; foto: Foto | null;
  paraQuem: string[]; entregas: string[]; perguntas: Pergunta[]; mensagemWhatsApp: string; ordem: number;
}
export interface Site {
  nome: string; piloto: string; slogan: string; descricao: string; regiao: string; areasAtendidas: string[];
  whatsapp: string; mensagemWhatsApp: string; email: string; instagram: string; tiktok: string;
  heroImagem: Foto | null; heroVideo: string; reelUrl: string;
  numeros: { valor: string; texto: string }[]; credenciais: string[]; clientes: string[];
  depoimentos: { texto: string; nome: string }[]; cursoAtivo: boolean;
}
export interface DB { versao: number; site: Site; categorias: Categoria[]; trabalhos: Trabalho[] }

let cache: DB | null = null;
let cacheMtime = 0;

function copiarPasta(de: string, para: string) {
  if (!fs.existsSync(de)) return;
  fs.mkdirSync(para, { recursive: true });
  for (const item of fs.readdirSync(de, { withFileTypes: true })) {
    const a = path.join(de, item.name); const b = path.join(para, item.name);
    if (item.isDirectory()) copiarPasta(a, b);
    else if (!fs.existsSync(b)) fs.copyFileSync(a, b);
  }
}

function iniciar() {
  fs.mkdirSync(MEDIA_DIR, { recursive: true });
  if (!fs.existsSync(DB_FILE)) {
    // Primeira vez: copia o conteúdo de exemplo.
    copiarPasta(path.join(SEED_DIR, 'media'), MEDIA_DIR);
    fs.copyFileSync(path.join(SEED_DIR, 'db.json'), DB_FILE);
  }
}

export function getDb(): DB {
  iniciar();
  const mtime = fs.statSync(DB_FILE).mtimeMs;
  if (!cache || mtime !== cacheMtime) {
    cache = JSON.parse(fs.readFileSync(DB_FILE, 'utf8')) as DB;
    cacheMtime = mtime;
  }
  return cache;
}

export function saveDb(db: DB) {
  iniciar();
  const tmp = `${DB_FILE}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  // Guarda a versão anterior, por segurança.
  if (fs.existsSync(DB_FILE)) fs.copyFileSync(DB_FILE, `${DB_FILE}.anterior`);
  fs.renameSync(tmp, DB_FILE);
  cache = db;
  cacheMtime = fs.statSync(DB_FILE).mtimeMs;
}

export function novoId(titulo: string, existentes: string[]): string {
  const base = titulo
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'trabalho';
  let id = base; let n = 2;
  while (existentes.includes(id)) id = `${base}-${n++}`;
  return id;
}

export function idAleatorio(): string {
  return crypto.randomBytes(6).toString('hex');
}

export function ordenarTrabalhos(t: Trabalho[]): Trabalho[] {
  return [...t].sort((a, b) => a.ordem - b.ordem || b.data.localeCompare(a.data));
}

export function nomesCategorias(db: DB): Record<string, string> {
  return Object.fromEntries(db.categorias.map((c) => [c.id, c.nome]));
}

// A pasta de dados está guardada num volume? Se não, tudo se perde ao reimplantar.
export function pastaDadosPersistente(): boolean {
  try {
    const mounts = fs.readFileSync('/proc/mounts', 'utf8');
    return mounts.split('\n').some((l) => {
      const ponto = l.split(' ')[1];
      return ponto && ponto !== '/' && (DATA_DIR === ponto || DATA_DIR.startsWith(ponto + '/'));
    });
  } catch {
    return true;
  }
}
