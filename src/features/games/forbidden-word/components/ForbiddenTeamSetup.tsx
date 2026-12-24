import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FORBIDDEN_CATEGORIES, ForbiddenCategoryId } from '@/src/features/games/forbidden-word/content';
import {
  ForbiddenPlayer,
  ForbiddenRoundCount,
  ForbiddenTeam,
  ForbiddenTurnDuration,
  ROUND_COUNT_OPTIONS,
  TEAM_COUNT_OPTIONS,
  TURN_DURATION_OPTIONS,
} from '@/src/features/games/forbidden-word/types/forbiddenWord.types';
import { Locale } from '@/src/i18n';
import { ELEVATION_STYLES, getGameAccent, useTheme } from '@/src/theme';
import { AvatarSprite } from '@/src/ui/atoms';

type ForbiddenTeamSetupProps = {
  locale: Locale;
  isPt: boolean;
  players: ForbiddenPlayer[];
  teams: ForbiddenTeam[];
  teamCount: number;
  totalRounds: ForbiddenRoundCount;
  turnDuration: ForbiddenTurnDuration;
  category: ForbiddenCategoryId;
  canEdit: boolean;
  onChangeTeamCount: (count: number) => void;
  onChangeRounds: (rounds: ForbiddenRoundCount) => void;
  onChangeDuration: (duration: ForbiddenTurnDuration) => void;
  onChangeCategory: (category: ForbiddenCategoryId) => void;
  onMovePlayer: (playerId: string, targetTeamId: string) => void;
};

