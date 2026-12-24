import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

import { revealPhaseStyles as styles } from '@/src/features/games/impostor/styles/revealPhaseStyles';
import { ImpostorRound } from '@/src/features/games/impostor/types';
import { REVEAL_CARD_DEFAULT_HOLD_MS, RevealCard } from '@/src/features/games/shared/reveal-card';
import { ELEVATION_STYLES, getGameAccent } from '@/src/theme';
import { ThemeTokens } from '@/src/theme/types';
import { Button } from '@/src/ui/atoms';

type RevealPhaseProps = {
  round: ImpostorRound;
  copy: Record<string, string>;
  isPt: boolean;
  theme: ThemeTokens;
  heldRevealId: string | null;
  revealPlayerIndex: number;
  currentRevealPlayer: ImpostorRound['players'][number] | null;
  hasMoreRevealPlayers: boolean;
  localRevealPlayers: ImpostorRound['players'];
  canControl: boolean;
  isRemote: boolean;
  onInteractionChange?: (active: boolean) => void;
  onPressRevealIn: (playerId: string) => void;
  onPressRevealOut: (playerId: string) => void;
  onAdvanceRevealPlayer: () => void;
  onGoClues: () => void;
  onGoVotingDirect?: () => void;
};

export function ImpostorRevealPhase({
  round,
  copy,
  isPt,
  theme,
  heldRevealId,
  revealPlayerIndex,
  currentRevealPlayer,
  hasMoreRevealPlayers,
  localRevealPlayers,
  canControl,
  isRemote,
  onInteractionChange,
  onPressRevealIn,
  onPressRevealOut,
  onAdvanceRevealPlayer,
  onGoClues,
  onGoVotingDirect,
}: RevealPhaseProps) {
  const accent = getGameAccent('impostor-neon');
  const [hasRevealedCurrent, setHasRevealedCurrent] = useState(false);

  useEffect(() => {
    setHasRevealedCurrent(false);
  }, [currentRevealPlayer?.id]);

  useEffect(() => {
    if (currentRevealPlayer && heldRevealId === currentRevealPlayer.id) {
      setHasRevealedCurrent(true);
    }
  }, [currentRevealPlayer, heldRevealId]);

  const currentPlayerLabel = currentRevealPlayer
    ? `${copy.revealPlayerProgress} ${revealPlayerIndex + 1}/${Math.max(localRevealPlayers.length, 1)}`
    : copy.revealWaitingLabel;

  if (!currentRevealPlayer) {
    return (
      <View
        style={[
          styles.emptyState,
          ELEVATION_STYLES.card,
          {
            backgroundColor: theme.semantic.bg.surface,
            borderColor: theme.semantic.border.hairline,
          },
        ]}>
        <Text
          style={[
            styles.emptyStateText,
            {
              color: theme.semantic.text.secondary,
              fontFamily: theme.semantic.typography.bodyFamily,
              fontWeight: theme.semantic.typography.bodyWeight,
            },
          ]}>
          {copy.revealEmptyLabel}
        </Text>
      </View>
    );
  }

  const isImpostor = currentRevealPlayer.isImpostor;
  const actionLabel = hasMoreRevealPlayers ? copy.revealNextPlayer : copy.goClues;

  return (
    <View style={styles.singleCardStage}>
      <View style={styles.metaRow}>
        <View
          style={[
            styles.progressPill,
            {
              backgroundColor: accent.tint,
              borderColor: accent.primary,
            },
          ]}>
          <Text
            style={[
              styles.progressPillText,
              {
                color: accent.plinth,
                fontFamily: theme.semantic.typography.numberFamily,
                fontWeight: theme.semantic.typography.numberWeight,
              },
            ]}>
            {currentPlayerLabel}
          </Text>
        </View>
      </View>

      <View style={styles.headerBlock}>
        <Text
          numberOfLines={1}
          style={[
            styles.playerHint,
            {
              color: theme.semantic.text.secondary,
              fontFamily: theme.semantic.typography.bodyFamily,
              fontWeight: theme.semantic.typography.bodyWeight,
            },
          ]}>
          {copy.revealStageHint}
        </Text>
      </View>

      <RevealCard
        key={`reveal-card-${currentRevealPlayer.id}-${revealPlayerIndex}`}
        accessibilityLabel={`${isPt ? 'Carta secreta de' : 'Secret card for'} ${currentRevealPlayer.name}`}
        holdDurationMs={REVEAL_CARD_DEFAULT_HOLD_MS}
        content={{
          mode: isImpostor ? 'impostor' : 'secret',
          badgeLabel: isImpostor ? 'IMPOSTOR' : isPt ? 'CIVIL' : 'CIVILIAN',
          iconName: isImpostor ? 'skull-outline' : 'key-outline',
          revealedLabel: isImpostor ? copy.revealImpostorPromptLabel : copy.revealCivilPromptLabel,
          value: isImpostor ? round.impostorPrompt : round.civilPrompt,
        }}
        copy={{
          chargingLabel: isPt ? 'Revelando carta...' : 'Revealing card...',
          holdHintLabel: copy.holdRevealHint,
          passPillLabel: copy.revealPassLabel,
          releaseHintLabel: copy.releaseRevealHint,
          waitingLabel: copy.revealWaitingLabel,
        }}
        isLocalReady={false}
        isRevealed={heldRevealId === currentRevealPlayer.id}
        onInteractionChange={onInteractionChange}
        onPressIn={() => onPressRevealIn(currentRevealPlayer.id)}
        onPressOut={() => onPressRevealOut(currentRevealPlayer.id)}
        player={currentRevealPlayer}
        theme={theme}
      />

      <View style={styles.actionPanel}>
        <Button
          label={actionLabel}
          color={accent.primary}
          onPress={hasMoreRevealPlayers ? onAdvanceRevealPlayer : onGoClues}
          disabled={!hasRevealedCurrent || (!hasMoreRevealPlayers && isRemote && !canControl)}
          size="lg"
          style={styles.actionButton}
        />
        {!hasMoreRevealPlayers && onGoVotingDirect ? (
          <Button
            label={isPt ? 'Ir direto para votação (falando)' : 'Skip to voting (voice)'}
            variant="secondary"
            onPress={onGoVotingDirect}
            disabled={!hasRevealedCurrent || (isRemote && !canControl)}
            size="md"
            style={styles.actionButton}
          />
        ) : null}
        <Text
          style={[
            styles.actionPanelHint,
            {
              color: theme.semantic.text.muted,
              fontFamily: theme.semantic.typography.bodyFamily,
              fontWeight: theme.semantic.typography.bodyWeight,
            },
          ]}>
          {hasMoreRevealPlayers
            ? isPt
              ? 'Memorizou? Passe para o próximo jogador.'
              : 'After memorizing, pass the phone to the next player.'
            : isRemote && !canControl
              ? copy.hostOnly
              : isPt
                ? 'Quando terminar, sigam para as pistas.'
                : 'Once the last player is done, continue to clues.'}
        </Text>
      </View>
    </View>
  );
}
