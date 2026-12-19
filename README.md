# Restaurante Comilância: site institucional

Site em React, TypeScript e Tailwind CSS para o Restaurante
Comilância, em Miguel Pereira, RJ. O Hero e o cabeçalho se movem só com CSS (animações, transições e
animações presas à rolagem) e IntersectionObserver; as outras seções ainda usam GSAP (com ScrollTrigger).

## Como rodar

Requisitos: Node.js 18 ou superior.

```bash
npm install
npm run dev
```

Abra http://localhost:5173.

## Gerar a versão de produção

```bash
npm run build
npm run preview
```

## Seções do site

Na ordem da página (`src/App.tsx`):

- **Hero** (`Hero.tsx`), na direção "A mesa posta": o vídeo vertical da casa (guiozas), em cor real, numa
  moldura de canto reto (à direita no desktop, em cima no celular), e ao lado ou embaixo, sobre o preto, "Desde
  1991", o título, o subtítulo, o selo de funcionamento, o endereço e os botões "Como chegar" (dourado) e
  "Cardápio japonês" (contorno). Nada por cima da comida. O pôster é pré-carregado com prioridade alta; o vídeo
  toca sozinho (o download só começa depois do JavaScript, e com a economia de dados do aparelho ligada nem começa:
  fica o pôster), com o pôster saindo em 300 ms, e roda o tempo todo: não há
  botão de pausar, e ele toca também com movimento reduzido (decisão do restaurante); só para fora da tela, para
  poupar bateria. A partir de 1280 px, um segundo prato (a foto do sushi da casa) fica à esquerda do vídeo, sem
  encostar nele nem no texto, e uma luz dourada bem fraca fica atrás dos dois (a partir de 768 px). Entrada em CSS (`@keyframes` em `src/index.css`): o título sobe linha por linha de dentro da
  máscara, a moldura se revela de baixo para cima, e o resto chega em fade curto, em até ~0,97 s. O Hero não tem
  efeito preso à rolagem.
- **Letreiro** (`Marquee.tsx`): faixa fina e discreta (cerca de 54 px no desktop e 45 px no celular), com
  "Buffet a quilo", "Culinária japonesa", "Sobremesas", "Desde 1991" e "Miguel Pereira" em caixa-alta pequena,
  espaçada, separados por pontinhos dourados e com filetes finos nas bordas de cima e de baixo da faixa. Anda
  devagar sozinha (cerca de 40 px/s) e acelera de leve com a rolagem (até 2,5 vezes).
- **Nossa História** (`Story.tsx`): foto revelada por cortina conforme a rolagem, com zoom e parallax, e o selo
  "Desde 1991" que conta até o ano. Cortina, zoom e parallax usam a mesma suavização de rolagem do Hero e
  deslizam entre os giros da roda do mouse.
- **Gastronomia** (`Gastronomy.tsx`): "O que vai ser hoje?". Três cartões centralizados, com a foto em cima e
  o texto embaixo, sem setas e sem deslizar de lado: uma coluna até 639 px (fotos 4:3), duas colunas de 640 a
  1023 px (cartões de até 23 rem, com o terceiro sozinho e centralizado) e três colunas a partir de 1024 px;
  de 640 px para cima as fotos são 4:5, exceto em telas baixas (celular deitado, até 500 px de altura), onde
  voltam a 4:3. A foto dá um zoom leve (1,12 → 1) ao entrar na tela e corre mais devagar que o texto
  (parallax); com o mouse, o cartão ainda dá 1,03 de
  zoom ao passar o cursor.
- **Galeria** (`Gallery.tsx`): filtros (as fotos que ficam deslizam até o lugar novo e as que saem somem no lugar),
  mosaico com profundidade interna (parallax e um zoom suave, só no desktop), etiqueta "Ver" que segue o mouse e
  lightbox.
- **Títulos das seções** (`SectionHeading` e o da História): começam apagados e acendem palavra por palavra
  enquanto sobem pela tela (`useLitWords`, em `ui.tsx`, com o SplitText do GSAP). Com movimento reduzido e no
  toque, ficam acesos desde o início.
- **Avaliações** (`Reviews.tsx`): enquanto não há avaliações reais, um convite "Já sentou à nossa mesa?" com os
  botões para avaliar e para o Instagram.
