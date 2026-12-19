---
name: Restaurante Comilância
description: Site institucional de um restaurante de família em Miguel Pereira, RJ, aberto desde 1991.
colors:
  ink: "#080808"
  graphite: "#242424"
  gold: "#D4AD63"
  cream: "#F7F4EE"
  champagne: "#E5D3B3"
typography:
  display:
    fontFamily: "Cormorant Garamond, Cormorant Reserva, Georgia, serif"
    fontSize: "4.5rem"
    fontWeight: 500
    lineHeight: 1.02
    letterSpacing: "0em"
  headline:
    fontFamily: "Cormorant Garamond, Cormorant Reserva, Georgia, serif"
    fontSize: "3rem"
    fontWeight: 500
    lineHeight: 1.02
    letterSpacing: "0em"
  title:
    fontFamily: "Cormorant Garamond, Cormorant Reserva, Georgia, serif"
    fontSize: "1.875rem"
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: "0em"
  body:
    fontFamily: "Manrope, Manrope Reserva, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.625
    letterSpacing: "0em"
  label:
    fontFamily: "Manrope, Manrope Reserva, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0.28em"
rounded:
  sharp: "0px"
  full: "9999px"
spacing:
  gutter: "1.5rem"
  gutter-md: "2.5rem"
  gutter-lg: "3rem"
  section-y: "7rem"
  section-y-md: "10rem"
  container: "80rem"
  measure: "48rem"
components:
  button-gold:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sharp}"
    padding: "1rem 1.75rem"
  button-gold-hover:
    backgroundColor: "{colors.champagne}"
    textColor: "{colors.ink}"
  button-dark:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.cream}"
    rounded: "{rounded.sharp}"
    padding: "1rem 1.75rem"
  button-dark-hover:
    backgroundColor: "{colors.graphite}"
  button-outline:
    textColor: "{colors.cream}"
    rounded: "{rounded.sharp}"
    padding: "1rem 1.75rem"
  eyebrow:
    textColor: "{colors.gold}"
    typography: "{typography.label}"
  section-title:
    textColor: "{colors.cream}"
    typography: "{typography.display}"
---

# Design System: Restaurante Comilância

## Overview

**Estrela-Guia: "A Mesa Posta"**

A página é a mesa arrumada antes de o salão abrir. A toalha é preta — preto profundo, quase sem brilho —, o talher é dourado, e a comida é a única cor forte que entra em cena. Tudo o que o site desenha existe para não disputar com a fotografia: o fundo recua, a tipografia se comporta, e o prato fica no centro da luz.

Daí vem a disciplina do sistema. O dourado aparece em dose pequena e quase sempre fina: um fio de um pixel antes do olho de seção, uma linha de letra pequena em caixa-alta, a seta de um botão. Quando ele toma uma área inteira, é porque ali está a ação principal da página — e só ela. A serifa fala pela casa: é com ela que o restaurante diz "Da nossa família para a sua" e "Desde 1991". A sans-serif cuida da informação de serviço, aquela que a pessoa precisa ler com pressa: horário, endereço, botão, rótulo.

A atmosfera é de salão à meia-luz, mas o site é de almoço, e isso impede o excesso: nada de brilho chamativo (a única luz é um halo dourado a 10% atrás do vídeo do Hero, nunca por cima da comida), nada de dourado metálico, nada de sombra fazendo as coisas levitarem. A profundidade vem de camada sobre camada de preto e de fios finos, como a mesa vista de cima. A abertura mostra a comida em cor real, emoldurada e sem nada por cima: é o prato servido na toalha preta, não um banner.

**Key Characteristics:**

- Preto como toalha: a fotografia é a única fonte de cor saturada
- Dourado em fio e em letra pequena, nunca em área decorativa
- Duas vozes tipográficas: serifa para a casa, sans para o serviço
- Canto reto em tudo; círculo pleno só em alvo de toque
- Nada levita: profundidade por camada e por fio, não por sombra
- Movimento lento e editorial, sempre desligável

