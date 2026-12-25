const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, rede = navigator.connection || {};
const economia = calmo || rede.saveData || /2g/.test(rede.effectiveType || '');   // conexão muito fraca ou menos movimento: o vídeo espera o toque
const celular = matchMedia('(max-width: 799px)').matches;
const raiz = document.documentElement;

const filmes = $$('.filme').map((el) => {
  const v = $('video', el), luz = $('.luz', el);
  return { el, v, janela: $('.janela', el), linha: $('.linha', el), tinta: luz && luz.getContext('2d', { alpha: false }) };
});
let ativo = null, comSom = false;

const emPe = matchMedia('(max-width: 799px) and (orientation: portrait)');
const arquivo = (f) => ((f.el.classList.contains('abertura') ? emPe.matches : celular) ? f.v.dataset.p : f.v.dataset.g);   // a abertura tem versão em pé; os trabalhos aparecem sempre inteiros
const buscar = (f) => { if (!f.v.src) { f.v.src = arquivo(f); f.v.preload = 'auto'; } };
emPe.addEventListener('change', () => { const f = filmes[0], a = arquivo(f); if (!f.v.src || f.v.src.endsWith(a)) return; const t = f.v.currentTime, ia = !f.v.paused; f.v.src = a; f.v.currentTime = t; if (ia) f.v.play().catch(() => {}); });
function volume(v, ate, fim) {
  const de = v.volume, t0 = performance.now();
  cancelAnimationFrame(v.rampa);
  (function passo(t) { const p = Math.min(1, Math.max(0, (t - t0) / 450)); v.volume = de + (ate - de) * p; if (p < 1) v.rampa = requestAnimationFrame(passo); else if (fim) fim(); })(t0);
}
function mostrarSom(f) {
  const ligado = !f.v.muted;
  f.el.classList.toggle('com-som', ligado);
  const b = $('.som', f.el); b.setAttribute('aria-pressed', ligado); b.setAttribute('aria-label', ligado ? 'Desligar o som' : 'Ativar o som');
}
/* Começa sozinho. Se o som já foi ligado, o próximo vídeo também entra com som; se o aparelho não deixar, entra mudo. */
function tocar(f, comToque) {
  buscar(f); cancelAnimationFrame(f.v.rampa);
  f.v.muted = !comSom; if (comSom) f.v.volume = 0;
  const foi = () => { f.el.classList.remove('parado'); if (!f.v.muted) volume(f.v, 1); mostrarSom(f); };
  f.v.play().then(foi).catch((e) => {
    if (e.name === 'AbortError') return;
    f.v.muted = true; f.v.play().then(foi).catch((x) => { if (x.name !== 'AbortError') f.el.classList.add('parado'); });
  });
}
function parar(f) { if (f.v.paused) return; if (f.v.muted) f.v.pause(); else volume(f.v, 0, () => { if (f !== ativo) f.v.pause(); }); }
function alternarSom(f) {
  if (f.v.paused) { comSom = true; raiz.classList.add('ja-ouviu'); trocar(f, true); return; }
  comSom = f.v.muted; if (comSom) raiz.classList.add('ja-ouviu');
  if (comSom) { f.v.volume = 0; f.v.muted = false; volume(f.v, 1); } else { cancelAnimationFrame(f.v.rampa); f.v.muted = true; }
  mostrarSom(f);
}
function trocar(f, forcar) {
  if (f === ativo && !forcar) return;
  if (ativo && ativo !== f) parar(ativo);
  ativo = f; if (!f) return;
  const s = f.el.closest('section'); if (s) $$('.fotos img', s).forEach((i) => { i.loading = 'eager'; });
  if (economia && !forcar) { if (f.v.paused) f.el.classList.add('parado'); return; }
  tocar(f);
  const prox = filmes[filmes.indexOf(f) + 1]; if (prox) f.v.addEventListener('canplaythrough', () => buscar(prox), { once: true });   // deixa o próximo pronto
}
function telaCheia(f) {
  if (f.v.muted) { comSom = true; raiz.classList.add('ja-ouviu'); f.v.volume = 1; f.v.muted = false; mostrarSom(f); }
  if (document.fullscreenElement) { document.exitFullscreen(); return; }
  if (f.janela.requestFullscreen) f.janela.requestFullscreen().then(() => (celular ? screen.orientation.lock('landscape') : 0)).catch(() => {});
  else if (f.v.webkitEnterFullscreen) f.v.webkitEnterFullscreen();
}
filmes.forEach((f) => {
  f.v.addEventListener('playing', () => { f.v.classList.add('vivo'); f.el.classList.add('tocando'); });
  f.v.addEventListener('pause', () => f.el.classList.remove('tocando'));
  f.v.addEventListener('webkitendfullscreen', () => { if (f === ativo) setTimeout(() => f.v.play().catch(() => {}), 60); });
  f.janela.addEventListener('click', (e) => (e.target.closest('.cheia') ? telaCheia(f) : alternarSom(f)));
});

