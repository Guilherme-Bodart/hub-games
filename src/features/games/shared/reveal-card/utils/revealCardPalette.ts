import {
  RevealCardMode,
  RevealCardVisualTokens,
} from '@/src/features/games/shared/reveal-card/types/revealCard.types';
import { getGameAccent } from '@/src/theme';
import { ThemeTokens } from '@/src/theme/types';
import { shiftHexColor, withAlpha } from '@/src/theme/utils';

type PaletteOptions = {
  isRevealed?: boolean;
  accentColor?: string;
};

export function buildRevealCardVisualTokens(
  theme: ThemeTokens,
  mode: RevealCardMode,
  options?: PaletteOptions
): RevealCardVisualTokens {
  const sintoniaAccent = getGameAccent('sintonia');
  const impostorAccent = getGameAccent('impostor-neon');
  const isImpostor = mode === 'impostor';
  const isImpostorRevealed = isImpostor && (options?.isRevealed ?? true);
  const customAccent = !isImpostor || isImpostorRevealed ? options?.accentColor : undefined;

  const accentColor =
    customAccent ??
    (isImpostorRevealed
      ? impostorAccent.primary
      : mode === 'number'
        ? sintoniaAccent.primary
        : theme.semantic.button.primary.bg);

  const secondaryColor = isImpostorRevealed
    ? theme.semantic.status.warning
    : mode === 'number'
      ? theme.semantic.status.info
      : shiftHexColor(accentColor, 0.24);

  const surface = theme.semantic.bg.surface;
  const subtle = theme.semantic.bg.subtle;
  const inverse = theme.semantic.text.inverse;

  const paperBase = shiftHexColor(impostorAccent.tint, 0.04);
  const paperMid = impostorAccent.tint;
  const paperEdge = withAlpha(impostorAccent.primary, 0.16);

  const shellToneColors: [string, string, string] = isImpostorRevealed
    ? [paperBase, paperMid, paperEdge]
    : ['#F6F8FF', '#EFF4FF', '#E5E1FF'];

  const foilColors: [string, string, string, string] = [
    withAlpha(inverse, 0),
    withAlpha(secondaryColor, isImpostorRevealed ? 0.24 : 0.18),
    withAlpha(accentColor, isImpostorRevealed ? 0.28 : 0.22),
    withAlpha(inverse, 0),
  ];

  const revealTextColor = isImpostorRevealed
    ? customAccent
      ? shiftHexColor(customAccent, -0.16)
      : impostorAccent.plinth
    : mode === 'number'
      ? accentColor
      : theme.semantic.text.primary;

  return {
    accentColor,
    avatarHaloBackgroundColor: withAlpha(accentColor, 0.08),
    avatarHaloBorderColor: withAlpha(accentColor, 0.24),
    chargeBorderColor: accentColor,
    foilColors,
    hintTextColor: theme.semantic.text.secondary,
    holdProgressFillColor: accentColor,
    holdProgressTrackBackgroundColor: subtle,
    hostBadgeBackgroundColor: theme.semantic.badge.hostBg,
    hostBadgeTintColor: theme.semantic.badge.hostText,
    paperEffect: {
      enabled: isImpostorRevealed,
      gradientColors: [paperBase, paperMid, paperEdge],
    },
    revealHeaderBackgroundColor: withAlpha(accentColor, 0.12),
    revealHeaderTintColor: accentColor,
    revealHintColor: theme.semantic.text.secondary,
    revealLabelColor: theme.semantic.text.muted,
    revealTextColor,
    shellBackgroundColor: isImpostorRevealed ? paperBase : '#EFF4FF',
    shellBorderColor: isImpostorRevealed
      ? withAlpha(accentColor, 0.42)
      : withAlpha(theme.semantic.border.strong, 0.72),
    shellToneColors,
    waitingTextColor: theme.semantic.text.secondary,
  };
}
