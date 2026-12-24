import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { ForbiddenTeam } from '@/src/features/games/forbidden-word/types/forbiddenWord.types';
import { useTheme } from '@/src/theme';

type ForbiddenTeamScoreboardProps = {
  teams: ForbiddenTeam[];
  activeTeamId?: string;
  showWinner?: boolean;
  isPt: boolean;
};

export function ForbiddenTeamScoreboard({
  teams,
  activeTeamId,
  showWinner = false,
  isPt,
}: ForbiddenTeamScoreboardProps) {
  const { theme } = useTheme();
  const sorted = [...teams].sort((a, b) => b.score - a.score);

  return (
    <View style={styles.root}>
      <Text style={[styles.title, { color: theme.semantic.text.muted }]}>
        {isPt ? 'PLACAR DOS TIMES' : 'TEAM SCOREBOARD'}
      </Text>
      {sorted.map((team, idx) => {
        const isCurrent = team.id === activeTeamId;
        const isLeader = showWinner && idx === 0;
        const isLast = idx === sorted.length - 1;
        return (
          <View
            key={team.id}
            style={[
              styles.row,
              { borderBottomColor: isLast ? 'transparent' : 'rgba(15, 23, 42, 0.08)' },
            ]}>
            <View style={styles.left}>
              <View style={[styles.dot, { backgroundColor: team.color }]} />
              <Text
                numberOfLines={1}
                style={[
                  styles.name,
                  {
                    color: isCurrent || isLeader ? team.color : theme.semantic.text.primary,
                    fontFamily: isCurrent || isLeader
                      ? theme.semantic.typography.titleFamily
                      : theme.semantic.typography.bodyFamily,
                    fontWeight: isCurrent || isLeader
                      ? theme.semantic.typography.titleWeight
                      : theme.semantic.typography.bodyWeight,
                  },
                ]}>
                {team.name}
              </Text>
              {isLeader ? <Ionicons name="trophy" size={16} color={team.color} /> : null}
            </View>
            <Text
              style={[
                styles.score,
                {
                  color: isCurrent || isLeader ? team.color : theme.semantic.text.secondary,
                  fontFamily: theme.semantic.typography.numberFamily,
                  fontWeight: theme.semantic.typography.numberWeight,
                },
              ]}>
              {`${team.score} ${team.score === 1 ? 'pt' : 'pts'}`}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { width: '100%', gap: 2 },
  title: { fontSize: 10, lineHeight: 14, letterSpacing: 0.9, marginBottom: 4 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  left: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, minWidth: 0 },
  dot: { width: 10, height: 10, borderRadius: 999 },
  name: { fontSize: 15, lineHeight: 20, flexShrink: 1 },
  score: { fontSize: 15, lineHeight: 19 },
});
