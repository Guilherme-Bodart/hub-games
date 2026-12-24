import { Ionicons } from '@expo/vector-icons';
import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { getGameAccent } from '@/src/theme';
import { ThemeTokens } from '@/src/theme/types';
import { AvatarSprite } from '@/src/ui/atoms';

type CluesHeroPanelProps = {
  theme: ThemeTokens;
  eyebrow: string;
  title: string;
  hint: string;
  progressLabel: string;
  progressWidth: `${number}%`;
  progressSteps: Array<{
    id: string;
    label: string;
    avatarId: number;
    state: 'submitted' | 'typing' | 'waiting';
    isCurrent: boolean;
    size: 'focus' | 'side';
  }>;
  children?: ReactNode;
};

export function CluesHeroPanel({
  theme,
  title,
  hint,
  progressLabel,
  progressSteps,
  children,
}: CluesHeroPanelProps) {
  const accent = getGameAccent('impostor-neon');
  const currentStep =
    progressSteps.find((step) => step.isCurrent) ??
    progressSteps.find((step) => step.size === 'focus') ??
    progressSteps[0];

  return (
    <View style={styles.container}>
      <View style={styles.heroCenter}>
        {currentStep ? (
          <View style={[styles.avatarHalo, { backgroundColor: accent.tint }]}>
            <AvatarSprite avatarId={currentStep.avatarId} size={80} />
          </View>
        ) : null}

        <View style={styles.titleRow}>
          <Text
            numberOfLines={1}
            style={[
              styles.heroTitle,
              {
                color: theme.semantic.text.primary,
                fontFamily: theme.semantic.typography.titleFamily,
                fontWeight: theme.semantic.typography.titleWeight,
              },
            ]}>
            {title}
          </Text>
          {progressLabel ? (
            <View style={[styles.timerPill, { backgroundColor: accent.tint }]}>
              <Ionicons name="timer-outline" size={14} color={accent.plinth} />
              <Text
                style={[
                  styles.timerText,
                  {
                    color: accent.plinth,
                    fontFamily: theme.semantic.typography.numberFamily,
                    fontWeight: theme.semantic.typography.numberWeight,
                  },
                ]}>
                {progressLabel}
              </Text>
            </View>
          ) : null}
        </View>

        {hint ? (
          <Text
            style={[
              styles.heroHint,
              {
                color: theme.semantic.text.secondary,
                fontFamily: theme.semantic.typography.bodyFamily,
                fontWeight: theme.semantic.typography.bodyWeight,
              },
            ]}>
            {hint}
          </Text>
        ) : null}
      </View>

      {children ? <View style={styles.composerArea}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    gap: 24,
    paddingTop: 28,
    paddingBottom: 16,
  },
  heroCenter: {
    alignItems: 'center',
    gap: 10,
  },
  avatarHalo: {
    width: 98,
    height: 98,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    maxWidth: '100%',
  },
  heroTitle: {
    fontSize: 27,
    lineHeight: 33,
    flexShrink: 1,
  },
  timerPill: {
    flexDirection: 'row',
    minHeight: 28,
    paddingHorizontal: 10,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  timerText: {
    fontSize: 13,
    lineHeight: 16,
  },
  heroHint: {
    fontSize: 14,
    lineHeight: 19,
    textAlign: 'center',
  },
  composerArea: {
    width: '100%',
  },
});
