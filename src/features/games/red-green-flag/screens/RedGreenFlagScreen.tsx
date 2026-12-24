import { Ionicons } from '@expo/vector-icons';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { CandidatePitchCard } from '@/src/features/games/red-green-flag/components/CandidatePitchCard';
import { FlagHandPicker } from '@/src/features/games/red-green-flag/components/FlagHandPicker';
import { FlagResultCard } from '@/src/features/games/red-green-flag/components/FlagResultCard';
import { FlagRoundHeader } from '@/src/features/games/red-green-flag/components/FlagRoundHeader';
import { useRedGreenFlagGame } from '@/src/features/games/red-green-flag/hooks/useRedGreenFlagGame';
import { GameRuntimeScreenProps } from '@/src/features/games/types';
import { useI18n } from '@/src/i18n';
import { getGameAccent, useTheme } from '@/src/theme';
import { Button, Card, GameScreenShell, GameTopBar, Modal } from '@/src/ui/atoms';

export function RedGreenFlagScreen({ lobby, onExitLobby }: GameRuntimeScreenProps) {
  const { theme } = useTheme();
  const { locale } = useI18n();
  const accent = getGameAccent('red-green-flag');
  const roseColor = accent.secondary ?? '#F43F5E';
  const game = useRedGreenFlagGame(lobby, locale);
  const { isPt, phase, singlePlayer, currentCupid } = game;

  if (game.players.length < 2 || !singlePlayer) {
    return (
      <GameScreenShell accentColor={accent.primary}>
        <GameTopBar title="Red / Green Flag" onPressLeft={onExitLobby} />
        <Card
          title={isPt ? 'Jogadores insuficientes' : 'Not enough players'}
          subtitle={
            isPt
              ? 'Adicione pelo menos 2 jogadores no lobby para jogar.'
              : 'Add at least 2 players in the lobby to play.'
          }>
          <Button label={isPt ? 'Voltar ao lobby' : 'Back to lobby'} onPress={onExitLobby} />
        </Card>
      </GameScreenShell>
    );
  }

  return (
    <GameScreenShell accentColor={accent.primary}>
      <GameTopBar
        title="Red / Green Flag"
        subtitle={
          phase === 'building'
            ? isPt
              ? `Cupido ${game.activeCupidTurn + 1}/${game.cupids.length}`
              : `Cupid ${game.activeCupidTurn + 1}/${game.cupids.length}`
            : phase === 'pitching'
              ? isPt
                ? 'Escolha o Match'
                : 'Pick your Match'
              : 'Match!'
        }
        statusTone={phase === 'pitching' ? 'error' : 'success'}
        onPressLeft={() => void game.handleExit(onExitLobby)}
        onPressRight={() => game.setRulesVisible(true)}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {phase !== 'result' ? (
          <FlagRoundHeader
            locale={locale}
            isPt={isPt}
            singlePlayer={singlePlayer}
            category={game.category}
            showControls={phase === 'building' && !game.isCupidHandoff}
            onSelectCategory={game.handleSelectCategory}
            onRerollHand={game.handleRerollHand}
          />
        ) : null}

        {phase === 'building' && game.isWaitingForOthers ? (
          <View style={styles.waitingWrap}>
            <View style={[styles.waitingHalo, { backgroundColor: accent.tint }]}>
              <Ionicons
                name={game.isLocalSingle ? 'heart-outline' : 'checkmark-circle-outline'}
                size={42}
                color={accent.primary}
              />
            </View>
            <Text
              style={[
                styles.waitingTitle,
                {
                  color: theme.semantic.text.primary,
                  fontFamily: theme.semantic.typography.titleFamily,
                  fontWeight: theme.semantic.typography.titleWeight,
                },
              ]}>
              {game.isLocalSingle
                ? isPt
                  ? 'Cupidos montando...'
                  : 'Cupids are building...'
                : isPt
                  ? 'Enviado!'
                  : 'Sent!'}
            </Text>
            <Text style={[styles.waitingSubtitle, { color: theme.semantic.text.secondary }]}>
              {isPt
                ? `${game.submissions.length}/${game.cupids.length} pretendentes prontos`
                : `${game.submissions.length}/${game.cupids.length} candidates ready`}
            </Text>
          </View>
        ) : null}

        {phase === 'building' && !game.isWaitingForOthers && currentCupid ? (
          <FlagHandPicker
            cupid={currentCupid}
            singleName={singlePlayer.name}
            cupidTurnNumber={game.activeCupidTurn + 1}
            totalCupids={game.cupids.length}
            isHandoffPending={game.isCupidHandoff}
            greens={game.currentHand.greens}
            reds={game.currentHand.reds}
            selectedGreen={game.selectedGreen}
            selectedRed={game.selectedRed}
            isPt={isPt}
            onSelectGreen={game.handleSelectGreen}
            onSelectRed={game.handleSelectRed}
          />
        ) : null}

        {phase === 'pitching' ? (
          <CandidatePitchCard
            submissions={game.submissions}
            singleName={singlePlayer.name}
            winningCupidId={game.winningCupidId}
            isPt={isPt}
            onSelectWinner={game.handleSelectWinner}
          />
        ) : null}

        {phase === 'result' && game.winningSubmission ? (
          <FlagResultCard
            singlePlayer={singlePlayer}
            winningSubmission={game.winningSubmission}
            isPt={isPt}
          />
        ) : null}
      </ScrollView>

      <View style={styles.footerRow}>
        {phase === 'building' && game.isWaitingForOthers ? null : phase === 'building' &&
          game.isCupidHandoff ? (
          <Button
            label={
              isPt
                ? `Sou ${currentCupid?.name ?? ''}! Montar`
                : `I'm ${currentCupid?.name ?? ''}! Ready`
            }
            color={accent.primary}
            size="lg"
            style={styles.flex}
            onPress={game.handleAcceptCupidHandoff}
          />
        ) : phase === 'building' ? (
          <Button
            label={isPt ? 'Confirmar pretendente' : 'Confirm candidate'}
            color={accent.primary}
            disabled={!game.selectedGreen || !game.selectedRed}
            size="lg"
            style={styles.flex}
            onPress={game.handleConfirmCandidate}
          />
        ) : phase === 'pitching' ? (
          <Button
            label={
              game.isRemote && !game.isLocalSingle
                ? isPt
                  ? `Aguardando ${singlePlayer.name}...`
                  : `Waiting for ${singlePlayer.name}...`
                : isPt
                  ? 'Dar Match e Revelar'
                  : 'Match & Reveal'
            }
            color={roseColor}
            disabled={!game.winningCupidId || (game.isRemote && !game.isLocalSingle)}
            size="lg"
            style={styles.flex}
            onPress={game.handleConfirmMatch}
          />
        ) : (
          <>
            <Button
              label={isPt ? 'Voltar ao lobby' : 'Lobby'}
              variant="secondary"
              size="lg"
              style={styles.flex}
              onPress={() => void game.handleExit(onExitLobby)}
            />
            <Button
              label={isPt ? 'Próximo solteiro(a)' : 'Next single'}
              color={accent.primary}
              disabled={game.isRemote && !game.isHost}
              size="lg"
              style={styles.flex}
              onPress={game.handleStartNextRound}
            />
          </>
        )}
      </View>

      <Modal
        visible={game.rulesVisible}
        title={isPt ? 'Regras · Red Flag / Green Flag' : 'Rules · Red Flag / Green Flag'}
        onClose={() => game.setRulesVisible(false)}>
        <Text style={[styles.rulesText, { color: theme.semantic.text.secondary }]}>
          {isPt
            ? '1. A cada rodada, 1 jogador é o Solteiro(a) e os outros são Cupidos.'
            : '1. Each round, 1 player is the Single and everyone else is a Cupid.'}
        </Text>
        <Text style={[styles.rulesText, { color: theme.semantic.text.secondary }]}>
          {isPt
            ? '2. Cada Cupido escolhe 1 Green Flag (qualidade) e 1 Red Flag (defeito bizarro).'
            : '2. Each Cupid picks 1 Green Flag and 1 Red Flag.'}
        </Text>
        <Text style={[styles.rulesText, { color: theme.semantic.text.secondary }]}>
          {isPt
            ? '3. Todos defendem seus pretendentes em voz alta e o Solteiro(a) escolhe o Match!'
            : '3. Everyone pitches out loud and the Single chooses the Match!'}
        </Text>
      </Modal>
    </GameScreenShell>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    gap: 16,
    paddingTop: 8,
    paddingBottom: 16,
    paddingHorizontal: 4,
  },
  footerRow: {
    flexDirection: 'row',
    gap: 10,
    paddingTop: 10,
    paddingBottom: 4,
  },
  waitingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    gap: 10,
  },
  waitingHalo: {
    width: 88,
    height: 88,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  waitingTitle: {
    fontSize: 24,
    lineHeight: 30,
    textAlign: 'center',
  },
  waitingSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  rulesText: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
});