## Colors

Uma paleta de quatro tons quentes sobre preto: o que não é comida é toalha, talher ou guardanapo.

### Primary

- **Preto de Toalha** (#080808): fundo de praticamente toda a página e cor de texto sobre as seções claras. Não é preto puro — tem um grau de respiro que impede o corte duro contra a fotografia.
- **Dourado de Talher** (#D4AD63): a assinatura da casa. O brilho morno do talher sobre a toalha escura. Vive nos olhos de seção, nos fios de um pixel, no contorno de foco, no botão principal e na seleção de texto.

### Secondary

- **Champagne de Guardanapo** (#E5D3B3): o dourado em voz baixa. Fundo das seções que precisam clarear, itálico de destaque dentro dos títulos e estado de hover do botão dourado.
- **Grafite de Sombra** (#242424): superfície secundária — a moldura enquanto a foto não chegou, o fundo do botão escuro em hover. É o degrau entre o preto e a imagem.

### Neutral

- **Creme de Porcelana** (#F7F4EE): todo o texto sobre fundo escuro. Branco quebrado, nunca branco puro: sobre preto, o branco puro vibra e cansa. Textos secundários usam o mesmo creme a 85% ou 90%.

### Named Rules

**A Regra da Toalha Escura.** A única cor saturada da página é a comida. Nenhum bloco, cartão ou faixa recebe cor própria para "animar" a seção — se um trecho parece vazio, a resposta é fotografia ou respiro, nunca um retângulo colorido.

**A Regra do Fio.** O dourado entra como linha de um pixel e como letra de 14px em caixa-alta. Preencher uma área inteira com ele é reservado ao botão de ação principal, no máximo um por tela.

## Typography

**Fonte de display:** Cormorant Garamond (reserva: Cormorant Reserva, Georgia, serif). Serifa de contraste alto, com itálico de desenho caligráfico. É a voz da casa: dela saem a frase do hero, os títulos de seção e o "Desde 1991".

**Fonte de texto:** Manrope (reserva: Manrope Reserva, system-ui, sans-serif). Geométrica, de altura-x generosa, legível em corpo pequeno no celular. É a voz do serviço: parágrafos, horário, endereço, rótulos e botões.

As duas reservas são `@font-face` locais com métricas ajustadas (`size-adjust`, `ascent-override`) para que o texto ocupe o mesmo espaço antes de as fontes, hospedadas no próprio site, chegarem — a troca não empurra o layout.

### Hierarchy

- **Display** (Cormorant, 500, até 6rem no desktop e, no hero, no máximo 5rem (a largura da coluna é fixa a partir de 1280px, então crescer mais só quebraria a frase em três linhas), com `clamp` por altura de tela, entrelinha 0.98–1.02): a frase da casa na abertura. Cada linha sobe de dentro de uma máscara que corta o excesso.
- **Headline** (Cormorant, 500, 3rem → 3.75rem → 4.5rem por ponto de quebra, entrelinha 1.02): título de seção. Parte do título costuma vir em itálico champagne, destacando a palavra que carrega o sentido.
- **Title** (Cormorant itálico, 400, 1.5rem → 1.875rem, champagne): subtítulos curtos e frases de atmosfera, como "Desde 1991".
- **Body** (Manrope, 400, 1rem → 1.125rem, entrelinha 1.625, creme a 85–90%, medida máxima de 48rem): parágrafos e descrições.
- **Label** (Manrope, 500, 14px, caixa-alta, tracking 0.28em, dourado): olho de seção. No botão, o mesmo corpo com tracking 0.2em.

### Named Rules

**A Regra das Duas Vozes.** Serifa para o que a casa diz de si; sans para o que a pessoa precisa fazer ou conferir. Um horário nunca aparece em Cormorant; uma frase de tradição nunca aparece em Manrope.

**A Regra do Olho Dourado.** Todo título de seção é precedido por um fio dourado de 40px e um rótulo de 14px em caixa-alta. É o par que avisa, sem moldura nem fundo, que uma seção começou.

## Layout

Container de 80rem (`max-w-7xl`) centralizado, com margens laterais de 1.5rem no celular, 2.5rem a partir de 768px e 3rem a partir de 1024px. Parágrafos ficam presos a 48rem (`max-w-3xl`) para não passar da medida confortável de leitura.

O ritmo vertical é largo e constante: 7rem de respiro acima e abaixo de cada seção no celular, 10rem a partir de 768px. É esse espaço — e não régua, moldura ou faixa colorida — que separa uma seção da outra. Duas variações deliberadas: a História respira 11rem no desktop, por ser a seção mais longa de leitura, e a Gastronomia só recebe o respiro de cima, porque encosta na seção seguinte de propósito.

Pontos de quebra do Tailwind, usados nesta ordem de frequência: **md (768px)** é o divisor real do projeto, onde o site deixa de ser coluna única; **lg (1024px)** reorganiza as grades de duas e três colunas; **sm (640px)** e **xl (1280px)** fazem ajustes pontuais. Grades usam 6 ou 12 colunas em `lg`, com blocos de alturas desiguais na galeria.

Alturas da abertura são medidas em `svh`, não `vh`: no celular, com a barra do navegador recolhendo, `vh` provoca saltos.

## Elevation & Depth

**Sem sombra, por princípio.** Nada no site levita. A profundidade nasce de camadas de preto sobre preto, de fios dourados ou cremes de um pixel, e da própria fotografia recuando sob uma sobreposição escura. É a mesa vista de cima: tudo encostado na toalha.

**Shadow Vocabulary**

- `0 14px 32px -22px rgba(0, 0, 0, 0.85)` — única sombra do sistema. Aparece sob o cabeçalho fixo somente depois que a página rola, para separá-lo do conteúdo que passa por baixo. Desaparece com o menu aberto.

As sobreposições fazem o trabalho que a sombra faria, mas nunca sobre a comida, salvo na abertura do celular em pé. No desktop, a abertura não tem véu, degradê, vinhete nem grão: o vídeo fica em cor real dentro da moldura, e o texto vive ao lado (ou abaixo), sobre o preto.

### Named Rules

**A Regra da Mesa Posta.** Se um elemento parece precisar de sombra para se destacar, o problema é de espaço ou de contraste, não de elevação. Aumente o respiro, troque o tom do fundo ou use um fio — não adicione `box-shadow`.

## Shapes

Canto reto em tudo: botões, cartões, fotografias, campos, faixas. O único arredondamento do sistema é o círculo pleno, reservado ao atalho flutuante do WhatsApp (recolhido, ele é um círculo dourado) e aos pontos indicadores.

A abertura é um vídeo vertical numa moldura retangular de canto reto, com fio dourado a 15%, que não reage à rolagem. O efeito antigo de moldura que encolhia com cantos côncavos e o mergulho na foto saíram: com a comida emoldurada, nada precisa crescer nem escurecer.

Bordas são sempre hairline de um pixel, em dourado ou creme com opacidade baixa (`border-gold/15`, `border-gold/20`, `border-cream/10`). Divisórias de lista seguem a mesma lógica. Uma borda no sistema nunca tem dois pixels.

A fotografia é sempre cortada em retângulo cheio, com o enquadramento definido por `object-position` por tela, nunca por moldura decorativa.

## Components

**Botão** — *editorial e discreto: letra pequena em caixa-alta, muito espaço em volta, e a cor mudando devagar.* Retângulo sem arredondamento, 1rem de altura interna por 1.75rem nas laterais, rótulo de 14px com tracking 0.2em. Três variantes: **dourado** (fundo dourado, texto preto; hover vai para champagne) para a ação principal; **escuro** (fundo preto, texto creme; hover para grafite) sobre fundos claros; **contorno** (transparente com borda da cor atual; hover preenche com 10% da própria cor) para a ação secundária. A transição de cor leva 500ms na curva editorial. Com `showArrow`, a seta avança 4px no hover — só com mouse. Ao acionar, a **onda do toque**: um círculo se abre do ponto tocado (550ms, `clip-path`), cobre o botão e some, enquanto ele cede a 0,97 e volta. A onda é champagne no dourado (creme com o mouse em cima, porque o botão já está champagne), dourado a 35% no escuro e a própria cor a 25% no contorno. Com movimento reduzido, só opacidade. Foco: contorno dourado de 2px, afastado 4px.

**Olho de seção** — *o par que anuncia a seção sem moldura.* Fio dourado de 40px por 1px, seguido de rótulo de 14px em caixa-alta com tracking 0.28em. Em fundo claro, fio e texto viram preto a 40% e 70%.

**Título de seção com máscara** — *componente de assinatura.* Cada linha do título vive dentro de uma faixa com `overflow: hidden` e sobe de baixo para cima quando entra na tela, uma vez só. Com movimento reduzido, aparece em fade curto, sem deslocar.

**Cartão de gastronomia** — *a fotografia é o cartão.* Fotografia em retângulo cheio, título em serifa e descrição em sans logo abaixo, sem fundo nem borda própria. Com mouse, a foto dá um zoom de 3% em 700ms, dentro do mesmo recorte — o cartão não muda de tamanho.

**Hero** — *a mesa posta.* Fundo preto, container de 80rem. A partir de 1024px, grade de 12 colunas: texto à esquerda (colunas 1–6), alinhado à esquerda e centrado na vertical; vídeo à direita (colunas 8–12) numa moldura de canto reto, altura min(78svh, 760px), proporção 9/16, `object-fit: cover`, fio dourado a 15%. Entre 768 e 1023px, as mesmas duas colunas com o vídeo menor; a moldura nunca passa da sua faixa da grade e, no tablet em pé, fica um pouco mais alta que 9/16 em vez de invadir o texto. No celular em pé, o vídeo ocupa a tela inteira atrás do conteúdo: o texto e o selo ficam no alto e as ações no pé, sobre um véu preto (de 66% a 94%), e no meio o véu cai para 14%, para o prato aparecer; o endereço não entra. Ali "Como chegar" é compacto e "Cardápio japonês" é só texto com fio dourado; deitado, volta a ficar ao lado do texto. Ordem do texto: "Desde 1991" (Title), o título em duas linhas (Display), o subtítulo (Body, creme a 90%), o selo de funcionamento, o endereço (Manrope, creme a 85%) e as ações: "Como chegar" dourado e "Cardápio japonês" em contorno. Um vídeo só, vertical, sem áudio, com pôster, que toca sozinho e em loop o tempo todo, sem botão (também com movimento reduzido, por decisão do restaurante). A partir de 1280px, um segundo prato — foto real da cozinha japonesa da casa, canto reto, fio dourado a 25%, 62% da largura da moldura (limitado ao espaço até o subtítulo), proporção 5/6 — fica à esquerda do vídeo, alinhado pela base, a 20px dele, sem tocar a comida nem o texto; abaixo disso ele some. Atrás dos dois, a partir de 768px, uma luz de mesa: halo dourado a 10% sobre o preto, nunca por cima da comida. Entrada única: o título sobe por máscara, letra por letra, o botão dourado se abre do centro, a moldura se revela de baixo para cima (clip-path, 700ms), o segundo prato faz o mesmo 150ms depois, e o resto chega em fade curto.

**Galeria** — *grade de alturas desiguais, como fotos espalhadas na mesa.* Blocos de 200px (260px a partir de 768px) em 2 ou 6 colunas, com filtros por categoria em forma de botão retangular: ativo em fundo dourado com texto preto, inativo com borda creme a 20%. A legenda só aparece no hover, subindo de um degradê preto. Clicar abre o lightbox, que trava a rolagem, leva o foco ao botão de fechar e devolve o foco à foto de origem ao sair.

**Selo de funcionamento** — *a informação mais perecível da página, dita em uma linha.* Ponto circular que pulsa três vezes ao entrar e para (o vídeo é o único movimento contínuo da página) e texto curto: "Aberto agora" ou "Fechado agora · abre às 11h", calculado no horário de São Paulo.

**Cabeçalho** — Fixo no topo e de altura fixa. Transparente sobre a foto de abertura; ao sair do topo, o fundo escurece, o logotipo vai de 3rem para 2.25rem por `scale(0.75)` preso à esquerda, e a única sombra do sistema aparece (num pseudo-elemento, só a opacidade muda). Sobre as seções champagne ele troca para a variante escura sobre claro: fundo champagne, texto e ícones em preto, fio a 40%. A seção ativa é marcada por um fio de 1px sob o link (a Regra do Fio), um elemento só que anda por `translateX` + `scaleX` em 250ms na `--ease-in-out`; acima da primeira seção não há fio. Os links têm 34px de altura visível, mas uma camada invisível estende o clique para 44px, sem afastar o fio do texto. Cores e fundo trocam em 200ms. No celular vira menu de painel, que trava a rolagem e prende o foco enquanto aberto.

## Do's and Don'ts

### Do:

- **Do** deixar a comida limpa: **nenhum texto, véu ou degradê por cima da comida.** A única exceção é a abertura no celular em pé, em que o vídeo é o fundo. No resto, texto e ações vivem sobre o preto, ao lado ou abaixo da imagem.

- **Do** usar o preto (#080808) como fundo padrão e deixar a fotografia ser a única cor saturada da tela.
- **Do** aplicar o dourado (#D4AD63) em fio de 1px, em rótulo de 14px e no botão principal — no máximo um botão dourado por tela.
- **Do** separar seções por respiro vertical: 7rem no celular, 10rem a partir de 768px.
- **Do** escrever título em Cormorant Garamond e informação de serviço em Manrope.
- **Do** manter canto reto, deixando o círculo pleno apenas para o atalho do WhatsApp e os pontos indicadores.
- **Do** animar só `opacity` e `transform` (e `clip-path`, para recorte), com os tokens de `src/index.css`: `--ease-out` (`cubic-bezier(0.22, 1, 0.36, 1)`, ou `power4.out` no GSAP) para o que entra ou responde, e `--ease-in-out` (`cubic-bezier(0.77, 0, 0.175, 1)`) para o que muda de lugar dentro da tela. Nunca `ease-in`, nunca `transition: all`, nunca `scale(0)`.
- **Do** fazer toda entrada começar do HTML visível, para que nada desapareça se o JavaScript falhar.
- **Do** oferecer uma versão sem deslocamento para `prefers-reduced-motion`, verificando que nenhum `transform` é escrito nesse modo.
- **Do** medir alturas de tela cheia em `svh`.
- **Do** manter o contorno de foco dourado de 2px com 4px de afastamento em tudo que recebe foco — inclusive o mapa, cujo anel vai na moldura (o iframe de outro site não se marca como focado).

### Don't:

- **Don't** adicionar `box-shadow` a cartão, botão ou seção: a única sombra do sistema é a do cabeçalho rolado.
- **Don't** arredondar cantos de cartão, botão, campo ou fotografia.
- **Don't** usar branco puro (#FFFFFF) sobre o preto — o texto é creme (#F7F4EE), em 85% a 90% quando secundário.
- **Don't** preencher áreas grandes com dourado nem usar degradê metálico: ele é fio e letra.
- **Don't** pôr dois pixels de borda; hairline de 1px com opacidade baixa é a regra.
- **Don't** colocar fundo colorido atrás de um bloco para dar destaque — aumente o respiro ou use fotografia.
- **Don't** animar `width`, `height`, `top` ou `left`.
- **Don't** deixar legenda ou informação essencial só no hover: no toque ela não existe.
- **Don't** usar `vh` para alturas de tela cheia no celular.
- **Don't** publicar preço, prato ou avaliação sem origem oficial — a regra de conteúdo vale também para o que o design pede.
