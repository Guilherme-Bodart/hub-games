import { ThemeTokens } from '@/src/theme';

export type IconButtonTone = 'neutral' | 'primary' | 'secondary' | 'destructive' | 'ghost';

export type ResolvedIconButtonTone = {
  backgroundColor: string;
  borderColor: string;
  iconColor: string;
};

export const resolveIconButtonTone = (
  theme: ThemeTokens,
  tone: IconButtonTone
): ResolvedIconButtonTone => {
  if (tone === 'primary') {
    return {
      backgroundColor: theme.semantic.button.primary.bg,
      borderColor: 'transparent',
      iconColor: theme.semantic.button.primary.text,
    };
  }

  if (tone === 'secondary') {
    return {
      backgroundColor: theme.semantic.bg.surface,
      borderColor: theme.semantic.border.strong,
      iconColor: theme.semantic.button.accent.bg,
    };
  }

  if (tone === 'destructive') {
    return {
      backgroundColor: theme.semantic.badge.errorBg,
      borderColor: 'transparent',
      iconColor: theme.semantic.badge.errorText,
    };
  }

  if (tone === 'ghost') {
    return {
      backgroundColor: 'transparent',
      borderColor: 'transparent',
      iconColor: theme.semantic.text.primary,
    };
  }

  return {
    backgroundColor: theme.semantic.bg.surface,
    borderColor: theme.semantic.border.hairline,
    iconColor: theme.semantic.text.primary,
  };
};
