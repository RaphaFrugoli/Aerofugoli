// Login do painel: uma senha só, definida no EasyPanel (variável ADMIN_PASSWORD).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import type { AstroCookies } from 'astro';
import { DATA_DIR } from './db';

export const COOKIE = 'fa_sessao';
const DURACAO = 30 * 24 * 60 * 60; // 30 dias

function segredo(): Buffer {
  if (process.env.SESSION_SECRET) return Buffer.from(process.env.SESSION_SECRET);
  const arq = path.join(DATA_DIR, '.segredo');
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(arq)) fs.writeFileSync(arq, crypto.randomBytes(32).toString('hex'), { mode: 0o600 });
  // A senha entra no segredo: trocar a senha derruba todas as sessões abertas.
  return Buffer.from(fs.readFileSync(arq, 'utf8').trim() + (process.env.ADMIN_PASSWORD ?? ''));
}

function assinar(valor: string): string {
  return crypto.createHmac('sha256', segredo()).update(valor).digest('base64url');
}

export function senhaConfigurada(): boolean {
  return (process.env.ADMIN_PASSWORD ?? '').length >= 8;
}

export function senhaCorreta(tentativa: string): boolean {
  const certa = process.env.ADMIN_PASSWORD ?? '';
  if (!senhaConfigurada()) return false;
  const a = crypto.createHash('sha256').update(tentativa).digest();
  const b = crypto.createHash('sha256').update(certa).digest();
  return crypto.timingSafeEqual(a, b);
}

export function criarSessao(cookies: AstroCookies, seguro: boolean) {
  const expira = Math.floor(Date.now() / 1000) + DURACAO;
  const valor = `${expira}.${assinar(String(expira))}`;
  cookies.set(COOKIE, valor, { httpOnly: true, sameSite: 'strict', secure: seguro, path: '/', maxAge: DURACAO });
}

export function encerrarSessao(cookies: AstroCookies) {
  cookies.delete(COOKIE, { path: '/' });
}

export function sessaoValida(cookies: AstroCookies): boolean {
  const valor = cookies.get(COOKIE)?.value;
  if (!valor || !senhaConfigurada()) return false;
  const [expira, assinatura] = valor.split('.');
  if (!expira || !assinatura) return false;
  if (Number(expira) < Date.now() / 1000) return false;
  const esperado = assinar(expira);
  const a = Buffer.from(assinatura); const b = Buffer.from(esperado);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// Bloqueio simples contra quem tenta adivinhar a senha.
const tentativas = new Map<string, { erros: number; ate: number }>();
export function bloqueado(ip: string): number {
  const t = tentativas.get(ip);
  if (t && t.ate > Date.now()) return Math.ceil((t.ate - Date.now()) / 60000);
  return 0;
}
export function registrarErro(ip: string) {
  const t = tentativas.get(ip) ?? { erros: 0, ate: 0 };
  t.erros += 1;
  if (t.erros >= 5) { t.ate = Date.now() + 10 * 60 * 1000; t.erros = 0; }
  tentativas.set(ip, t);
}
export function limparErros(ip: string) { tentativas.delete(ip); }
