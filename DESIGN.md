---
name: "Hub Games — Colecionavel Tatil"
description: "Contrato visual unico para o Hub Games (React Native) na direcao luminosa, perolada e colecionavel tatil inspirada em Pokemon TCG Pocket."
---

## Overview

Direcao visual luminosa, tatil e colecionavel para o aplicativo mobile **Hub Games** (pt-BR), pensado para amigos jogando presencialmente ou online no celular. Superficies peroladas com relevo suave substituem caixas chapadas com bordas finas, combinando botoes circulares e em capsula com cartas colecionaveis de brilho holografico sutil.

**Regras de implementacao React Native:**
- **Regra central — "So cartas sao cartas":** Nao empilhar caixas retangulares com bordas em volta de cada secao. Cabecalhos sao abertos sobre o fundo perolado; temas de rodada (e a barra de escala `1-100` + botao shuffle) ficam diretamente sobre o fundo perolado sem caixa, borda ou sombra. O tabuleiro de ordenacao nunca tem caixa externa envolvendo os cards (apenas o trilho vertical + os cards individuais dos jogadores direto sobre o fundo perolado), e o resumo de resultado na base e tipografia limpa + icone direto sobre o fundo (sem caixa, sem borda e sem pilula). Apenas as proprias cartas dos jogadores e a Carta Secreta recebem formato e relevo de carta.
- **Cabecalho aberto sem box externo (padrao definitivo em TODAS as telas):** Nenhuma tela usa barra ou pilula externa envolvendo o cabecalho.
  - **Catalogo:** avatar ampliado (`~54px`, anel branco suave e sombra leve) com micro-badge circular de lapis (`~20px`) ancorado na borda inferior direita + nome unico em destaque limpo (sem subtexto) diretamente sobre o fundo + apenas botao circular de configuracoes solto a direita (o botao aleatorio fica dentro do modal de editar perfil).
  - **Lobby:** botoes circulares soltos nas pontas (`<` e engrenagem) + titulo do jogo no centro com mini-circulo `"▾"` (`22-24px`) tintado na cor de destaque do jogo + barrinha curta arredondada (`28x3px`, `borderRadius: 9999`) na cor do jogo logo abaixo do titulo (sem mini-capa 3D).
  - **Telas de jogo (`Sintonia · Resultado`, `Sintonia · Carta Secreta`):** botao circular voltar (`<`) e botao circular `?` soltos diretamente sobre o fundo perolado, com titulo e subtitulo limpos no centro (e pill compacto `2/4` ao lado do `?` na Revelacao).
- **Botoes circulares e capsula:** Botoes de acao no topo (voltar, configuracoes, ajuda `?`, ocultar/copiar codigo, trocar tema) sao sempre circulares (`40px` a `44px`, `borderRadius: 9999`), com preenchimento perolado claro e sombra inferior suave de relevo. Botoes principais e de rodape usam formato capsula (`borderRadius: 9999`) com gradiente vertical sutil e borda inferior de profundidade.
- **Carta colecionavel tatil (Carta Secreta):** Proporcao generosa de trading card (`~2.5:3.5` / `5:7`), ocupando o destaque central da tela com brilho holografico/prismatico luminoso, aura/geometria sutil atras do numero secreto, micro-ornamentos discretos nos cantos e avatar + nome integrados na propria carta — **nunca** empilhar bordas concentricas ou multiplos contornos aninhados.
- **Cards verticais 2 colunas no catalogo:** Grade de 2 colunas com capa 3D grande ocupando toda a parte superior (com badge de modo `Festa` ou `Local` no canto superior esquerdo) e informacoes limpas embaixo (titulo completo sem truncamento, pill de jogadores e icone de microfone quando aplicavel). O card inteiro e tocavel; nao incluir botoes "Play" ou "Jogar", nem metaforas inventadas (raridade, estrelas, moedas, niveis).

## Colors

