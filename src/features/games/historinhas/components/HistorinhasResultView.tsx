import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';

import { historinhasStyles as styles } from '@/src/features/games/historinhas/styles/historinhasStyles';
import { getGameAccent, useTheme } from '@/src/theme';

type HistorinhasResultViewProps = {
  title: string;
  solution: string;
  riddle: string;
  isPt: boolean;
};

export function HistorinhasResultView({
  title,
  solution,
  riddle,
  isPt,
}: HistorinhasResultViewProps) {
  const { theme } = useTheme();
  const accent = getGameAccent('historinhas');

  return (
    <View style={styles.resultStage}>
      <View style={[styles.iconHalo, { backgroundColor: accent.tint }]}>
        <Ionicons name="book-outline" size={40} color={accent.primary} />
      </View>

      <View style={[styles.badgePill, { backgroundColor: accent.tint }]}>
        <Text style={[styles.badgeText, { color: accent.plinth }]}>
          {isPt ? 'SOLUÇÃO' : 'SOLUTION'}
        </Text>
      </View>

      <Text
        style={[
          styles.resultTitle,
          {
            color: theme.semantic.text.primary,
            fontFamily: theme.semantic.typography.titleFamily,
            fontWeight: theme.semantic.typography.titleWeight,
          },
        ]}>
        {title}
      </Text>

      <Text
        style={[
          styles.resultSolution,
          {
            color: theme.semantic.text.primary,
            fontFamily: theme.semantic.typography.bodyFamily,
            fontWeight: theme.semantic.typography.bodyWeight,
          },
        ]}>
        {solution}
      </Text>

      <View style={[styles.riddleRecap, { borderTopColor: 'rgba(15, 23, 42, 0.08)' }]}>
        <Text style={[styles.recapLabel, { color: theme.semantic.text.muted }]}>
          {isPt ? 'ENIGMA' : 'RIDDLE'}
        </Text>
        <Text style={[styles.recapText, { color: theme.semantic.text.secondary }]}>{riddle}</Text>
      </View>
    </View>
  );
}
