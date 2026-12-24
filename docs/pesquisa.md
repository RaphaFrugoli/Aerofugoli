# Pesquisa: tendências, técnicas e referências

Feita em 24/12/2026, abrindo as páginas citadas. Serve de base para o site frugoliaero.cloud. As referências são só inspiração de estrutura: nenhum layout, texto ou marca foi copiado.

## Referências escolhidas

1. **FPV Fly Thru** — https://www.fpvflythru.co.uk/
   Estrutura mais completa para quem vende serviço: vídeos logo no topo com legenda do setor, explicação objetiva com especificações e seguro, uma página por tipo de cliente, processo em 4 passos, bio do piloto, perguntas frequentes e chamada repetida, em tema escuro.
2. **Haus Drone (Curitiba)** — https://www.hausdrone.com.br/servicos/filmagem-de-eventos-corporativos/
   Referência brasileira de como mostrar trabalho e contato: cartões de vídeo com etiqueta de categoria, título e uma linha; WhatsApp com mensagem pronta e botão flutuante; credenciais (ANAC/DECEA) visíveis; páginas de serviço por região.

Também analisados: Flying Pictures (https://flyingpictures.com, showreel forte e faixa de números), Blue Sky Aerials (https://aerialcinematography.com, muitas credenciais mas layout antigo), Flying Monster FPV (https://www.flying-monster.com/fpv-fly-through, diagrama da rota do voo), Roee Zvi FPV (https://roee-fpv.com/, marca pessoal) e Drone da Bahia (https://www.dronedabahia.com.br/imagens-para-industrias, contraexemplo sem casos concretos).

## Tendências 2025–2026

- Fundo escuro e cinematográfico, títulos grandes, uma cor de destaque para os botões (Really Good Designs: https://reallygooddesigns.com/videographer-portfolio-websites).
- Vídeo na abertura continua comum em sites de drone, mas vídeo pesado tocando sozinho é criticado; a recomendação é imagem leve ou vídeo curto que respeite "reduzir movimento" (DesignRush: https://www.designrush.com/trends/web-design-trends).
- Textos curtos, resumo primeiro e detalhe depois (Webflow: https://webflow.com/blog/web-design-trends-2026).
- Datado: foto de banco de imagens no topo, ilustração gerada por IA, degradê roxo/magenta, efeitos de rolagem pesados sem propósito (DesignRush).
- No Brasil, o contato principal é o WhatsApp, com mensagem pronta por serviço e botão flutuante (Haus Drone).

## Técnicas aplicadas no site

| Assunto | O que foi feito | Fonte |
| --- | --- | --- |
| Vídeos do YouTube/Vimeo | "Fachada": capa com play; o player (~540 KB) só carrega no toque; YouTube no modo youtube-nocookie | https://developer.chrome.com/docs/lighthouse/performance/third-party-facades |
| Vídeo de abertura | `muted loop playsinline`, WebM antes de MP4, só toca se a pessoa não pediu menos movimento nem economia de dados; senão fica a imagem | https://web.dev/articles/replace-gifs-with-videos |
| Fotos | Componentes de imagem do Astro: WebP, vários tamanhos, carregamento sob demanda. Fotos ficam em `src/assets` (as de `public/` não são otimizadas) | https://docs.astro.build/en/guides/images/ |
| Galeria | Janela nativa do navegador (`<dialog>`), com setas, Esc e arrastar no celular, sem biblioteca | https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog |
| Conteúdo | Coleções do Astro (`src/content.config.ts`) com campos verificados na montagem | https://docs.astro.build/en/guides/content-collections/ |
| Painel | Pages CMS lendo o `.pages.yml`; fotos salvas em `src/assets` com caminho relativo | https://pagescms.org/docs/integrations/astro/ |
| Google local | `LocalBusiness` com `areaServed`, Open Graph, mapa do site, `robots.txt`, títulos com serviço + região | https://developers.google.com/search/docs/appearance/structured-data/local-business |
| Publicação | Dockerfile em duas etapas (Node monta, nginx entrega na porta 80), receita oficial do Astro | https://docs.astro.build/en/recipes/docker/ |
| EasyPanel | Serviço App, origem GitHub, build Dockerfile, Auto Deploy, domínio na porta 80 | https://easypanel.io/docs/services/app |

## Pontos a confirmar

- Se o Google mostra resultado rico de empresa local sem endereço de rua (a documentação não fala de quem só atende numa região).
- O campo de galeria com várias fotos do Pages CMS: testar salvando um trabalho com 2 ou mais fotos e conferir se a montagem passa.
