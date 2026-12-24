import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Text, View } from 'react-native';

import { secretPhaseStyles as styles } from '@/src/features/games/sintonia/styles/secretPhaseStyles';
import { getGameAccent } from '@/src/theme';
import { ThemeTokens } from '@/src/theme/types';
import { IconCircleButton } from '@/src/ui/atoms';

type SecretThemeScaleCardProps = {
  theme: ThemeTokens;
  scaleTitle: string;
  scaleStartLabel: string;
  scaleEndLabel: string;
  roundTheme: string;
  compact?: boolean;
  canReroll?: boolean;
  rerollLabel?: string;
  onRerollTheme?: () => void;
  streak?: number;
  streakLabel?: string;
};

export function SecretThemeScaleCard({
  theme,
  scaleTitle,
  scaleStartLabel,
  scaleEndLabel,
  roundTheme,
  compact = false,
  canReroll = false,
  rerollLabel = 'Trocar tema',
  onRerollTheme,
  streak = 0,
  streakLabel,
}: SecretThemeScaleCardProps) {
  const accent = getGameAccent('sintonia');
  const showReroll = Boolean(canReroll && onRerollTheme);
  const eyebrowColor = theme.semantic.badge.infoText;

  if (compact) {
    return (
      <View style={styles.compactOpen}>
        <View style={styles.eyebrowRowCentered}>
          <Text
            numberOfLines={1}
            style={[
              styles.scaleTitle,
              {
                color: eyebrowColor,
                fontFamily: theme.semantic.typography.titleFamily,
                fontWeight: theme.semantic.typography.titleWeight,
              },
            ]}>
            {scaleTitle}
          </Text>
          {streak > 0 && streakLabel ? (
            <View style={styles.streakInline}>
              <Ionicons name="flame" size={13} color={theme.semantic.badge.warningText} />
              <Text
                style={[
                  styles.streakText,
                  {
                    color: theme.semantic.badge.warningText,
                    fontFamily: theme.semantic.typography.numberFamily,
                  },
                ]}>
                {streak}
              </Text>
            </View>
          ) : null}
        </View>
        <Text
          numberOfLines={2}
          style={[
            styles.compactThemeText,
            {
              color: theme.semantic.text.primary,
              fontFamily: theme.semantic.typography.titleFamily,
              fontWeight: theme.semantic.typography.titleWeight,
            },
          ]}>
          {roundTheme}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.scaleOpen}>
      <View style={styles.scaleTopRow}>
        <View style={styles.scaleTitleBlock}>
          <View style={styles.headerMetaLeft}>
            <Text
              numberOfLines={1}
              style={[
                styles.scaleTitle,
                {
                  color: eyebrowColor,
                  fontFamily: theme.semantic.typography.titleFamily,
                  fontWeight: theme.semantic.typography.titleWeight,
                },
              ]}>
              {scaleTitle}
            </Text>
            {streak > 0 && streakLabel ? (
              <View style={styles.streakInline}>
                <Ionicons name="flame" size={13} color={theme.semantic.badge.warningText} />
                <Text
                  style={[
                    styles.streakText,
                    {
                      color: theme.semantic.badge.warningText,
                      fontFamily: theme.semantic.typography.numberFamily,
                    },
                  ]}>
                  {streakLabel}
                </Text>
              </View>
            ) : null}
          </View>

          <Text
            numberOfLines={2}
            style={[
              styles.scaleThemeText,
              !showReroll && styles.scaleThemeTextCentered,
              {
                color: theme.semantic.text.primary,
                fontFamily: theme.semantic.typography.titleFamily,
                fontWeight: theme.semantic.typography.titleWeight,
              },
            ]}>
            {roundTheme}
          </Text>
        </View>

        {showReroll && onRerollTheme ? (
          <IconCircleButton
            icon="shuffle"
            iconColor={accent.primary}
            onPress={onRerollTheme}
            accessibilityLabel={rerollLabel}
            size={44}
            iconSize={19}
          />
        ) : null}
      </View>

      <View style={styles.scaleAxisBlock}>
        <LinearGradient
          colors={['#38BDF8', '#818CF8', '#F472B6']}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={styles.scaleTrack}
        />

        <View style={styles.scaleLabelsRow}>
          <Text
            numberOfLines={2}
            style={[
              styles.scaleEdgeLabel,
              {
                color: theme.semantic.text.secondary,
                fontFamily: theme.semantic.typography.bodyFamily,
              },
            ]}>
            {scaleStartLabel}
          </Text>

          <Text
            numberOfLines={2}
            style={[
              styles.scaleEdgeLabel,
              styles.scaleEdgeLabelRight,
              {
                color: theme.semantic.text.secondary,
                fontFamily: theme.semantic.typography.bodyFamily,
              },
            ]}>
            {scaleEndLabel}
          </Text>
        </View>
      </View>
    </View>
  );
}