- **Localização** (`Location.tsx`): endereço, horário com o selo de funcionamento, telefone e o mapa (com um
  fundo "Carregando mapa…" até ele carregar).
- **Cabeçalho** (`Header.tsx`): altura fixa. Ao sair do topo, o fundo escurece, a marca vai a 75% por
  `transform` e a sombra aparece; sobre as seções champagne (História e Avaliações) ele troca para preto sobre
  champagne; um fio único, que anda por `transform`, marca a seção ativa (`aria-current`). Tudo por
  IntersectionObserver e data-attributes, sem listener de rolagem. A barra dourada de progresso de leitura é CSS
  presa à rolagem; e **WhatsApp flutuante**
  no desktop (`FloatingWhatsApp.tsx`). Ele aparece quando a base do Hero some
  atrás do cabeçalho fixo (o deslocamento de âncora de 6 rem, lido de `scroll-padding-top`;
  `src/lib/useAfterHero.ts`).

## Movimento e acessibilidade

A regra fica em um único lugar, `src/lib/useMotionLevel.ts`, que todos os componentes usam. Ela acompanha a
opção "movimento reduzido" do sistema (no Windows, "Mostrar animações" desligado), inclusive se ela mudar com
o site aberto.

- **Com movimento reduzido, continuam os efeitos que só se movem enquanto a pessoa rola, com metade da
  amplitude:** parallax, cortina da foto da História, o zoom
  das fotos da Gastronomia ao entrar na tela e o letreiro (que então só anda com a rolagem, nunca sozinho, a 0,3 px por px
  rolado, suavizado). A barra de progresso também continua, inteira,
  porque só mostra a posição na página.
- **Com movimento reduzido, o vídeo do Hero continua tocando** (decisão do restaurante: ele roda o tempo todo,
  sem botão) e a entrada toca nas mesmas durações, só com opacidade, sem `transform` nem `clip-path`. No cabeçalho, as trocas de cor e de fundo continuam (ajudam
  a saber onde se está); o fio da seção ativa troca de lugar direto e a marca troca de tamanho sem animar.
- **Com movimento reduzido, desligam-se:** a etiqueta "Ver" da galeria, o ponto pulsante do selo, o fio do
  indicador de rolagem, os títulos acendendo palavra por palavra e a contagem do "1991" (mostra o ano direto). As entradas com deslocamento viram um fade curto, e a troca de
  filtro da galeria não anima.
- **Onda do toque nos botões** (`src/lib/usePressWave.ts`, em GSAP): um círculo se abre do ponto tocado e some em
  ~0,65 s, sem atrasar o link. Com mouse, começa ao pressionar; no toque, só no toque confirmado. Com movimento
  reduzido, a cor só aparece e some, sem círculo e sem escala.
- **Com movimento reduzido, o CSS também encurta tudo:** `src/index.css` leva a quase zero (0,01 ms) a duração
  de todas as transições e animações em CSS da página (hover, troca de cor), exceto nos elementos marcados com
  `data-motion-keep`, que já têm a própria versão reduzida (a entrada do Hero e as cores do cabeçalho), e
  desliga a rolagem suave dos links. Os efeitos acima, feitos com GSAP, não dependem dessa regra: cada um
  acompanha a preferência ao vivo com `gsap.matchMedia()` (as condições ficam em `MOTION_CONDITIONS`, em
  `src/lib/motion.ts`).

**Efeitos presos à rolagem.** Fora do Hero, todos passam por `linkToScroll`, em `src/lib/motion.ts`: o ScrollTrigger informa a
posição colada à rolagem e um `gsap.quickTo` de 0,45 s a suaviza. Com mouse ou trackpad, a rolagem anda em
degraus, e cada degrau vira um deslize que nunca passa do ponto. No toque (celular e tablet) a rolagem nativa já é
contínua, então o efeito segue o dedo direto. A suavização não usa o `scrub` numérico do próprio ScrollTrigger,
que ignora a suavização logo depois de a página carregar. Um quadro que demore mais de 100 ms conta como 33 ms
(`lagSmoothing`), então um engasgo da página não transforma um deslize em salto.

