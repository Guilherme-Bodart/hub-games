import { View } from 'react-native';

import { styles } from '@/src/features/games/impostor/styles/impostorStyles';
import { Button } from '@/src/ui/atoms';
import { triggerGameFeedback } from '@/src/ui/feedback';

type ImpostorStickyFooterProps = {
  phase: string;
  isPt: boolean;
  accentColor: string;
  activeVotingPlayerId: string | null;
  isConfirmVoteDisabled: boolean;
  onConfirmVoting: () => void;
  showResultActions: boolean;
  newRoundLabel: string;
  backLabel: string;
  disableNewRound: boolean;
  onNewRound: () => void;
  onBack: () => void;
};

export function ImpostorStickyFooter({
  phase,
  isPt,
  accentColor,
  activeVotingPlayerId,
  isConfirmVoteDisabled,
  onConfirmVoting,
  showResultActions,
  newRoundLabel,
  backLabel,
  disableNewRound,
  onNewRound,
  onBack,
}: ImpostorStickyFooterProps) {
  if (phase === 'voting') {
    return (
      <View style={styles.stickyFooter}>
        <Button
          label={
            activeVotingPlayerId
              ? isPt
                ? 'Confirmar voto'
                : 'Confirm vote'
              : isPt
                ? 'Aguardando votos locais'
                : 'Waiting for local votes'
          }
          color={accentColor}
          disabled={isConfirmVoteDisabled}
          onPress={onConfirmVoting}
          size="lg"
        />
      </View>
    );
  }

  if (phase === 'result' && showResultActions) {
    return (
      <View style={styles.stickyFooter}>
        <Button
          label={newRoundLabel}
          color={accentColor}
          onPress={() => {
            triggerGameFeedback('confirm');
            onNewRound();
          }}
          disabled={disableNewRound}
          size="lg"
        />
        <Button
          label={backLabel}
          variant="secondary"
          onPress={() => {
            triggerGameFeedback('warning');
            onBack();
          }}
          size="lg"
        />
      </View>
    );
  }

  return null;
}
