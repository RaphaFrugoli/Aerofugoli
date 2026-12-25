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
- Os vídeos tocam sozinhos, sem som, quando aparecem na tela. O toque liga o som, e o próximo vídeo já entra com som. A lógica está em `site/site.js`.
- Para cada trabalho: `videos/toca-<nome>-g.mp4` (computador) e `-p.mp4` (celular), `fotos/capa-<nome>-g/p.webp` (primeiro quadro) e `fotos/foto-<nome>-1` a `-3.webp`. A abertura usa `toca-abertura-g.mp4` (deitado) e `-p.mp4` (em pé).
- Fotos e vídeos ficam 7 dias no navegador. Ao trocar um arquivo, use um nome novo.
- Para testar, use um servidor que aceite pedidos parciais (nginx), porque os vídeos precisam disso.
