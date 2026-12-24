# Arquitetura de Frontend - Hub Games

## Objetivo

Padronizar desenvolvimento React Native/Expo para:

1. reduzir acoplamento;
2. acelerar manutenção;
3. facilitar evolução visual sem quebrar lógica;
4. permitir trabalho paralelo por feature.

## Princípios

1. **Feature-first**: cada domínio (`catalog`, `lobby`, `settings`, `games/*`) organiza seus próprios componentes/hooks/services.
2. **Camada `src/shared/`**: código transversal usado tanto por `src/ui/` quanto por `src/features/` (catálogo de avatares, preferências do usuário). `src/ui/` nunca importa de `src/features/`.
3. **Container vs Presentation**: separar tela que orquestra de componente que renderiza.
4. **Single responsibility**: cada arquivo tem um motivo claro para mudar.
5. **Design system primeiro**: UI reutilizável em `src/ui/atoms` antes de criar novo componente.
6. **Fonte única de verdade**: metadados de jogos vêm dos plugins em `src/features/games/registry.ts`.

## Estrutura recomendada

```text
app/
  lobby.tsx                       # rota leve, delega para feature
  game/[gameId].tsx               # rota leve, delega para feature

src/
  shared/
    avatars/                      # catálogo gerado + helpers de normalização
    preferences/                  # store de som, hápticos e movimento reduzido
  ui/
    atoms/                        # Button, IconCircleButton, SegmentedPillControl, etc.
    audio/
    feedback/
    motion/
  theme/
    themes.ts                     # tema único claro (studioParty)
    elevation.ts                  # sistema único de sombras (ELEVATION_STYLES)
    gameAccents.ts                # paleta por jogo
  features/
    <feature>/
      screens/
      components/
      hooks/
      services/
      styles/
      types/
      constants/
      utils/
```

## Limites de arquivo

1. Rota: recomendado até `200`, máximo `280` linhas.
2. Componente: recomendado até `180`, máximo `250` linhas.
3. Hook/service/logic: recomendado até `220`, máximo `320` linhas.

Ao ultrapassar o recomendado, extrair imediatamente.

## UI e Design System

1. Reutilizar `src/ui/atoms`.
2. 100% `StyleSheet.create` + tokens via `theme.semantic.*`, `getGameAccent` e `ELEVATION_STYLES`.
3. Ícones padronizados em `Ionicons` (`@expo/vector-icons`).
4. Botões cápsula limpos (`borderRadius: 999`) e botões circulares de ícone (`44×44` mínimo) com sombra suave real e feedback de escala — sem plinths nem brilhos artificiais.
5. Cartas e superfícies com 1 única borda sutil e sombra aplicada fora de `overflow: 'hidden'`.
