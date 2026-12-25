// Recebe uma foto ou um vídeo do painel, em pedaços, e grava no lugar certo quando chega o último.
import type { APIRoute } from 'astro';
import { getDb, saveDb } from '../../../lib/db';
import { receberParte, descartarEnvio, limparTemporarios, salvarFoto, salvarVideo, apagarFoto, apagarMidia } from '../../../lib/media';

const MENSAGENS: Record<string, string> = {
  SEM_ESPACO: 'Não há espaço livre suficiente na VPS para esse arquivo.',
  FOTO_INVALIDA: 'Não consegui abrir essa foto. Use JPG, PNG ou WEBP. Foto em HEIC (iPhone): exporte como JPG antes.',
  VIDEO_INVALIDO: 'Esse arquivo não parece um vídeo. Use MP4.',
  ENVIO_INVALIDO: 'O envio se perdeu no meio. Tente de novo.',
};

const json = (dados: unknown, status = 200) =>
  new Response(JSON.stringify(dados), { status, headers: { 'content-type': 'application/json' } });

export const PUT: APIRoute = async ({ request, url }) => {
  const q = url.searchParams;
  const alvo = q.get('alvo'); const id = q.get('id') ?? ''; const campo = q.get('campo') ?? '';
  const uid = q.get('uid') ?? '';
  const parte = Number(q.get('parte') ?? 0); const total = Number(q.get('total') ?? 1);
  const tamanhoTotal = Number(q.get('tamanho') ?? 0);
  const tipo = (q.get('tipo') ?? '').toLowerCase();
  if (!request.body) return json({ erro: 'Nenhum arquivo recebido.' }, 400);

  // Confere o destino antes de receber qualquer coisa.
  const db = getDb();
  const t = alvo === 'trabalho' ? db.trabalhos.find((x) => x.id === id) : undefined;
  const c = alvo === 'categoria' ? db.categorias.find((x) => x.id === id) : undefined;
  const valido =
    (alvo === 'trabalho' && t && ['capa', 'galeria', 'video'].includes(campo)) ||
    (alvo === 'categoria' && c && campo === 'foto') ||
    (alvo === 'site' && ['heroImagem', 'heroVideo'].includes(campo));
  if (!valido) return json({ erro: 'Destino não encontrado. Atualize a página.' }, 404);

  let arquivo: string | null;
  try {
    if (parte === 0) limparTemporarios();
    arquivo = await receberParte(request.body, uid, parte, total, tamanhoTotal);
  } catch (e) {
    descartarEnvio(uid);
    const cod = e instanceof Error ? e.message : '';
    return json({ erro: MENSAGENS[cod] ?? 'O envio falhou. Tente de novo.' }, 400);
  }
  if (!arquivo) return json({ ok: true, parte });

  try {
    const ehVideo = campo === 'video' || campo === 'heroVideo';
    if (ehVideo) {
      const novo = salvarVideo(arquivo, tipo);
      if (t) { apagarMidia(t.videoArquivo); t.videoArquivo = novo; }
      else { apagarMidia(db.site.heroVideo); db.site.heroVideo = novo; }
    } else {
      const foto = await salvarFoto(arquivo, t?.titulo ?? c?.nome ?? '');
      if (t && campo === 'capa') { apagarFoto(t.capa); t.capa = foto; }
      else if (t) t.galeria.push(foto);
      else if (c) { apagarFoto(c.foto); c.foto = foto; }
      else { apagarFoto(db.site.heroImagem); db.site.heroImagem = foto; }
    }
  } catch (e) {
    descartarEnvio(uid);
    const cod = e instanceof Error ? e.message : '';
    return json({ erro: MENSAGENS[cod] ?? 'Não consegui guardar o arquivo. Tente de novo.' }, 400);
  }
  saveDb(db);
  return json({ ok: true, concluido: true });
};
