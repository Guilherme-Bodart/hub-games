import { StyleSheet, Text, View } from 'react-native';

import { ForbiddenPlayer } from '@/src/features/games/forbidden-word/types/forbiddenWord.types';
import { getGameAccent, useTheme } from '@/src/theme';
import { AvatarSprite } from '@/src/ui/atoms';

type ForbiddenScoreboardProps = {
  players: ForbiddenPlayer[];
  activeSpeakerId?: string;
  scoresByPlayer: Record<string, number>;
  isPt: boolean;
};

export function ForbiddenScoreboard({
  players,
  activeSpeakerId,
  scoresByPlayer,
  isPt,
}: ForbiddenScoreboardProps) {
  const { theme } = useTheme();
  const accent = getGameAccent('forbidden-word');

  const sorted = [...players].sort(
    (a, b) => (scoresByPlayer[b.id] ?? 0) - (scoresByPlayer[a.id] ?? 0)
  );

  return (
    <View style={styles.root}>
      <Text
        style={[
          styles.title,
          {
            color: theme.semantic.text.muted,
            fontFamily: theme.semantic.typography.bodyFamily,
            fontWeight: theme.semantic.typography.bodyWeight,
          },
        ]}>
        {isPt ? 'PLACAR' : 'SCOREBOARD'}
      </Text>
      {sorted.map((player, index) => {
        const isCurrent = player.id === activeSpeakerId;
        const pts = scoresByPlayer[player.id] ?? 0;
        const isLast = index === sorted.length - 1;
        return (
          <View
            key={player.id}
            style={[
              styles.row,
              { borderBottomColor: isLast ? 'transparent' : 'rgba(15, 23, 42, 0.08)' },
            ]}>
            <View style={styles.playerInfo}>
              <AvatarSprite avatarId={player.avatarId} size={30} />
              <Text
                numberOfLines={1}
                style={[
                  styles.name,
                  {
                    color: isCurrent ? accent.plinth : theme.semantic.text.primary,
                    fontFamily: isCurrent
                      ? theme.semantic.typography.titleFamily
                      : theme.semantic.typography.bodyFamily,
                    fontWeight: isCurrent
                      ? theme.semantic.typography.titleWeight
                      : theme.semantic.typography.bodyWeight,
                  },
                ]}>
                {player.name}
              </Text>
            </View>
            <Text
              style={[
                styles.score,
                {
                  color: isCurrent ? accent.plinth : theme.semantic.text.secondary,
                  fontFamily: theme.semantic.typography.numberFamily,
                  fontWeight: theme.semantic.typography.numberWeight,
                },
              ]}>
              {`${pts} ${pts === 1 ? 'pt' : 'pts'}`}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
    gap: 2,
  },
  title: {
    fontSize: 10,
    lineHeight: 14,
    letterSpacing: 0.9,
    marginBottom: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  playerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 0,
  },
  name: {
    fontSize: 15,
    lineHeight: 20,
    flexShrink: 1,
  },
  score: {
    fontSize: 14,
    lineHeight: 18,
  },
});
