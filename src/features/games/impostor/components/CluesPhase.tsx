import { Text, View } from 'react-native';

import { ClueDrumRoller } from '@/src/features/games/impostor/components/ClueDrumRoller';
import { CluesComposerDock } from '@/src/features/games/impostor/components/CluesComposerDock';
import { CluesHeroPanel } from '@/src/features/games/impostor/components/CluesHeroPanel';
import { CycleDecisionCard } from '@/src/features/games/impostor/components/CycleDecisionCard';
import { PlayerClueCard } from '@/src/features/games/impostor/components/PlayerClueCard';
import { useImpostorCluesPhaseViewModel } from '@/src/features/games/impostor/hooks/useImpostorCluesPhaseViewModel';
import { cluesPhaseStyles as styles } from '@/src/features/games/impostor/styles/cluesPhaseStyles';
import { ImpostorRound } from '@/src/features/games/impostor/types';
import { getGameAccent } from '@/src/theme';
import { ThemeTokens } from '@/src/theme/types';
import { AvatarSprite } from '@/src/ui/atoms';

type CluesPhaseProps = {
  round: ImpostorRound;
  isPt: boolean;
  theme: ThemeTokens;
  isClueCycleComplete: boolean;
  activeTurnName: string;
  activeTurnId: string | null;
  clueProgress: number;
  clueSubmittedCount: number;
  typingLabel: string;
  canSubmitClue: boolean;
  clueTurnLabel: string;
  clueInput: string;
  localPlayerIds: Set<string>;
  onChangeClueInput: (value: string) => void;
  onSubmitClue: () => void;
  onProceedDecision: () => void;
  onDecisionVote: (playerId: string, vote: 'vote-suspect' | 'continue-clues') => void;
  submitLabel: string;
  proceedLabel: string;
  isProceedDisabled: boolean;
};

export function ImpostorCluesPhase({
  round,
  isPt,
  theme,
  isClueCycleComplete,
  activeTurnName,
  activeTurnId,
  clueProgress,
  clueSubmittedCount,
  typingLabel,
  canSubmitClue,
  clueTurnLabel,
  clueInput,
  localPlayerIds,
  onChangeClueInput,
  onSubmitClue,
  onProceedDecision,
  onDecisionVote,
  submitLabel,
  proceedLabel,
  isProceedDisabled,
}: CluesPhaseProps) {
  const accent = getGameAccent('impostor-neon');
  const isDecisionMode = round.phase === 'roundDecision';
  const viewModel = useImpostorCluesPhaseViewModel({
    round,
    isPt,
    activeTurnId,
    activeTurnName,
    clueSubmittedCount,
    clueProgress,
    isClueCycleComplete: isClueCycleComplete || isDecisionMode,
    canSubmitClue: !isDecisionMode && canSubmitClue,
    typingLabel,
  });

  const inputPlaceholder =
    round.mode === 'questions'
      ? isPt
        ? 'Até 3 palavras'
        : 'Up to 3 words'
      : isPt
        ? 'Digite uma palavra'
        : 'Type one word';

  return (
    <View style={[styles.section, isDecisionMode ? styles.decisionSectionLayout : null]}>
      {isDecisionMode ? (
        <>
          <CycleDecisionCard
            round={round}
            localPlayerIds={localPlayerIds}
            isPt={isPt}
            theme={theme}
            onVote={onDecisionVote}
          />
          <View style={styles.decisionHistoryArea}>
            <Text
              style={[
                styles.rosterEyebrow,
                {
                  color: theme.semantic.text.muted,
                  fontFamily: theme.semantic.typography.bodyFamily,
                  fontWeight: theme.semantic.typography.bodyWeight,
                },
              ]}>
              {isPt
                ? 'Mesa da rodada · Role para ver o histórico'
                : 'Round table · Scroll for history'}
            </Text>
            <View style={styles.decisionDrumGrid}>
              {round.players.map((player) => (
                <View key={`decision-drum-${player.id}`} style={styles.decisionDrumCell}>
                  <View style={styles.decisionDrumProfile}>
                    <AvatarSprite avatarId={player.avatarId} size={30} />
                    <Text
                      numberOfLines={1}
                      style={[
                        styles.decisionDrumName,
                        {
                          color: theme.semantic.text.primary,
                          fontFamily: theme.semantic.typography.titleFamily,
                          fontWeight: theme.semantic.typography.titleWeight,
                        },
                      ]}>
                      {player.name}
                    </Text>
                  </View>
                  <View style={styles.decisionDrumWheel}>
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
        </>
      ) : (
        <>
          <CluesHeroPanel
            theme={theme}
            eyebrow={viewModel.headerEyebrow}
            title={viewModel.headerTitle}
            hint={viewModel.headerHint}
            progressLabel={clueTurnLabel}
            progressWidth={viewModel.progressWidth}
            progressSteps={viewModel.progressSteps}>
            <CluesComposerDock
              theme={theme}
              canSubmitClue={canSubmitClue}
              isClueCycleComplete={isClueCycleComplete}
              clueInput={clueInput}
              inputLabel={viewModel.inputLabel}
              inputPlaceholder={inputPlaceholder}
              helperText={viewModel.composerHelperText}
              submitLabel={submitLabel}
              proceedLabel={proceedLabel}
              isProceedDisabled={isProceedDisabled}
              onChangeClueInput={onChangeClueInput}
              onSubmitClue={onSubmitClue}
              onProceedDecision={onProceedDecision}
            />
          </CluesHeroPanel>

          <View style={[styles.rosterSection, { borderTopColor: 'rgba(15, 23, 42, 0.08)' }]}>
            <Text
              style={[
                styles.rosterEyebrow,
                {
                  color: theme.semantic.text.muted,
                  fontFamily: theme.semantic.typography.bodyFamily,
                  fontWeight: theme.semantic.typography.bodyWeight,
                },
              ]}>
              {viewModel.rosterEyebrow}
            </Text>

            <View style={styles.grid}>
              {viewModel.cards.map((card) => (
                <View key={`slot-${card.player.id}`} style={[styles.cardCell, { width: card.width }]}>
                  <PlayerClueCard
                    player={card.player}
                    clue={card.clue}
                    previousClues={card.previousClues}
                    playerLabel={undefined}
                    statusLabel={card.statusLabel}
                    emphasisLabel={card.emphasisLabel}
                    historyLabel={card.historyLabel}
                    tone={card.tone}
                    theme={theme}
                  />
                </View>
              ))}
            </View>
          </View>
        </>
      )}
    </View>
  );
}