export function ForbiddenTeamSetup({
  locale,
  isPt,
  players,
  teams,
  teamCount,
  totalRounds,
  turnDuration,
  category,
  canEdit,
  onChangeTeamCount,
  onChangeRounds,
  onChangeDuration,
  onChangeCategory,
  onMovePlayer,
}: ForbiddenTeamSetupProps) {
  const { theme } = useTheme();
  const accent = getGameAccent('forbidden-word');
  const maxAllowedTeams = Math.max(2, Math.min(6, players.length));

  const cyclePlayerTeam = (playerId: string) => {
    if (!canEdit || teams.length < 2) return;
    const currentIndex = teams.findIndex((team) => team.playerIds.includes(playerId));
    const nextTeam = teams[(currentIndex + 1) % teams.length];
    if (nextTeam) onMovePlayer(playerId, nextTeam.id);
  };

  return (
    <View style={styles.root}>
      <View style={styles.group}>
        <Text style={[styles.label, { color: theme.semantic.text.muted }]}>
          {isPt ? 'QUANTIDADE DE TIMES' : 'NUMBER OF TEAMS'}
        </Text>
        <View style={styles.row}>
          {TEAM_COUNT_OPTIONS.map((count) => {
            const disabled = !canEdit || count > maxAllowedTeams;
            const active = teamCount === count;
            return (
              <Pressable
                key={`tc-${count}`}
                disabled={disabled}
                onPress={() => onChangeTeamCount(count)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? accent.primary : theme.semantic.bg.surface,
                    borderColor: active ? accent.primary : theme.semantic.border.hairline,
                    opacity: disabled && !active ? 0.35 : 1,
                  },
                ]}>
                <Text style={[styles.chipText, { color: active ? '#FFFFFF' : theme.semantic.text.primary }]}>
                  {count}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.splitRow}>
        <View style={[styles.group, styles.flex]}>
          <Text style={[styles.label, { color: theme.semantic.text.muted }]}>
            {isPt ? 'RODADAS' : 'ROUNDS'}
          </Text>
          <View style={styles.row}>
            {ROUND_COUNT_OPTIONS.map((r) => {
              const active = totalRounds === r;
              return (
                <Pressable
                  key={`rnd-${r}`}
                  disabled={!canEdit}
                  onPress={() => onChangeRounds(r)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? accent.tint : theme.semantic.bg.surface,
                      borderColor: active ? accent.primary : theme.semantic.border.hairline,
                    },
                  ]}>
                  <Text style={[styles.chipText, { color: active ? accent.plinth : theme.semantic.text.primary }]}>
                    {r}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={[styles.group, styles.flex]}>
          <Text style={[styles.label, { color: theme.semantic.text.muted }]}>
            {isPt ? 'TEMPO' : 'TIMER'}
          </Text>
          <View style={styles.row}>
            {TURN_DURATION_OPTIONS.map((sec) => {
              const active = turnDuration === sec;
              return (
                <Pressable
                  key={`sec-${sec}`}
                  disabled={!canEdit}
                  onPress={() => onChangeDuration(sec)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? accent.tint : theme.semantic.bg.surface,
                      borderColor: active ? accent.primary : theme.semantic.border.hairline,
                    },
                  ]}>
                  <Text style={[styles.chipText, { color: active ? accent.plinth : theme.semantic.text.primary }]}>
                    {`${sec}s`}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>

      <View style={styles.group}>
        <Text style={[styles.label, { color: theme.semantic.text.muted }]}>
          {isPt ? 'CATEGORIA' : 'CATEGORY'}
        </Text>
        <View style={styles.wrapRow}>
          {FORBIDDEN_CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <Pressable
                key={cat.id}
                disabled={!canEdit}
                onPress={() => onChangeCategory(cat.id)}
                style={[
                  styles.catPill,
                  {
                    backgroundColor: active ? accent.primary : theme.semantic.bg.surface,
                    borderColor: active ? accent.primary : theme.semantic.border.hairline,
                  },
                ]}>
                <Text style={[styles.catText, { color: active ? '#FFFFFF' : theme.semantic.text.secondary }]}>
                  {cat.label[locale]}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.group}>
        <Text style={[styles.label, { color: theme.semantic.text.muted }]}>
          {canEdit
            ? isPt
              ? 'TIMES (toque no jogador para trocar)'
              : 'TEAMS (tap player to swap)'
            : isPt
              ? 'TIMES'
              : 'TEAMS'}
        </Text>
        <View style={styles.teamsList}>
          {teams.map((team) => {
            const members = team.playerIds
              .map((id) => players.find((p) => p.id === id))
              .filter((p): p is ForbiddenPlayer => Boolean(p));
            return (
              <View
                key={team.id}
                style={[
                  styles.teamCard,
                  ELEVATION_STYLES.card,
                  {
                    backgroundColor: theme.semantic.bg.surface,
                    borderColor: theme.semantic.border.hairline,
                  },
                ]}>
                <View style={styles.teamHeader}>
                  <View style={[styles.teamDot, { backgroundColor: team.color }]} />
                  <Text
                    style={[
                      styles.teamName,
                      {
                        color: theme.semantic.text.primary,
                        fontFamily: theme.semantic.typography.titleFamily,
                        fontWeight: theme.semantic.typography.titleWeight,
                      },
                    ]}>
                    {team.name}
                  </Text>
                  <Text style={[styles.teamCount, { color: theme.semantic.text.muted }]}>
                    {members.length}
                  </Text>
                </View>
                <View style={styles.membersWrap}>
                  {members.map((player) => (
                    <Pressable
                      key={player.id}
                      disabled={!canEdit}
                      onPress={() => cyclePlayerTeam(player.id)}
                      style={[
                        styles.memberChip,
                        {
                          backgroundColor: theme.semantic.bg.subtle,
                          borderColor: theme.semantic.border.hairline,
                        },
                      ]}>
                      <AvatarSprite avatarId={player.avatarId} size={20} />
                      <Text
                        numberOfLines={1}
                        style={[
                          styles.memberName,
                          {
                            color: theme.semantic.text.primary,
                            fontFamily: theme.semantic.typography.bodyFamily,
                          },
                        ]}>
                        {player.name}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 16 },
  flex: { flex: 1 },
  group: { gap: 8 },
  splitRow: { flexDirection: 'row', gap: 12 },
  row: { flexDirection: 'row', gap: 6 },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  label: { fontSize: 10, lineHeight: 14, letterSpacing: 0.8 },
  chip: {
    flex: 1,
    minHeight: 36,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  chipText: { fontSize: 13, lineHeight: 17, fontWeight: '700' },
  catPill: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  catText: { fontSize: 12, lineHeight: 15, fontWeight: '600' },
  teamsList: { gap: 10 },
  teamCard: {
    borderWidth: 1,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 8,
  },
  teamHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  teamDot: { width: 10, height: 10, borderRadius: 999 },
  teamName: { flex: 1, fontSize: 15, lineHeight: 20 },
  teamCount: { fontSize: 12, lineHeight: 16 },
  membersWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  memberChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderRadius: 999,
    paddingLeft: 4,
    paddingRight: 9,
    paddingVertical: 4,
  },
  memberName: { fontSize: 12, lineHeight: 16, maxWidth: 96 },
});
