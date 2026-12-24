import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  SecretPhaseHeader,
  SecretThemeScaleCard,
  SintoniaBoardSection,
  SintoniaBottomDock,
  SintoniaResultSummaryBanner,
  SintoniaRulesModal,
  SintoniaSecretRevealCard,
} from '@/src/features/games/sintonia/components';
import { useSintoniaGameController } from '@/src/features/games/sintonia/hooks/useSintoniaGameController';
import { styles } from '@/src/features/games/sintonia/styles/sintoniaStyles';
import { GameRuntimeScreenProps } from '@/src/features/games/types';
import { useI18n } from '@/src/i18n';
import { getGameAccent, useTheme } from '@/src/theme';
import { Button, Card, GameScreenShell } from '@/src/ui/atoms';
import { triggerGameFeedback } from '@/src/ui/feedback';

export function SintoniaGameScreen({ lobby, onExitLobby, setShellPhase }: GameRuntimeScreenProps) {
  const { theme } = useTheme();
  const accent = getGameAccent('sintonia');
  const { locale, t } = useI18n();

  const game = useSintoniaGameController({ lobby, setShellPhase, locale, t });

  const handleExitLobby = () => {
    triggerGameFeedback('warning');
    onExitLobby();
  };

  if (game.isRemoteRealtime && !game.round) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.semantic.bg.app }]}>
        <View style={styles.emptyWrap}>
          <Card
            title={t('sintonia.title')}
            subtitle={game.realtimeError || t('sintonia.syncingSubtitle')}>
            <Button
              label={t('sintonia.backLobby')}
              variant="secondary"
              onPress={handleExitLobby}
              style={styles.emptyAction}
            />
          </Card>
        </View>
      </SafeAreaView>
    );
  }

  if (!game.isRemoteRealtime && (!game.round || game.roundError)) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.semantic.bg.app }]}>
        <View style={styles.emptyWrap}>
          <Card title={t('sintonia.title')} subtitle={t('sintonia.unavailableSubtitle')}>
            <Button
              label={t('sintonia.backLobby')}
              variant="secondary"
              onPress={handleExitLobby}
              style={styles.emptyAction}
            />
          </Card>
        </View>
      </SafeAreaView>
    );
  }

  if (!game.round) {
    return null;
  }

  const isSecretPhase = game.phase === 'secrets';
  const isFinishedPhase = game.phase === 'finished';
  const streakLabel =
    game.streak > 0 ? t('sintonia.streakCount', { count: game.streak }) : undefined;

  const headerStatusLabel = isSecretPhase
    ? `${game.secretReadyPlayersCount}/${game.secretTotalPlayersCount}`
    : game.phase === 'revealing'
      ? `${game.revealedCount}/${game.orderedPlayers.length}`
      : undefined;

  const correctCount = game.orderedPlayers.filter(
    (player) => game.revealedById[player.id] === 'correct'
  ).length;
  const idealOrder = [...game.orderedPlayers]
    .map((player) => player.secretNumber)
    .sort((a, b) => a - b)
    .join(' → ');
  const resultSubtitle =
    game.roundResult === 'success'
      ? t('sintonia.resultSuccessSubtitle')
      : t('sintonia.resultIdealOrder', { order: idealOrder });

  return (
    <>
      <GameScreenShell
        accentColor={accent.primary}
        showBackdrop
        footerInset={isSecretPhase ? 24 : 112}
        footer={
          !isSecretPhase ? (
            <SintoniaBottomDock
              helperText={game.dockHelperText}
              primaryAction={game.primaryAction}
              showBackAction={isFinishedPhase}
              backLabel={t('sintonia.lobbyShort')}
              onBack={handleExitLobby}
            />
          ) : undefined
        }>
        <SecretPhaseHeader
          title={t('sintonia.title')}
          roundLabel={game.phaseHeaderLabel}
          readyStatusLabel={headerStatusLabel}
          onPressInfo={() => game.setRulesVisible(true)}
          infoLabel={t('sintonia.rulesTitle')}
          onPressBack={handleExitLobby}
          backLabel={t('sintonia.backLobby')}
          statusTone={game.topBarStatusTone}
        />

        {game.realtimeError ? (
          <View
            style={[
              styles.errorStrip,
              {
                borderColor: theme.semantic.status.error,
                backgroundColor: theme.semantic.badge.errorBg,
              },
            ]}>
            <Text style={[styles.errorText, { color: theme.semantic.badge.errorText }]}>
              {game.realtimeError}
            </Text>
          </View>
        ) : null}

        <SecretThemeScaleCard
          theme={theme}
          compact={!isSecretPhase}
          scaleTitle={t('sintonia.themeEyebrow')}
          scaleStartLabel={game.round.themeScaleLow}
          scaleEndLabel={game.round.themeScaleHigh}
          roundTheme={game.round.theme}
          canReroll={isSecretPhase && game.canAdvancePhase}
          rerollLabel={t('sintonia.rerollTheme')}
          onRerollTheme={() => {
            void game.rerollTheme();
          }}
          streak={game.streak}
          streakLabel={streakLabel}
        />

        {isSecretPhase ? (
          <SintoniaSecretRevealCard
            theme={theme}
            player={game.currentSecretPlayer}
            isRevealed={game.isCurrentSecretRevealed}
            isLocalReady={game.isLocalDeviceReady}
            isWaitingOthers={game.isSecretWaitingOthers}
            hasMoreLocalPlayers={game.hasMoreLocalSecretPlayers}
            canAdvance={
              !game.isLocalDeviceReady &&
              (!game.currentSecretPlayer || game.isCurrentSecretViewed)
            }
            phaseSubtitle={t('sintonia.secretPhaseSubtitle')}
            holdHintLabel={t('sintonia.secretHoldToReveal')}
            chargingLabel={t('sintonia.secretCharging')}
            releaseHintLabel={t('sintonia.secretReleaseToHide')}
            waitingLabel={t('sintonia.secretWaitingOthers')}
            revealedLabel={t('sintonia.secretRevealedTag')}
            nextLabel={t('sintonia.secretNextPlayer')}
            readyLabel={t('sintonia.secretReadyAction')}
            lockedActionLabel={t('sintonia.secretHoldCardAction')}
            onPressIn={game.handleSecretPlayerPressIn}
            onPressOut={game.handleSecretPlayerPressOut}
            onAdvance={game.advanceSecretCard}
          />
        ) : (
          <>
            {!game.canEditOrder && !isFinishedPhase ? (
              <View
                style={[
                  styles.hostHintStrip,
                  { backgroundColor: theme.semantic.badge.warningBg },
                ]}>
                <Text
                  style={[
                    styles.hostHintText,
                    {
                      color: theme.semantic.badge.warningText,
                      fontFamily: theme.semantic.typography.bodyFamily,
                    },
                  ]}>
                  {t('sintonia.hostControlHint')}
                </Text>
              </View>
            ) : null}

            <SintoniaBoardSection
              orderedPlayers={game.orderedPlayers}
              revealedById={game.revealedById}
              theme={theme}
              scaleStartLabel={game.round.themeScaleLow}
              scaleEndLabel={game.round.themeScaleHigh}
              emptyCardsLabel={t('sintonia.emptyRoundWaiting')}
              hiddenNumberLabel={t('sintonia.hiddenNumber')}
              selectedForSwapLabel={t('sintonia.selectedForSwap')}
              isDragEnabled={game.phase === 'ordering' && game.canEditOrder}
              selectedPlayerId={game.selectedPlayerId}
              dragTargetIndex={game.dragTargetIndex}
              onOrderingCardMeasure={game.handleOrderingCardMeasure}
              onTapPlayer={game.onTapPlayer}
              onDragPreview={game.onDragPreview}
              onDropPlayer={game.onDropPlayer}
            />

            {isFinishedPhase ? (
              <SintoniaResultSummaryBanner
                roundResult={game.roundResult}
                title={game.phaseBadgeLabel}
                subtitle={resultSubtitle}
                correctCount={correctCount}
                totalCount={game.orderedPlayers.length}
                streak={game.streak}
                streakLabel={streakLabel}
              />
            ) : null}
          </>
        )}
      </GameScreenShell>

      <SintoniaRulesModal
        visible={game.rulesVisible}
        title={t('sintonia.rulesTitle')}
        objective={t('sintonia.rulesObjective')}
        stepOne={t('sintonia.rulesStepOne')}
        stepTwo={t('sintonia.rulesStepTwo')}
        stepThree={t('sintonia.rulesStepThree')}
        stepLabel={(step) => t('sintonia.stepLabel', { step })}
        onClose={() => game.setRulesVisible(false)}
        theme={theme}
      />
    </>
  );
}
