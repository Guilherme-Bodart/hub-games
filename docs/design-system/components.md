# Design System Components Guide

Reference for the unified, clean visual standard used across Catalog, Lobby, Settings, and Games in Hub Games.

## Core Rules

1. Always reuse `src/ui/atoms/*` over custom one-off controls.
2. Style with `StyleSheet.create` and tokens from `src/theme` (`theme.semantic.*`, `getGameAccent`, `ELEVATION_STYLES`).
3. Use `Ionicons` (`@expo/vector-icons`) for all icons.
4. Keep every interactive target at least `44×44px`.
5. Avoid nested concentric borders, double seams, artificial 3D plinths, or fake gloss strips.
6. Put drop shadows (`ELEVATION_STYLES`) on containers **without** `overflow: 'hidden'` so iOS renders them properly.

## Color Direction (`studioParty`, light-only)

- Background: `#F4F6FB` (`theme.semantic.bg.app`)
- Surface (cards/modals): `#FFFFFF` (`theme.semantic.bg.surface`)
- Primary text: `#181C3A` (`theme.semantic.text.primary`)
- Secondary text: `#525C7A` (`theme.semantic.text.secondary`)
- Primary action: `#5B6CFF` (`theme.semantic.button.primary.bg`) with `#FFFFFF` text
- Accent action: `#FF4D6D` (`theme.semantic.button.accent.bg`) with `#FFFFFF` text
- Semantic status: success `#12B981`, warning `#F59E0B`, error `#F43F5E`, info `#3B82F6`
- Per-game accents live in `src/theme/gameAccents.ts`.

## Core Atoms (`src/ui/atoms/`)

### `Button`
- Shape: clean full-pill capsule (`borderRadius: 999`).
- Sizes: `sm` (`44px`), `md` (`48px`), `lg` (`54px`).
- Variants: `primary`, `secondary`, `accent`, `ghost`, `destructive`.
- Shadow: `ELEVATION_STYLES.card` when enabled and non-ghost; `flat` otherwise.
- Border: `1px` hairline only on `secondary` (no dark border on filled buttons).
- Optional props: `leftIcon` (`Ionicons`), `loading`, `disabled`, `color`, `textColor`, `testID`, `accessibilityLabel`.
- Feedback: `scale: 0.97` + subtle opacity dip on press.

### `IconCircleButton`
- Shape: clean circle (`borderRadius: 999`), minimum `44×44px`.
- Tones: `neutral`, `primary`, `secondary`, `destructive`, `ghost`.
- Shadow: `ELEVATION_STYLES.card` for non-ghost, enabled states.
- Feedback: `scale: 0.94` + subtle opacity dip on press.

### `SegmentedPillControl`
- Full-pill track containing capsule options (`minHeight: 44px`), row or stacked layout.
- Selected option renders filled accent color + `ELEVATION_STYLES.card`.

### `GameTopBar`
- Capsule header using `IconCircleButton` (`44×44px`) on left/right, title/subtitle center, optional status dot/pill.

### `BottomActionDock`
- Safe-area-aware bottom action bar that reports its exact measured height to `GameScreenShell` via context.

### `Modal`
- Respects safe-area insets, constrained `maxHeight: '88%'`, `IconCircleButton` close control (`44×44px`).

## Shared `RevealCard` (`src/features/games/shared/reveal-card/`)
- Single clean rounded surface (`borderRadius: 28`), `ELEVATION_STYLES.hero` applied on outer `cardStage` (outside `overflow: 'hidden'`).
- Front face: optional subtle pass label, host star icon, avatar halo, player name, clean progress bar, dynamic hint (`hold` vs `charging`).
- Back face: soft gradient surface, single holographic foil sweep driven by 3D tilt, non-truncating adaptive typography (`number`, `secret`, `prompt`, `impostor`), minimal release hint.
- Synchronized hold timing via `REVEAL_CARD_DEFAULT_HOLD_MS` (`650ms`), resetting charge progress cleanly on release.
