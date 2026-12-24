import { Ionicons } from '@expo/vector-icons';
import { ComponentProps } from 'react';

import { ThemeTokens } from '@/src/theme/types';

export const REVEAL_CARD_DEFAULT_HOLD_MS = 650;

export type RevealCardMode = 'number' | 'secret' | 'impostor' | 'prompt';

export type RevealCardPlayer = {
  avatarId: number;
  isHost?: boolean;
  name: string;
};

export type RevealCardCopy = {
  chargingLabel: string;
  holdHintLabel: string;
  passPillLabel?: string;
  releaseHintLabel: string;
  waitingLabel: string;
};

export type RevealCardContent = {
  accentColor?: string;
  badgeLabel?: string;
  footerTag?: string;
  iconName?: ComponentProps<typeof Ionicons>['name'];
  mode: RevealCardMode;
  revealedLabel: string;
  subtitle?: string;
  value: string | number;
};

export type RevealCardPaperEffect = {
  enabled: boolean;
  gradientColors: [string, string, string];
};

export type RevealCardVisualTokens = {
  accentColor: string;
  avatarHaloBackgroundColor: string;
  avatarHaloBorderColor: string;
  chargeBorderColor: string;
  foilColors: [string, string, string, string];
  hintTextColor: string;
  holdProgressFillColor: string;
  holdProgressTrackBackgroundColor: string;
  hostBadgeBackgroundColor: string;
  hostBadgeTintColor: string;
  paperEffect: RevealCardPaperEffect;
  revealHeaderBackgroundColor: string;
  revealHeaderTintColor: string;
  revealHintColor: string;
  revealLabelColor: string;
  revealTextColor: string;
  shellBackgroundColor: string;
  shellBorderColor: string;
  shellToneColors: [string, string, string];
  waitingTextColor: string;
};

export type RevealCardProps = {
  accessibilityLabel?: string;
  content: RevealCardContent;
  copy: RevealCardCopy;
  holdDurationMs?: number;
  isLocalReady: boolean;
  isRevealed: boolean;
  maxHeight?: number;
  onInteractionChange?: (active: boolean) => void;
  onPressIn: () => void;
  onPressOut: () => void;
  player: RevealCardPlayer | null;
  theme: ThemeTokens;
};