**Fluidez.** Para manter a rolagem leve, o mergulho do Hero usa só `transform` e `opacity`, e o cabeçalho usa fundo opaco, sem
`backdrop-blur`. As fontes ficam em `public/fonts` (um arquivo por peso usado) e têm fontes de reserva com as mesmas medidas (`src/index.css`), então o texto
não pula quando elas chegam. Para medir:

```bash
node scripts/medir-fluidez.mjs [endereço] [desktop|celular] [lentidão da CPU]
```

Exemplo: `node scripts/medir-fluidez.mjs http://localhost:5173/ celular 4`. O script rola do topo ao rodapé e de
volta no Chrome instalado e relata quadros lentos, tarefas longas e o CLS. É emulação, não um aparelho real.

Modo leve no toque: em celular e tablet (`(hover: none) and (pointer: coarse)`, hook `useTouchLite`), os efeitos
presos à rolagem ficam desligados. A foto da História chega aberta e sem zoom, as fotos da Gastronomia ficam na
escala 1, o parallax da Galeria e da foto da História fica parado e o letreiro anda no ritmo base, sem acelerar com
a rolagem (com movimento reduzido, fica parado). As entradas curtas continuam. O desktop não muda. Os testes ficam em
`tests/fluidez.spec.ts`.

As animações usam só `transform`, `opacity` e `clip-path`; links e botões têm área de toque de 44 px. A exceção
aceita são os links do menu do cabeçalho no desktop: são mais baixos que 44 px, mas só aparecem a partir de
1280 px, para uso com mouse (por isso `tests/responsive.spec.ts` confere só `main` e o rodapé).

## Testes

```bash
npm test
```

Os testes de regressão ficam em `tests/` e rodam no Google Chrome instalado na
máquina. Eles sobem o site sozinhos, na porta 5199. Para usar um servidor já aberto em outra porta:
`BASE_URL=http://localhost:5209 npx playwright test` (bash, macOS e Linux) ou, no PowerShell do Windows,
`$env:BASE_URL="http://localhost:5209"; npx playwright test` (no PowerShell a variável vale até fechar o
terminal; `Remove-Item Env:BASE_URL` volta à porta 5199).

