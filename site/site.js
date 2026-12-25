const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rede = navigator.connection || {};
const soFotos = matchMedia('(prefers-reduced-motion: reduce)').matches || rede.saveData || /2g|3g/.test(rede.effectiveType || '');   // conexão fraca: fica a foto
const emPe = matchMedia('(max-width: 799px) and (orientation: portrait)');

/* Vídeo de fundo toca só quando está na tela. Começa no mesmo quadro da foto. */
function tocar(v) {
  if (!v.src) { v.src = emPe.matches ? v.dataset.v : v.dataset.h; v.addEventListener('playing', () => v.classList.add('vivo')); }
  v.play().catch(() => {});
}
const naTela = new Set();
if (!soFotos) {
  const o = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { naTela.add(e.target); if (!cine.open) tocar(e.target); } else { naTela.delete(e.target); e.target.pause(); }
  }), { threshold: .3 });
  addEventListener('load', () => $$('.cena video').forEach((v) => o.observe(v)));
}

/* Vídeo em tela cheia, com som. O "voltar" do celular fecha o vídeo em vez de sair do site. */
const cine = $('#cinema'), fv = $('video', cine), fim = $('.fim', cine), tela = $('.tela', cine), ordem = $$('.trabalho').map((s) => s.id);
let atual = '';
function abrir(n) {
  atual = n; fim.hidden = true; fv.controls = true;
  fv.src = n === 'apresentacao' ? 'videos/apresentacao.mp4' : `videos/filme-${n}-h.mp4`;   // o vídeo inteiro, igual no celular e no computador
  if (!cine.open) { cine.showModal(); try { history.pushState({ video: 1 }, ''); } catch {} if (emPe.matches) deitar(); }
  naTela.forEach((x) => x.pause());
  fv.play().catch(() => {});
}
/* No Android a tela deita sozinha. No iPhone aparece o aviso para girar. */
function deitar() {
  if (!tela.requestFullscreen) return;
  tela.requestFullscreen().then(() => { fv.setAttribute('controlslist', 'nofullscreen'); return screen.orientation.lock('landscape'); }).catch(() => {});
}
function fechar() {
  if (!cine.open) return;
  fv.pause(); fv.removeAttribute('src'); fv.load(); fv.removeAttribute('controlslist');
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  cine.close(); naTela.forEach(tocar);
}
const sair = () => { if (history.state && history.state.video) history.back(); fechar(); };
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && cine.open && fv.hasAttribute('controlslist')) sair(); });
$$('[data-filme]').forEach((b) => b.addEventListener('click', () => abrir(b.dataset.filme)));
$('[data-proximo]').addEventListener('click', () => abrir(ordem[(ordem.indexOf(atual) + 1) % ordem.length]));
fv.addEventListener('ended', () => { fv.controls = false; fim.hidden = false; });
$('.fechar', cine).addEventListener('click', sair);
cine.addEventListener('cancel', (e) => { e.preventDefault(); sair(); });
addEventListener('popstate', fechar);

/* Foto ampliada. */
const df = $('#foto');
$$('.fotos button').forEach((b) => b.addEventListener('click', () => { const a = $('img', b), i = $('img', df); i.src = a.currentSrc || a.src; i.alt = a.alt; df.showModal(); }));
df.addEventListener('click', () => df.close());
