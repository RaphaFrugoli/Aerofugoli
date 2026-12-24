# Frugoli Aero — frugoliaero.cloud

Site de portfólio de filmagem e fotografia aérea com drone e FPV de Raphael Frugoli.
Feito em [Astro](https://astro.build), com painel [Pages CMS](https://pagescms.org) e publicado no EasyPanel da VPS.
Custo zero: nada aqui é pago.

## Como cadastrar um trabalho novo (sem mexer em código)

1. Suba o vídeo no YouTube como **não listado** (ou no Vimeo) e copie o link.
2. Entre em **app.pagescms.org** com a sua conta do GitHub e abra o repositório **Aerofugoli**.
3. Em **Trabalhos**, clique em **Add an entry** (adicionar).
4. Preencha título, tipo de trabalho, cidade e data, suba a foto de capa e as fotos da galeria, e cole o link do vídeo.
5. Marque **Mostrar na página inicial** se quiser o trabalho na home.
6. Salve. O EasyPanel monta o site de novo sozinho e, em poucos minutos, o trabalho aparece.

Fotos: exporte em JPG com lado maior de 2560 px e até uns 3 MB. Vídeos nunca entram aqui, só o link.

## O que ainda é exemplo

- Os 3 trabalhos que começam com `exemplo-` (marcados **EXEMPLO** no site): apague pelo painel quando colocar os seus.
- As imagens das categorias e a imagem de abertura (`public/media/hero.jpg`): troque pelas suas no painel.
- O texto da página **Sobre** (`src/pages/sobre.astro`) e a foto do piloto.
- A região (`Vale do Paraíba (SP)`) e as regiões atendidas, em **Configurações do site**: confirme ou corrija.
- Registros (ANAC, DECEA) e depoimentos só aparecem quando você preencher em **Configurações do site**.

## Publicar no EasyPanel (uma vez só)

1. No EasyPanel, crie um projeto (ex.: `portfolio`) e dentro dele um serviço **App**.
2. **Source:** GitHub → repositório `RaphaFrugoli/Aerofugoli`, ramo `main`, caminho `/`. Como o repositório é público, não precisa de token.
3. **Build:** escolha **Dockerfile** (o arquivo já está na raiz).
4. Clique em **Deploy** e espere a montagem terminar.
5. Ligue o **Auto Deploy**, para cada mudança no GitHub publicar sozinha.
6. **Domains:** adicione `frugoliaero.cloud` e `www.frugoliaero.cloud`, com porta **80**.

## Ligar o domínio na Hostinger

1. hPanel → **Domínios** → **Gerenciar** ao lado de frugoliaero.cloud → **DNS / Nameservers**.
2. Apague os registros A, AAAA ou CNAME com nome `@`, `www` ou `cloudflare-resolve-to`.
3. Crie um registro **A** com nome `@` apontando para o IP da VPS, e outro **A** com nome `www` para o mesmo IP.
4. Espere até 24 horas. Com as portas 80 e 443 liberadas na VPS, o EasyPanel ativa o cadeado (HTTPS).

## Para quem programa

```bash
npm install
npm run dev      # site em http://localhost:4321
npm run build    # gera a pasta dist
```

- Conteúdo: `src/content/trabalhos` e `src/content/categorias` (campos em `src/content.config.ts`).
- Configurações: `src/data/site.json`.
- Painel: `.pages.yml`. Publicação: `Dockerfile` + `nginx.conf`.
- Pesquisa e referências: `docs/pesquisa.md`.