Base clara e luminosa em branco perolado (`#F8F9FF` / `#EFF4FF`), azul cobalto real (`#2A14B4` / `#4338CA`) para acoes primarias, ciano celeste para modos e acentos holograficos, verde menta luminoso (`#0E7C56` / `#E6FBF3`) para acertos/pronto e rosa coral suave (`#C93655` / `#FFE8EC`) para erros e quebra de sequencia.

```yaml
colors:
  foil-gold: "#F59E0B"
  foil-cyan: "#38BDF8"
  foil-rose: "#F472B6"
  light:
    primary: "#2A14B4"
    on-primary: "#FFFFFF"
    primary-container: "#4338CA"
    on-primary-container: "#E3DFFF"
    secondary: "#006591"
    on-secondary: "#FFFFFF"
    secondary-container: "#E5F2FF"
    on-secondary-container: "#00344D"
    tertiary: "#5C2F00"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#FFEDE3"
    on-tertiary-container: "#4D2600"
    success: "#0E7C56"
    on-success: "#FFFFFF"
    success-container: "#E6FBF3"
    on-success-container: "#0B5D40"
    error: "#C93655"
    on-error: "#FFFFFF"
    error-container: "#FFE8EC"
    on-error-container: "#8E223B"
    background: "#F8F9FF"
    on-background: "#0B1C30"
    surface: "#F8F9FF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#EFF4FF"
    surface-container: "#E5EEFF"
    surface-container-high: "#DCE9FF"
    on-surface: "#0B1C30"
    surface-variant: "#E4E0F3"
    on-surface-variant: "#464554"
    outline: "#737182"
    outline-variant: "#C7C4D7"
```

## Typography

Tipografia geometrica limpa e luminosa: **Mulish** para titulos, nomes de jogos e numeros de destaque, **Instrument Sans** para textos de interface e rotulos, e **Source Code Pro** para codigos de sala, contadores e escalas numericas (`tabular-nums`).

```yaml
typography:
  display-lg:
    fontFamily: "Mulish"
    fontSize: 36px
    fontWeight: 800
    lineHeight: 40px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Mulish"
    fontSize: 28px
    fontWeight: 800
    lineHeight: 32px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Mulish"
    fontSize: 22px
    fontWeight: 800
    lineHeight: 26px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Mulish"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 22px
    letterSpacing: -0.1px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 15px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 700
    lineHeight: 16px
    letterSpacing: 0.2px
  mono-lg:
    fontFamily: "Source Code Pro"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 26px
    letterSpacing: -0.5px
  mono-sm:
    fontFamily: "Source Code Pro"
    fontSize: 12px
    fontWeight: 700
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Viewport mobile retrato de referencia `390x844` com margens horizontais de `16px`, respiro vertical equilibrado de `12px` a `16px` entre secoes, sem vaos exagerados nem elementos comprimidos.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 20px
  page-margin: 16px
```

## Elevation & Depth

Relevo tatil perolado: sombras suaves coloridas (`rgba(42, 20, 180, 0.08)`) combinadas com realce interno superior branco (`inset 0 2px 0 rgba(255,255,255,0.95)`) e base fisica sutil (`0 3px 0 #D3E4FE`). Cartas reveladas usam gradiente holografico diagonal discreto (`foil-cyan`, `foil-rose`, `foil-gold` em baixa opacidade).

## Shapes

Capsulas limpas (`full`) para botoes, pills de codigo e chips de status; cantos arredondados generosos (`lg` / `xl`) para cartas colecionaveis e cards de jogos.

```yaml
rounded:
  sm: 8px
  DEFAULT: 16px
  md: 20px
  lg: 24px
  xl: 28px
  full: 9999px
```

## Motion & Micro-interaction

Toque tatil imediato com leve afundamento (`translateY(2px)`) e inclinacao especular suave ao segurar a Carta Secreta.

```yaml
motion:
  card-tilt:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  capsule-press:
    duration: 90ms
    delay: 0ms
    timingFunction: ease-out
```

## Voice & Content Strategy

Portugues brasileiro direto, natural e sem jargoes de jogos colecionaveis ou termos corporativos. Rotulos curtos e legiveis para leitura instantanea em grupo.
