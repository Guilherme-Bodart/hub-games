import { StyleSheet, Text, View } from 'react-native';

import { ForbiddenPlayer } from '@/src/features/games/forbidden-word/types/forbiddenWord.types';
import { getGameAccent, useTheme } from '@/src/theme';
import { AvatarSprite } from '@/src/ui/atoms';

type ForbiddenTurnSummaryProps = {
  speaker: ForbiddenPlayer;
  turnHits: number;
  turnBuzzes: number;
  isPt: boolean;
};

export function ForbiddenTurnSummary({
  speaker,
  turnHits,
  turnBuzzes,
  isPt,
}: ForbiddenTurnSummaryProps) {
  const { theme } = useTheme();
  const accent = getGameAccent('forbidden-word');

  return (
    <View style={styles.root}>
      <View style={[styles.avatarHalo, { backgroundColor: accent.tint }]}>
        <AvatarSprite avatarId={speaker.avatarId} size={82} />
      </View>
      <Text
        style={[
          styles.title,
          {
            color: theme.semantic.text.primary,
            fontFamily: theme.semantic.typography.titleFamily,
            fontWeight: theme.semantic.typography.titleWeight,
          },
        ]}>
        {isPt ? `Fim do turno de ${speaker.name}` : `End of ${speaker.name}'s turn`}
      </Text>

      <View
        style={[
          styles.statsStrip,
          {
            borderTopColor: 'rgba(15, 23, 42, 0.08)',
            borderBottomColor: 'rgba(15, 23, 42, 0.08)',
          },
        ]}>
        <View style={styles.statCell}>
          <Text
            style={[
              styles.statValue,
              {
                color: '#10B981',
                fontFamily: theme.semantic.typography.numberFamily,
                fontWeight: theme.semantic.typography.numberWeight,
              },
            ]}>
            {turnHits}
          </Text>
          <Text
            style={[
              styles.statLabel,
              {
                color: theme.semantic.text.secondary,
                fontFamily: theme.semantic.typography.bodyFamily,
              },
            ]}>
            {turnHits === 1 ? (isPt ? 'Acerto' : 'Hit') : isPt ? 'Acertos' : 'Hits'}
          </Text>
        </View>
        <View style={[styles.divider, { backgroundColor: 'rgba(15, 23, 42, 0.08)' }]} />
        <View style={styles.statCell}>
          <Text
            style={[
              styles.statValue,
              {
                color: '#EF4444',
                fontFamily: theme.semantic.typography.numberFamily,
                fontWeight: theme.semantic.typography.numberWeight,
              },
            ]}>
            {turnBuzzes}
          </Text>
          <Text
            style={[
              styles.statLabel,
              {
                color: theme.semantic.text.secondary,
                fontFamily: theme.semantic.typography.bodyFamily,
              },
            ]}>
            {turnBuzzes === 1 ? (isPt ? 'Buzina' : 'Buzz') : isPt ? 'Buzinas' : 'Buzzes'}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  avatarHalo: {
    width: 100,
    height: 100,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  title: {
    fontSize: 24,
    lineHeight: 30,
    textAlign: 'center',
  },
  statsStrip: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    paddingVertical: 16,
    marginTop: 6,
  },
  statCell: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  statValue: {
    fontSize: 34,
    lineHeight: 38,
  },
  statLabel: {
    fontSize: 13,
    lineHeight: 17,
  },
  divider: {
    width: 1,
    height: 40,
  },
});