/* Tudo que anda com a rolagem. */
const texto = $('.texto'), topo = $('.topo'), fotos = $$('.fotos'), palavras = [];
if (!calmo) {
  texto.innerHTML = texto.textContent.trim().split(/\s+/).map((p) => `<i>${p}</i>`).join(' ');
  palavras.push(...$$('i', texto));
}
const entre = (x, a, b) => Math.min(1, Math.max(0, (x - a) / (b - a)));
let pedido = false;
function quadro() {
  pedido = false;
  const H = innerHeight; let melhor = null, nota = .4;
  topo.classList.toggle('andou', scrollY > 40);
  for (const f of filmes) {
    const r = f.el.getBoundingClientRect(), visto = (Math.min(r.bottom, H) - Math.max(r.top, 0)) / Math.min(r.height, H);
    if (visto > nota) { nota = visto; melhor = f; }
    if (!calmo && !f.el.classList.contains('abertura') && r.top < H * 1.1 && r.bottom > -50) f.el.style.setProperty('--p', entre(H - r.top, H * .08, Math.min(H * .95, r.height * .75 + H * .2)).toFixed(3));
  }
  if (!document.fullscreenElement) { if (melhor) trocar(melhor); else if (ativo) trocar(null); }
  if (palavras.length) {
    const r = texto.getBoundingClientRect(), p = entre(H * .88 - r.top, 0, r.height + H * .28) * (palavras.length + 5);
    palavras.forEach((w, i) => w.style.setProperty('--o', (.24 + .76 * entre(p, i, i + 5)).toFixed(2)));
  }
  if (!celular && !calmo) fotos.forEach((u) => { const r = u.getBoundingClientRect(); if (r.top < H + 200 && r.bottom > -200) { const k = 1 - entre(H - r.top, 0, H * .8); [...u.children].forEach((li, i) => li.style.setProperty('--d', (k * i * 70).toFixed(1))); } });
}
const pedir = () => { if (!pedido) { pedido = true; requestAnimationFrame(quadro); } };
addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', pedir); document.addEventListener('fullscreenchange', pedir); addEventListener('load', pedir); quadro();

/* A luz do vídeo na página e a linha de progresso. */
setInterval(() => {
  const f = ativo; if (!f || f.v.paused || document.hidden) return;
  if (f.v.duration) f.linha.style.transform = `scaleX(${f.v.currentTime / f.v.duration})`;
  if (f.tinta && !calmo) f.tinta.drawImage(f.v, 0, 0, 32, 18);
}, 100);

/* Foto ampliada. */
const df = $('#foto');
$$('.fotos button').forEach((b) => b.addEventListener('click', () => { const a = $('img', b), i = $('img', df); i.src = a.currentSrc || a.src; i.alt = a.alt; df.showModal(); }));
df.addEventListener('click', () => df.close());
