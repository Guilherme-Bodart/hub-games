import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import { DrawPassGallery } from '@/src/features/games/draw-pass/components/DrawPassGallery';
import { DrawPassHandoff } from '@/src/features/games/draw-pass/components/DrawPassHandoff';
import { DrawPassPromptComposer } from '@/src/features/games/draw-pass/components/DrawPassPromptComposer';
import { DrawPassTurnCard } from '@/src/features/games/draw-pass/components/DrawPassTurnCard';
import { DrawPassWaiting } from '@/src/features/games/draw-pass/components/DrawPassWaiting';
import { useDrawPassGame } from '@/src/features/games/draw-pass/hooks/useDrawPassGame';
import { useDrawPassRemote } from '@/src/features/games/draw-pass/hooks/useDrawPassRemote';
import { GameRuntimeScreenProps } from '@/src/features/games/types';
import { useI18n } from '@/src/i18n';
import { getGameAccent, useTheme } from '@/src/theme';
import { Button, GameScreenShell, GameTopBar, Modal } from '@/src/ui/atoms';

export function DrawPassScreen({ lobby, onExitLobby }: GameRuntimeScreenProps) {
  const { theme } = useTheme();
  const { locale } = useI18n();
  const isPt = locale === 'pt';
  const accent = getGameAccent('draw-pass');
  const isRemote = lobby.mode === 'remote';
  const [rulesVisible, setRulesVisible] = useState(false);

  const localGame = useDrawPassGame(lobby, locale);
  const remoteGame = useDrawPassRemote(lobby, locale);

  if (isRemote) {
    const state = remoteGame.remoteState;
    const isGallery = state?.phase === 'gallery';
    const isPromptPhase = state?.phase === 'prompt';
    const stepLabel = state ? `${Math.min(state.step + 1, state.totalSteps)}/${state.totalSteps}` : '';
    const activeName = remoteGame.localPlayer?.name ?? '';

    return (
      <GameScreenShell accentColor={accent.primary}>
        <GameTopBar
          title={isPt ? 'Desenha e Passa' : 'Draw & Pass'}
          subtitle={
            isGallery
              ? isPt
                ? 'Galeria da mesa'
                : 'Table gallery'
              : isPromptPhase
                ? activeName
                  ? isPt
                    ? `Vez de ${activeName}`
                    : `${activeName}'s turn`
                  : isPt
                    ? 'Crie sua frase'
                    : 'Create your prompt'
                : remoteGame.isDrawingTurn
                  ? isPt
                    ? `Desenhar · ${activeName}`
                    : `Draw · ${activeName}`
                  : isPt
                    ? `Adivinhar · ${activeName}`
                    : `Guess · ${activeName}`
          }
          statusTone="info"
          statusLabel={!isGallery ? stepLabel : undefined}
          onPressLeft={() => void remoteGame.handleExit(onExitLobby)}
          onPressRight={() => setRulesVisible(true)}
        />

        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 96 : 0}>
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            scrollEnabled={isGallery || isPromptPhase || remoteGame.hasSubmitted || !remoteGame.isDrawingTurn}>
            {!state ? (
              <View style={styles.loadingWrap}>
                <Text style={{ color: theme.semantic.text.secondary }}>
                  {remoteGame.error || (isPt ? 'Preparando sala...' : 'Preparing room...')}
                </Text>
              </View>
            ) : isGallery ? (
              <DrawPassGallery
                chain={[]}
                chains={remoteGame.galleryChains}
                selectedChainIndex={remoteGame.selectedChainIndex}
                onSelectChainIndex={remoteGame.setSelectedChainIndex}
                isPt={isPt}
              />
            ) : remoteGame.hasSubmitted ? (
              <DrawPassWaiting
                players={state.players}
                submittedIds={state.submittedByPlayerIds}
                isPt={isPt}
              />
            ) : isPromptPhase ? (
              <DrawPassPromptComposer
                isPt={isPt}
                locale={locale}
                category={remoteGame.category}
                value={remoteGame.promptDraft}
                onChangeText={remoteGame.setPromptDraft}
                onSelectCategory={remoteGame.setCategory}
                onReroll={remoteGame.handleRerollPrompt}
                onSubmit={remoteGame.handleSubmitPrompt}
              />
            ) : remoteGame.localPlayer ? (
              <DrawPassTurnCard
                locale={locale}
                isPt={isPt}
                turnIndex={state.step}
                category={remoteGame.category}
                activePlayer={remoteGame.localPlayer}
                isDrawingTurn={remoteGame.isDrawingTurn}
                promptToDraw={
                  remoteGame.previousEntry?.type === 'prompt' ? remoteGame.previousEntry.text : ''
                }
                currentStrokes={remoteGame.strokes}
                currentGuess={remoteGame.guessDraft}
                previousEntry={remoteGame.previousEntry}
                showCategoryControls={false}
                onAddStroke={remoteGame.addStroke}
                onUndoStroke={remoteGame.undoStroke}
                onClearCanvas={remoteGame.clearStrokes}
                onChangeGuess={remoteGame.setGuessDraft}
                onSubmitStep={remoteGame.handleSubmitStep}
              />
            ) : null}
          </ScrollView>

          {state ? (
            <View style={styles.footerRow}>
              {isGallery ? (
                <>
                  <Button
                    label={isPt ? 'Voltar ao lobby' : 'Lobby'}
                    variant="secondary"
                    size="lg"
                    style={styles.flex}
                    onPress={() => void remoteGame.handleExit(onExitLobby)}
                  />
                  <Button
                    label={isPt ? 'Nova rodada' : 'New round'}
                    color={accent.primary}
                    disabled={!remoteGame.isHost}
                    size="lg"
                    style={styles.flex}
                    onPress={remoteGame.handleNewRound}
                  />
                </>
              ) : remoteGame.hasSubmitted ? null : isPromptPhase ? (
                <Button
                  label={isPt ? 'Enviar frase' : 'Send prompt'}
                  color={accent.primary}
                  disabled={!remoteGame.promptDraft.trim()}
                  size="lg"
                  style={styles.flex}
                  onPress={remoteGame.handleSubmitPrompt}
                />
              ) : (
                <>
                  {remoteGame.isDrawingTurn && remoteGame.strokes.length > 0 ? (
                    <Button
                      label={isPt ? 'Desfazer' : 'Undo'}
                      variant="secondary"
                      size="lg"
                      onPress={remoteGame.undoStroke}
                    />
                  ) : null}
                  <Button
                    label={
                      remoteGame.isDrawingTurn
                        ? isPt
                          ? 'Enviar desenho'
                          : 'Send drawing'
                        : isPt
                          ? 'Confirmar chute'
                          : 'Confirm guess'
                    }
                    color={accent.primary}
                    disabled={
                      remoteGame.isDrawingTurn
                        ? remoteGame.strokes.length === 0
                        : !remoteGame.guessDraft.trim()
                    }
                    size="lg"
                    style={styles.flex}
                    onPress={remoteGame.handleSubmitStep}
                  />
                </>
              )}
            </View>
          ) : null}
        </KeyboardAvoidingView>

        <DrawPassRulesModal visible={rulesVisible} isPt={isPt} onClose={() => setRulesVisible(false)} />
      </GameScreenShell>
    );
  }

  // Local mode (shared phone): unified circular chains + "Passe o celular"
  const { activePlayer, isDrawingTurn, isFinished, isHandoffPending, isPromptPhase } = localGame;

  return (
    <GameScreenShell accentColor={accent.primary}>
      <GameTopBar
        title={isPt ? 'Desenha e Passa' : 'Draw & Pass'}
        subtitle={
          isFinished
            ? isPt
              ? 'Galeria da mesa'
              : 'Table gallery'
            : isPromptPhase
              ? isPt
                ? `Crie sua frase · ${activePlayer?.name ?? ''}`
                : `Create your prompt · ${activePlayer?.name ?? ''}`
              : `${localGame.step + 1}/${localGame.totalSteps}`
        }
        statusTone="info"
        statusLabel={!isFinished ? `${localGame.step + 1}/${localGame.totalSteps}` : undefined}
        onPressLeft={onExitLobby}
        onPressRight={() => setRulesVisible(true)}
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 96 : 0}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          scrollEnabled={isFinished || isHandoffPending || isPromptPhase || !isDrawingTurn}>
          {!isFinished && isHandoffPending && activePlayer ? (
            <DrawPassHandoff
              player={activePlayer}
              turnNumber={localGame.step + 1}
              totalTurns={localGame.totalSteps}
              isDrawingTurn={isDrawingTurn}
              isPromptPhase={isPromptPhase}
              isPt={isPt}
            />
          ) : null}

          {!isFinished && !isHandoffPending && isPromptPhase && activePlayer ? (
            <DrawPassPromptComposer
              isPt={isPt}
              locale={locale}
              category={localGame.category}
              value={localGame.promptDraft}
              onChangeText={localGame.setPromptDraft}
              onSelectCategory={localGame.handleSelectCategory}
              onReroll={localGame.handleRerollPrompt}
              onSubmit={localGame.handleSubmitStep}
            />
          ) : null}

          {!isFinished && !isHandoffPending && !isPromptPhase && activePlayer ? (
            <DrawPassTurnCard
              locale={locale}
              isPt={isPt}
              turnIndex={localGame.step}
              category={localGame.category}
              activePlayer={activePlayer}
              isDrawingTurn={isDrawingTurn}
              promptToDraw={localGame.promptToDraw}
              currentStrokes={localGame.currentStrokes}
              currentGuess={localGame.currentGuess}
              previousEntry={localGame.previousEntry}
              showCategoryControls={false}
              onAddStroke={localGame.handleAddStroke}
              onUndoStroke={localGame.handleUndoStroke}
              onClearCanvas={localGame.handleClearCanvas}
              onChangeGuess={localGame.setCurrentGuess}
              onSubmitStep={localGame.handleSubmitStep}
            />
          ) : null}

          {isFinished ? (
            <DrawPassGallery
              chain={[]}
              chains={localGame.galleryChains}
              selectedChainIndex={localGame.selectedChainIndex}
              onSelectChainIndex={localGame.setSelectedChainIndex}
              isPt={isPt}
            />
          ) : null}
        </ScrollView>

        <View style={styles.footerRow}>
          {isFinished ? (
            <>
              <Button
                label={isPt ? 'Voltar ao lobby' : 'Lobby'}
                variant="secondary"
                size="lg"
                style={styles.flex}
                onPress={onExitLobby}
              />
              <Button
                label={isPt ? 'Nova rodada' : 'New round'}
                color={accent.primary}
                size="lg"
                style={styles.flex}
                onPress={localGame.handleNewGame}
              />
            </>
          ) : isHandoffPending ? (
            <Button
              label={isPt ? `Sou ${activePlayer?.name ?? ''}! Começar` : `I'm ${activePlayer?.name ?? ''}! Ready`}
              color={accent.primary}
              size="lg"
              style={styles.flex}
              onPress={localGame.handleAcceptHandoff}
            />
          ) : (
            <>
              {!isPromptPhase && isDrawingTurn && localGame.currentStrokes.length > 0 ? (
                <Button
                  label={isPt ? 'Desfazer' : 'Undo'}
                  variant="secondary"
                  size="lg"
                  onPress={localGame.handleUndoStroke}
                />
              ) : null}
              <Button
                label={
                  isPromptPhase
                    ? isPt
                      ? 'Enviar frase'
                      : 'Send prompt'
                    : isDrawingTurn
                      ? isPt
                        ? 'Pronto! Passar'
                        : 'Done! Pass'
                      : isPt
                        ? 'Confirmar chute'
                        : 'Confirm guess'
                }
                color={accent.primary}
                disabled={!localGame.canSubmit}
                size="lg"
                style={styles.flex}
                onPress={localGame.handleSubmitStep}
              />
            </>
          )}
        </View>
      </KeyboardAvoidingView>

      <DrawPassRulesModal visible={rulesVisible} isPt={isPt} onClose={() => setRulesVisible(false)} />
    </GameScreenShell>
  );
}

