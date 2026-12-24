import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';
import Animated, { Easing, FadeInDown } from 'react-native-reanimated';

import { styles } from '@/src/features/games/sintonia/styles/sintoniaStyles';
import { SintoniaRoundResult } from '@/src/features/games/sintonia/types';
import { useTheme } from '@/src/theme';

type SintoniaResultSummaryBannerProps = {
  roundResult: SintoniaRoundResult;
  title: string;
  subtitle: string;
  correctCount: number;
  totalCount: number;
  streak?: number;
  streakLabel?: string;
};

export function SintoniaResultSummaryBanner({
  roundResult,
  title,
  subtitle,
  correctCount,
  totalCount,
  streak = 0,
  streakLabel,
}: SintoniaResultSummaryBannerProps) {
  const { theme } = useTheme();
  const isSuccess = roundResult === 'success';
  const statusColor = isSuccess ? theme.semantic.status.success : theme.semantic.status.error;
  const titleColor = isSuccess
    ? theme.semantic.badge.successText
    : theme.semantic.badge.errorText;

  return (
    <Animated.View
      entering={FadeInDown.duration(240).easing(Easing.out(Easing.cubic))}
      style={styles.resultBanner}>
      <View style={styles.resultTitleRow}>
        <Ionicons
          name={isSuccess ? 'trophy' : 'heart-dislike'}
          size={20}
          color={statusColor}
        />
        <Text
          numberOfLines={2}
          style={[
            styles.resultTitle,
            {
              color: titleColor,
              fontFamily: theme.semantic.typography.titleFamily,
              fontWeight: theme.semantic.typography.titleWeight,
            },
          ]}>
          {`${title} · ${correctCount}/${totalCount}`}
        </Text>
      </View>

      <Text
        numberOfLines={2}
        style={[
          styles.resultSubtitle,
          {
            color: theme.semantic.text.secondary,
            fontFamily: theme.semantic.typography.numberFamily,
          },
        ]}>
        {subtitle}
      </Text>

      {isSuccess && streak > 0 && streakLabel ? (
        <View style={styles.resultMetaRow}>
          <Ionicons name="flame" size={14} color={theme.semantic.badge.warningText} />
          <Text
            style={[
              styles.resultStreakText,
              {
                color: theme.semantic.badge.warningText,
                fontFamily: theme.semantic.typography.bodyFamily,
              },
            ]}>
            {streakLabel}
          </Text>
        </View>
      ) : null}
    </Animated.View>
  );
}
