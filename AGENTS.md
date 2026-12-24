# Padrão Obrigatório de Arquitetura (Hub Games)

Este arquivo define a fonte única de verdade sobre como o agente deve estruturar código e UI neste repositório.

## Regras de ouro

1. `app/*.tsx` é camada de rota/composição, não de implementação pesada.
2. Componentes de tela devem ser separados por feature (`src/features/<feature>/...`).
3. Lógica de negócio não fica em componente visual.
4. Estilos de tela não devem ficar todos no arquivo de rota.
5. `src/ui/` **nunca** importa de `src/features/`. Utilitários e stores compartilhados entre UI e features vivem em `src/shared/`.
6. Mudanças novas devem seguir o padrão; não adicionar dívida técnica nova.

## Limites de tamanho (obrigatórios)

1. Arquivo de rota (`app/...`): máximo recomendado `200` linhas, máximo absoluto `280`.
2. Componente visual: máximo recomendado `180` linhas, máximo absoluto `250`.
3. Hooks/services/logic: máximo recomendado `220` linhas, máximo absoluto `320`.
4. Se estourar limite: extrair imediatamente.

## Estrutura alvo por feature

```text
src/
  shared/                        # avatares, preferências e utilitários transversais
  ui/atoms/                      # design system reutilizável (não importa features)
  theme/                         # tokens semânticos, elevação e accents por jogo
  features/<feature>/
    screens/
      <Feature>Screen.tsx        # composição da tela
    components/
      <Feature>Header.tsx
      <Feature>Card.tsx
      index.ts
    hooks/
      use<Feature>Screen.ts
    services/                    # I/O (Firebase, AsyncStorage, rede)
    styles/
      <feature>Styles.ts         # StyleSheet.create
    types/
      <feature>.types.ts
    constants/
      <feature>.constants.ts
    utils/
      <feature>.utils.ts
```

## Padrão para telas (container/presentation)

1. Rota (`app/...`) delega para `src/features/.../screens/...`.
2. `Screen` compõe layout e chama hooks.
3. `components` recebem props já preparadas.
4. `hooks` concentram estado, derivação e handlers.
5. `services` concentram I/O (Firebase, storage, rede).

## Design System e UI (padrão real único)

1. **Estilização:** 100% `StyleSheet.create` + tokens de `src/theme` (`theme.semantic.*`, `getGameAccent`). Não usar NativeWind/Tailwind.
2. **Sombras:** sistema único via `ELEVATION_STYLES` (`src/theme/elevation.ts`). Não inventar sombras soltas nem aplicar `overflow: 'hidden'` no mesmo `View` que carrega sombra (quebra iOS).
3. **Ícones:** biblioteca única **`Ionicons`** (`@expo/vector-icons`). Não usar `SymbolView` nem caracteres soltos (`"?"`, `"×"`, `"-"`, `"+"`).
4. **Botões:**
   - Ações com texto (`Button`): cápsula limpa (`borderRadius: 999`), sombra suave (`ELEVATION_STYLES.card`), sem plinth/borda dupla e sem faixa falsa de brilho; feedback de toque via `scale: 0.97` e opacidade.
   - Ações só de ícone (`IconCircleButton`): círculo limpo (`44×44` mínimo), mesma sombra e feedback `scale: 0.94`.
   - Seletores (`SegmentedPillControl`): cápsula limpa (`minHeight: 44`).
5. **Superfícies e Cartas (`RevealCard`):** uma única borda sutil por cartão, sombra externa no wrapper sem `overflow: 'hidden'`, respiro interno generoso — proibido empilhar bordas concêntricas dentro de bordas.
6. **Idioma:** usar `useI18n().t()` com chaves em `src/i18n/translations.ts` (evitar textos soltos ou ternários repetidos em código novo).
7. **Tema:** o app é claro (`studioParty`, `userInterfaceStyle: "light"`).

## Anti-padrões proibidos

1. Arquivo único gigante com lógica + UI + styles + chamadas remotas.
2. Duplicar lógica entre features (ex.: helpers Firebase, metadados de jogo, normalização de avatar).
3. Empilhar bordas, plinths, sombras ou gradientes desnecessários para "decorar" botões e cartas.
4. Criar novas variações de botão/card ignorando `src/ui/atoms`.
5. `src/ui/` importando de `src/features/`.

## Checklist obrigatório antes de finalizar qualquer task

1. Arquivo final respeita limites de tamanho?
2. Rota está leve e delegando para feature?
3. Lógica de negócio está fora da view?
4. Estilos estão separados e usam tokens de `src/theme` + `ELEVATION_STYLES`?
5. Ícones em `Ionicons` e botões no padrão limpo?
6. `npx tsc --noEmit` passou?
7. `npm test -- --watchAll=false` passou?
