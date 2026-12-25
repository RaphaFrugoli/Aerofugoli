# Frugoli Aero — frugoliaero.cloud

Site de filmagem aérea do Raphael Frugoli. Uma página só, com vídeos e fotos. Sem painel, sem senha, sem banco de dados.

## Como mudar alguma coisa

Peça ao Claude: "troca o vídeo tal", "coloca um trabalho novo", "muda o texto". Ele muda os arquivos aqui e o site é atualizado.

## O que tem aqui

- `site/` é o site inteiro: `index.html`, `estilo.css`, `site.js`, `fotos/` e `videos/`.
- `Dockerfile` e `nginx.conf` fazem o EasyPanel colocar a pasta `site/` no ar, na porta 80.

Aqui só ficam os vídeos e as fotos que aparecem no site. As gravações originais não ficam aqui.

## Para quem programa

- `site/index.html` tem uma seção por trabalho: `expresso` (Indústria e logística), `ferrovia` (Obras e ferrovia), `predio` (Arquitetura) e `trem` (Eventos noturnos).
- Para cada trabalho: `videos/filme-<nome>-h.mp4` (vídeo com som, o mesmo no celular e no computador), `videos/previa-<nome>-h.mp4` (fundo sem som no computador) e `-m` ou `-v` (fundo no celular), `fotos/subida-<nome>-*.webp` (primeiro quadro do fundo) e `fotos/foto-<nome>-1` a `-3.webp`.
- Fotos e vídeos ficam 7 dias no navegador. Ao trocar um arquivo, use um nome novo.
- Para testar, use um servidor que aceite pedidos parciais (nginx), porque os vídeos precisam disso.
