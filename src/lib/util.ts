import site from '../data/site.json';

export function whatsappLink(mensagem?: string): string {
  const texto = encodeURIComponent(mensagem ?? site.mensagemWhatsApp);
  return `https://wa.me/${site.whatsapp}?text=${texto}`;
}

export type VideoInfo =
  | { tipo: 'youtube'; id: string }
  | { tipo: 'vimeo'; id: string }
  | null;

// Aceita o link do YouTube ou do Vimeo como a pessoa copia do navegador.
export function lerVideo(url?: string): VideoInfo {
  if (!url) return null;
  const u = url.trim();
  const yt =
    u.match(/youtu\.be\/([\w-]{11})/) ||
    u.match(/[?&]v=([\w-]{11})/) ||
    u.match(/youtube(?:-nocookie)?\.com\/(?:embed|shorts|live)\/([\w-]{11})/);
  if (yt) return { tipo: 'youtube', id: yt[1] };
  const vm = u.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vm) return { tipo: 'vimeo', id: vm[1] };
  return null;
}

export function dataBR(d: Date): string {
  return d.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}