function DrawPassRulesModal({
  visible,
  isPt,
  onClose,
}: {
  visible: boolean;
  isPt: boolean;
  onClose: () => void;
}) {
  const { theme } = useTheme();
  return (
    <Modal visible={visible} title={isPt ? 'Regras · Desenha e Passa' : 'Rules · Draw & Pass'} onClose={onClose}>
      <Text style={[styles.rulesText, { color: theme.semantic.text.secondary }]}>
        {isPt
          ? '1. Todo mundo cria ou sorteia uma frase inicial na rodada 1.'
          : '1. Everyone writes or picks a starter prompt in round 1.'}
      </Text>
      <Text style={[styles.rulesText, { color: theme.semantic.text.secondary }]}>
        {isPt
          ? '2. As histórias giram em círculo: desenhe o que recebeu e adivinhe o desenho anterior.'
          : '2. Stories rotate around the table: draw the prompt and guess the previous drawing.'}
      </Text>
      <Text style={[styles.rulesText, { color: theme.semantic.text.secondary }]}>
        {isPt
          ? '3. No final, todos veem a galeria completa de cada história!'
          : '3. At the end, everyone sees the full gallery of every story!'}
      </Text>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingTop: 6,
    paddingBottom: 16,
    paddingHorizontal: 2,
  },
  footerRow: {
    flexDirection: 'row',
    gap: 10,
    paddingTop: 10,
    paddingBottom: 4,
  },
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
  },
  rulesText: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
});