| Arquivo | O que cobre |
| --- | --- |
| `tests/site.spec.ts` | Galeria (filtros, saída das fotos, mosaico; com movimento reduzido, vídeo do Hero tocando e sem botão), lightbox, navegação e links diretos, menu do celular, layout do rodapé, console sem erros, arquivos publicados e "cada foto uma vez" |
| `tests/foundations.spec.ts` | `getOpenStatus` (bordas do horário no fuso de São Paulo), remoção da Sacramento, movimento reduzido ligado com o site aberto (o vídeo do Hero continua tocando, sem botão) |
| `tests/button.spec.ts` | Onda do toque nos botões: parte do ponto tocado (do centro, pelo teclado), cobre o botão e termina sem deixar transform; não repete ao soltar; no toque só dispara confirmado; com movimento reduzido, só opacidade; o link abre normalmente |
| `tests/assets.spec.ts` | Os arquivos do vídeo do Hero (WebM, MP4 e pôster) são publicados com o tipo certo; o pôster tem até 100 KB; cada foto tem versões de 480 e 800 px, menores que o original, e o navegador escolhe a menor quando a foto aparece pequena |
| `tests/motion-css.spec.ts` | Hero e cabeçalho em CSS: `aria-current` em cada seção ao rolar, fio único movido por `transform` (sem fio acima da primeira seção), troca para preto sobre champagne (desktop e celular), altura do cabeçalho igual ao rolar, marca a 75% e sombra (que some com o menu aberto), nenhum `transform` com movimento reduzido, coreografia da entrada (linhas a 120 ms, apoio começando com a 2ª linha subindo, tudo em até 1,1 s) e Hero inteiro (sem transform nem recorte) se o CSS de animação não rodar |
| `tests/hero.spec.ts` | Descrição do vídeo do Hero (`role="img"`) e pré-carregamento do pôster, selo, links diretos |
| `tests/hero-video.spec.ts` | Hero "A mesa posta": título, selo e "Como chegar" sem rolar em 390×844, nada por cima da comida, `<source>` WebM antes do MP4, arquivos sem faixa de áudio, pôster com preload e prioridade alta, Chrome baixando o WebM, links de rota e cardápio vindos de `site.ts`, botões em coluna no celular, WhatsApp flutuante oculto com o Hero à vista, vídeo tocando sozinho e sem botão (também ao recarregar), baixado só depois do JavaScript e nunca com a economia de dados ligada, segundo prato ao lado do vídeo sem encostar na comida nem no texto (1280, 1440 e 1920 px) e oculto sem baixar a foto (1024 e 390 px), luz de mesa atrás do vídeo, movimento reduzido (vídeo tocando, sem botão, moldura sem `clip-path` animado) e Hero completo com o JavaScript desligado |
| `tests/story.spec.ts` | Letreiro (anda sozinho a cerca de 40 px/s, parado fora da tela; discreto, com até 13 px, caixa-alta, sem "✦", faixa de até 64/56 px e os cinco termos em ordem; sem vão em 2560 px; com movimento reduzido, parado sem rolagem e deslizando entre os passos dela; a troca do ajuste ao vivo não deixa vão), cortina e parallax da História (e o deslize de cortina, zoom e parallax num salto de 100 px, com e sem movimento reduzido), contagem do ano |
| `tests/gastronomy.spec.ts` | Uma fileira de três cartões centralizados em 1440, 1920 e 2560 px, fotos menores, sem setas nem rolagem horizontal, 2+1 no tablet (768 e 1000 px), uma coluna no celular, zoom da foto ao rolar (com movimento completo, reduzido e trocado ao vivo), zoom ao passar o mouse, Tab pelos três CTAs, foto que não carrega, e prato sem foto, sem quebrar o layout, CTAs e link direto |
| `tests/gallery-reviews.spec.ts` | Parallax da galeria (anda no desktop, parado no celular, desliza num salto de 100 px com e sem movimento reduzido), etiqueta "Ver", convite das Avaliações |
| `tests/header-location.spec.ts` | Barra de progresso, menu, destaque do menu, mapa com placeholder, selo na Localização, alvos de 44 px (links do menu no desktop e "Pular para o conteúdo") e anel dourado na moldura do mapa quando o foco entra nele |
| `tests/conversion.spec.ts` | Nenhum botão preso na tela do celular, e WhatsApp flutuante do desktop (que sai da frente do "Voltar ao topo") |
| `tests/tracking.spec.ts` | Eventos de clique em WhatsApp, telefone e rota, com o `local` de cada um; GTM só com ID válido |
| `tests/fonts.spec.ts` | Fontes hospedadas no site: nada do Google Fonts, cada peso usado tem arquivo e a reserva ocupa o mesmo espaço |
| `tests/privacy.spec.ts` | Página `/privacidade` e o link no rodapé |
| `tests/hero-video-iphone.spec.ts` | Vídeo no iPhone: MP4 no motor do Safari e nova tentativa depois de uma recusa |
| `tests/landscape.spec.ts` | Hero no celular: em pé, vídeo na tela inteira com o texto por cima; deitado, texto e vídeo lado a lado; área de toque do logo |
| `tests/footer.spec.ts` | Rodapé no celular e no desktop: o último texto fica visível, sem vão abaixo dele, "Voltar ao topo" leva ao início; fontes de reserva com as mesmas medidas|
| `tests/responsive.spec.ts` | De 360 a 1920 px (e 375 × 640 e 844 × 390), com e sem movimento reduzido: sem rolagem lateral e áreas de toque de 44 px |

## Onde editar o conteúdo

Quase tudo o que aparece no site está em [src/content/site.ts](src/content/site.ts):

- **Dados do restaurante**: nome, endereço, telefone, WhatsApp, Instagram, cardápio e horário.
- **Horário**: em `restaurant.hours`, o texto exibido fica em `label` e `range`; o selo "Aberto agora" usa
  `opensAt` e `closesAt` (formato `"11:00"`, horário de São Paulo). Ao mudar o horário, atualize os quatro campos
  e também a quinta cópia: `opens` e `closes` nos dados estruturados (JSON-LD) do `index.html`, que os
  buscadores leem.
