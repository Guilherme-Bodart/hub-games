import { DimensionValue, Text, View } from 'react-native';

import { ClueDrumRoller } from '@/src/features/games/impostor/components/ClueDrumRoller';
import { VotingPlayerCard } from '@/src/features/games/impostor/components/VotingPlayerCard';
import { votingPhaseStyles as styles } from '@/src/features/games/impostor/styles/votingPhaseStyles';
import { ImpostorRound } from '@/src/features/games/impostor/types';
import { ELEVATION_STYLES, getGameAccent } from '@/src/theme';
import { ThemeTokens } from '@/src/theme/types';
import { AvatarSprite, Button } from '@/src/ui/atoms';

type VotingPhaseProps = {
  round: ImpostorRound;
  copy: Record<string, string>;
  isPt: boolean;
  theme: ThemeTokens;
  activeVotingPlayerId: string | null;
  localVotingPlayers: ImpostorRound['players'];
  localVotesSubmittedCount: number;
  activeVotingSelection: string[];
  isVoteSelectionLocked: boolean;
  votingRevealDone: boolean;
  voteCellWidth: DimensionValue;
  allLocalVotingSubmitted: boolean;
  onToggleSuspect: (playerId: string) => void;
  onUnlockVote: () => void;
  onConfirmVote: () => void;
  isConfirmDisabled: boolean;
};

export function ImpostorVotingPhase({
  round,
  copy,
  isPt,
  theme,
  activeVotingPlayerId,
  localVotingPlayers,
  localVotesSubmittedCount,
  activeVotingSelection,
  isVoteSelectionLocked,
  votingRevealDone,
  voteCellWidth,
  allLocalVotingSubmitted,
  onToggleSuspect,
  onUnlockVote,
  onConfirmVote,
  isConfirmDisabled,
}: VotingPhaseProps) {
  const accent = getGameAccent('impostor-neon');
  const isBoardInteractive = Boolean(activeVotingPlayerId && votingRevealDone && !isVoteSelectionLocked);

  return (
    <View style={styles.voteStage}>
      {activeVotingPlayerId ? (
        <View
          style={[
            styles.activeVoterCard,
            ELEVATION_STYLES.card,
            {
              backgroundColor: theme.semantic.bg.surface,
              borderColor: theme.semantic.border.hairline,
            },
          ]}>
          <Text
            style={[
              styles.activeVoterLabel,
              {
                color: accent.primary,
                fontFamily: theme.semantic.typography.bodyFamily,
                fontWeight: theme.semantic.typography.bodyWeight,
              },
            ]}>
            {copy.turnOf}
          </Text>
          <Text
            style={[
              styles.activeVoterName,
              {
                color: theme.semantic.text.primary,
                fontFamily: theme.semantic.typography.titleFamily,
                fontWeight: theme.semantic.typography.titleWeight,
              },
            ]}>
            {round.players.find((player) => player.id === activeVotingPlayerId)?.name || '-'}
          </Text>
          <View style={styles.voteProgressDots}>
            {localVotingPlayers.map((player) => {
              const submitted = round.votingSubmittedPlayerIds.includes(player.id);
              const active = activeVotingPlayerId === player.id;
              return (
                <View
                  key={`vote-progress-${player.id}`}
                  style={[
                    styles.voteProgressDot,
                    {
                      borderColor: submitted
                        ? theme.semantic.status.success
                        : active
                          ? accent.primary
                          : theme.semantic.border.strong,
                      backgroundColor: submitted
                        ? theme.semantic.status.success
                        : active
                          ? accent.tint
                          : theme.semantic.bg.subtle,
                    },
                  ]}
                />
              );
            })}
          </View>
          <Text
            style={[
              styles.activeVoterMeta,
              {
                color: theme.semantic.text.secondary,
                fontFamily: theme.semantic.typography.bodyFamily,
                fontWeight: theme.semantic.typography.bodyWeight,
              },
            ]}>
            {`${localVotesSubmittedCount}/${localVotingPlayers.length} ${isPt ? 'votos locais' : 'local votes'}`}
          </Text>
        </View>
      ) : null}

      <View style={styles.voteBoardWrap}>
        <View style={styles.voteGrid}>
          {round.players.map((player) => (
            <VotingPlayerCard
              key={player.id}
              player={player}
              clues={round.clueHistoryByPlayer[player.id] ?? []}
              cellWidth={voteCellWidth}
              isSelf={player.id === activeVotingPlayerId}
              isSelected={activeVotingSelection.includes(player.id)}
              isInteractive={isBoardInteractive}
              isPt={isPt}
              theme={theme}
              onPress={() => onToggleSuspect(player.id)}
            />
          ))}
        </View>

        {isVoteSelectionLocked ? (
          <View
            style={[
              styles.votePrivacyOverlay,
              {
                backgroundColor: theme.semantic.bg.surface,
                borderColor: theme.semantic.border.hairline,
              },
            ]}>
            <Text
              style={[
                styles.votePrivacyText,
                {
                  color: theme.semantic.text.secondary,
                  fontFamily: theme.semantic.typography.bodyFamily,
                  fontWeight: theme.semantic.typography.bodyWeight,
                },
              ]}>
              {copy.votePrivacyHint}
            </Text>
            <Button
              label={copy.unlockVote}
              leftIcon="phone-portrait-outline"
              color={accent.primary}
              onPress={onUnlockVote}
              size="lg"
              style={{ alignSelf: 'stretch' }}
            />
          </View>
        ) : null}
      </View>

      {allLocalVotingSubmitted ? (
        <Text
          style={[
            styles.voteWaitingText,
            {
              color: theme.semantic.text.muted,
              fontFamily: theme.semantic.typography.bodyFamily,
              fontWeight: theme.semantic.typography.bodyWeight,
            },
          ]}>
          {isPt
            ? 'Votos locais enviados. Aguardando os outros aparelhos...'
            : 'Local votes sent. Waiting for the other devices...'}
        </Text>
      ) : null}

      <View
        style={[
          styles.historyDrumSection,
          { borderTopColor: 'rgba(15, 23, 42, 0.08)' },
        ]}>
        <Text
          style={[
            styles.historyDrumTitle,
            {
              color: theme.semantic.text.muted,
              fontFamily: theme.semantic.typography.bodyFamily,
              fontWeight: theme.semantic.typography.bodyWeight,
            },
          ]}>
          {isPt ? 'Mesa da rodada · Role para ver todas as pistas' : 'Round table · Scroll to inspect clues'}
        </Text>
        <View style={styles.historyDrumGrid}>
          {round.players.map((player) => (
            <View key={`drum-${player.id}`} style={styles.historyDrumCell}>
              <View style={styles.historyDrumProfile}>
                <AvatarSprite avatarId={player.avatarId} size={28} />
                <Text
                  numberOfLines={1}
                  style={[
                    styles.historyDrumName,
                    {
                      color: theme.semantic.text.primary,
                      fontFamily: theme.semantic.typography.titleFamily,
                      fontWeight: theme.semantic.typography.titleWeight,
                    },
                  ]}>
                  {player.name}
                </Text>
              </View>
              <View style={styles.historyDrumWheel}>
                <ClueDrumRoller
                  words={round.clueHistoryByPlayer[player.id] ?? []}
                  emptyLabel={isPt ? 'Sem pista' : 'No clue'}
                  theme={theme}
                  accentColor={accent.primary}
                />
              </View>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}
