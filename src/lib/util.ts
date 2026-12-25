import type { Site } from './db';

export function whatsappLink(site: Site, mensagem?: string): string {
  const texto = encodeURIComponent(mensagem || site.mensagemWhatsApp);
  return `https://wa.me/${site.whatsapp}?text=${texto}`;
}

export type VideoInfo = { tipo: 'youtube'; id: string } | { tipo: 'vimeo'; id: string } | null;

// Aceita o link do YouTube ou do Vimeo como a pessoa copia do navegador.
export function lerVideo(url?: string): VideoInfo {
  if (!url) return null;
  const u = url.trim();
  const yt = u.match(/youtu\.be\/([\w-]{11})/) || u.match(/[?&]v=([\w-]{11})/) ||
    u.match(/youtube(?:-nocookie)?\.com\/(?:embed|shorts|live)\/([\w-]{11})/);
  if (yt) return { tipo: 'youtube', id: yt[1] };
  const vm = u.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vm) return { tipo: 'vimeo', id: vm[1] };
  return null;
}

export function dataBR(iso: string): string {
  const d = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}

function escapar(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// Texto simples para HTML: parágrafos separados por linha em branco e **negrito**.
export function textoParaHtml(texto: string): string {
  return texto
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${escapar(p).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>')}</p>`)
    .join('\n');
}

export function tamanhoLegivel(bytes: number): string {
  if (bytes >= 1024 ** 3) return `${(bytes / 1024 ** 3).toFixed(1).replace('.', ',')} GB`;
  if (bytes >= 1024 ** 2) return `${Math.round(bytes / 1024 ** 2)} MB`;
  return `${Math.round(bytes / 1024)} KB`;
}