- **Gastronomia**: os três cartões. Os textos são genéricos e devem ser revisados.
- **Cardápio próprio**: a lista `menuCategories` fica vazia por enquanto. Ao preenchê-la, o site exibe o cardápio direto na página, abaixo dos cartões de gastronomia. O link do cardápio japonês continua no cartão.
- **Avaliações**: a lista `reviews`. Inclua somente avaliações reais, verificadas e com fonte. Enquanto estiver vazia, a seção mostra um convite para avaliar.

As fotografias estão em [src/content/images.ts](src/content/images.ts):

- **Imagens principais**: caminhos e textos alternativos (`images`).
- **Galeria**: a lista `galleryPhotos`. Adicione um item com `id`, `src`, `alt`, `caption` e `category`.

Os textos de história e a frase de cada seção estão nos próprios componentes em
`src/components/`.

O vídeo do Hero é `heroVideo` em `src/content/images.ts` (WebM, MP4 e pôster em `public/videos/`); o subtítulo é
`restaurant.heroSubtitle` em `src/content/site.ts`.

**Pré-renderização.** O HTML da página é gerado no build (e no servidor de desenvolvimento) por
`scripts/prerender.mjs`, a partir de `src/entry-server.tsx`, e escrito dentro de `<div id="root">`. Sem
JavaScript a página aparece inteira; com ele, o React hidrata (`src/main.tsx`). Por isso nada pode ler `window`
durante a renderização: leia em `useEffect`.

## Fotografias

Coloque as imagens oficiais em `public/images/` com os nomes listados em
[docs/fotografias.md](docs/fotografias.md). Enquanto um arquivo não existir, o
site mostra um quadro neutro no lugar, sem quebrar o layout.

Depois de trocar ou incluir uma foto, gere as versões menores:

```
node scripts/gerar-tamanhos.mjs
```

O script usa o Chrome do Playwright (já instalado no projeto) para criar cópias de 480 e 800 px de largura em
uma subpasta `tamanhos/` dentro da pasta de cada foto e reescreve `src/content/imageSizes.ts`. Com isso, cada foto ganha um `srcset` e o
navegador baixa só a largura de que precisa (o sushi ao lado do vídeo, por exemplo, cai de 368 KB para 76 KB); o
original continua sendo a maior opção e é o que o lightbox mostra.

As notas internas ficam em `docs/`, e as fotos recebidas em `fotos-instagram/`:
tudo o que está em `public/` é publicado com o site.

## Vídeo que não toca no celular

Abra o site no aparelho com `?video=teste` no fim do endereço (por exemplo, `https://comilancia.netlify.app/?video=teste`).
Um painel mostra o que o aparelho respondeu ao vídeo do site e a um vídeo de controle, só com HTML
(`src/lib/videoDiagnostics.ts`). Se só o controle toca, o defeito é do site; se nenhum toca, é um ajuste do aparelho.

## Medição de contatos

Todo clique em WhatsApp, telefone e rota envia um evento ao `dataLayer` (`src/lib/tracking.ts`):
`clique_whatsapp`, `clique_telefone` ou `clique_rota`, com o `local`: `hero`, `menu`, `localizacao`,
`rodape`, `flutuante` ou `privacidade`. O Google Tag Manager carrega quando `VITE_GTM_ID` tem um ID válido
(`GTM-XXXXXXX`): no computador, em `.env.local` (veja `.env.example`); no ar, nas variáveis de ambiente do Netlify,
seguido de um novo deploy. Sem ID, nada é baixado.

## Antes de publicar

- Aprovar o texto de `/privacidade` (`src/pages/Privacy.tsx`, hoje um rascunho) e, depois, tirar o `noindex` de
  `privacidade.html`.
- Cadastrar `VITE_GTM_ID` no Netlify.
- Revisar os textos marcados como genéricos e confirmar horário, endereço e telefone.
- Trocar o favicon (`public/favicon.svg`) e, se houver arte própria, a imagem de compartilhamento (`public/images/og-cover.jpg`, hoje um recorte da fotografia de abertura).
- Confirmar o domínio em `index.html` (canonical, Open Graph e dados estruturados) e em `public/sitemap.xml`.
- Otimizar as fotografias antes de subir.
