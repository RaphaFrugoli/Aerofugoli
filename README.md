# Frugoli Aero — frugoliaero.cloud

Site de portfólio de filmagem e fotografia aérea com drone e FPV de Raphael Frugoli.
Roda na VPS pelo EasyPanel. Fotos, vídeos e textos ficam guardados na própria VPS. Custo zero.

## Painel do site: frugoliaero.cloud/admin

- Entra com uma senha só, que você define no EasyPanel (veja abaixo).
- Lá você cria e edita trabalhos, envia fotos e vídeos direto do celular, troca o vídeo de abertura, os textos, os contatos e as fotos dos serviços.
- O que você salva aparece no site na hora, sem precisar implantar de novo.
- Vídeos vão em pedaços, então arquivos grandes chegam inteiros mesmo com internet de celular. Mantenha a tela aberta até chegar a 100%.
- A página inicial do painel mostra quanto espaço sobra na VPS e quantos minutos de vídeo ainda cabem.

### Para cadastrar um trabalho

1. Entre em frugoliaero.cloud/admin e toque em **+ Novo trabalho**.
2. Preencha título, tipo de trabalho e cidade, e toque em **Salvar e continuar**.
3. Na tela seguinte, escolha a **foto de capa**, as **fotos da galeria** (pode várias de uma vez) e o **vídeo**.
4. Marque **Mostrar na página inicial** se quiser ele na home e toque em **Salvar**.

Os 3 trabalhos marcados **EXEMPLO** podem ser apagados no fim da tela de cada um.

## Configuração no EasyPanel (uma vez só)

1. **Senha do painel:** no serviço do site, abra **Ambiente** e adicione a linha `ADMIN_PASSWORD=` seguida da senha que quiser (pelo menos 8 caracteres). Salve.
2. **Pasta das fotos e vídeos:** abra **Armazenamento** (Mounts), adicione um **Volume** com o caminho de montagem `/data`. Salve. Sem isso, o que você enviar some quando o site for implantado de novo; o painel mostra um aviso vermelho enquanto faltar.
3. **Implantar:** clique em **Implantar**. O domínio continua na porta **80**.

Para trocar a senha depois, mude o `ADMIN_PASSWORD` e implante de novo; quem estava logado é desconectado.

## Espaço

Tudo fica no disco da VPS. Uma conta aproximada: 1 minuto de vídeo em 1080p ocupa uns 130 MB, e em 4K uns 375 MB. Exportar em 1080p economiza bastante. O painel sempre deixa 500 MB livres e recusa um envio que não caiba.

## Para quem programa

```bash
npm install
ADMIN_PASSWORD=teste12345 DATA_DIR=./data npm run dev   # http://localhost:4321
npm run build && ADMIN_PASSWORD=... DATA_DIR=./data PORT=4321 npm start
```

- Astro 7 em modo servidor com `@astrojs/node`.
- Dados: `DATA_DIR/db.json` (textos e trabalhos) e `DATA_DIR/media` (fotos em WEBP, vídeos como foram enviados). Na primeira vez, copia o conteúdo de `seed/`.
- Painel: `src/pages/admin/*`, envio em pedaços de 8 MB em `src/pages/api/admin/upload.ts` (cada pedaço termina antes do limite de 60 s do proxy).
- Fotos e vídeos são entregues por `src/pages/media/[...caminho].ts`, com suporte a avançar o vídeo.
- Pesquisa e referências: `docs/pesquisa.md`.
