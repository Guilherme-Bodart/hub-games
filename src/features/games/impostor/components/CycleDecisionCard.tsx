import { Text, View } from 'react-native';

import { impostorPhaseStyles as styles } from '@/src/features/games/impostor/styles/impostorPhaseStyles';
import { ImpostorRound } from '@/src/features/games/impostor/types';
import { ELEVATION_STYLES, getGameAccent } from '@/src/theme';
import { ThemeTokens } from '@/src/theme/types';
import { AvatarSprite, Button } from '@/src/ui/atoms';

type CycleDecisionCardProps = {
  round: ImpostorRound;
  localPlayerIds: Set<string>;
  isPt: boolean;
  theme: ThemeTokens;
  onVote: (playerId: string, vote: 'vote-suspect' | 'continue-clues') => void;
};

export function CycleDecisionCard({
  round,
  localPlayerIds,
  isPt,
  theme,
  onVote,
}: CycleDecisionCardProps) {
  const accent = getGameAccent('impostor-neon');
  const totalVoted = Object.keys(round.decisionVotes).length;
  const localPlayers = round.players.filter((player) => localPlayerIds.has(player.id));
  const activeVoter = localPlayers.find((player) => !round.decisionVotes[player.id]) ?? null;

  return (
    <View style={styles.decisionStage}>
      <View
        style={[
          styles.decisionRow,
          ELEVATION_STYLES.card,
          {
            backgroundColor: theme.semantic.bg.surface,
            borderColor: theme.semantic.border.hairline,
          },
        ]}>
        <View style={styles.decisionHeader}>
          <View style={styles.decisionPlayerHeader}>
            {activeVoter ? <AvatarSprite avatarId={activeVoter.avatarId} size={30} /> : null}
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text
                numberOfLines={1}
                style={[
                  styles.decisionTitle,
                  {
                    color: theme.semantic.text.primary,
                    fontFamily: theme.semantic.typography.titleFamily,
                    fontWeight: theme.semantic.typography.titleWeight,
                  },
                ]}>
                {activeVoter
                  ? isPt
                    ? `Ciclo completo! Vez de ${activeVoter.name}`
                    : `Cycle done! ${activeVoter.name}'s vote`
                  : isPt
                    ? 'Aguardando os outros votos...'
                    : 'Waiting for other votes...'}
              </Text>
              <Text
                style={[
                  styles.decisionMeta,
                  {
                    color: theme.semantic.text.secondary,
                    fontFamily: theme.semantic.typography.bodyFamily,
                    fontWeight: theme.semantic.typography.bodyWeight,
                  },
                ]}>
                {isPt
                  ? `O que preferem? · ${totalVoted}/${round.players.length} votaram`
                  : `What next? · ${totalVoted}/${round.players.length} voted`}
              </Text>
            </View>
          </View>
        </View>

        {activeVoter ? (
          <View style={styles.decisionButtons}>
            <Button
              label={isPt ? 'Mais uma dica' : 'More clues'}
              variant="secondary"
              size="md"
              onPress={() => onVote(activeVoter.id, 'continue-clues')}
              style={styles.decisionActionButton}
            />
            <Button
              label={isPt ? 'Votar agora' : 'Vote now'}
              color={accent.primary}
              size="md"
              onPress={() => onVote(activeVoter.id, 'vote-suspect')}
              style={styles.decisionActionButton}
            />
          </View>
        ) : null}
      </View>
    </View>
  );
}
