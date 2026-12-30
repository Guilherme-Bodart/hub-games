import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';

import { DrawPassGallery } from '@/src/features/games/draw-pass/components/DrawPassGallery';
import { DrawPassHandoff } from '@/src/features/games/draw-pass/components/DrawPassHandoff';
import { DrawPassPromptComposer } from '@/src/features/games/draw-pass/components/DrawPassPromptComposer';
import { DrawPassRemoteView } from '@/src/features/games/draw-pass/components/DrawPassRemoteView';
import { DrawPassRulesModal } from '@/src/features/games/draw-pass/components/DrawPassRulesModal';
import { DrawPassTurnCard } from '@/src/features/games/draw-pass/components/DrawPassTurnCard';
import { useDrawPassGame } from '@/src/features/games/draw-pass/hooks/useDrawPassGame';
import { useDrawPassRemote } from '@/src/features/games/draw-pass/hooks/useDrawPassRemote';
import { drawPassScreenStyles as styles } from '@/src/features/games/draw-pass/styles/drawPassScreenStyles';
import { GameRuntimeScreenProps } from '@/src/features/games/types';
import { useI18n } from '@/src/i18n';
import { getGameAccent } from '@/src/theme';
import { Button, GameScreenShell, GameTopBar } from '@/src/ui/atoms';

export function DrawPassScreen({ lobby, onExitLobby }: GameRuntimeScreenProps) {
  const { locale } = useI18n();
  const isPt = locale === 'pt';
  const accent = getGameAccent('draw-pass');
  const isRemote = lobby.mode === 'remote';
  const [rulesVisible, setRulesVisible] = useState(false);

  const localGame = useDrawPassGame(lobby, locale);
  const remoteGame = useDrawPassRemote(lobby, locale);

  if (isRemote) {
    return (
      <DrawPassRemoteView
        remoteGame={remoteGame}
        locale={locale}
        isPt={isPt}
        rulesVisible={rulesVisible}
        onOpenRules={() => setRulesVisible(true)}
        onCloseRules={() => setRulesVisible(false)}
        onExitLobby={onExitLobby}
      />
    );
  }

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
              label={
                isPt ? `Sou ${activePlayer?.name ?? ''}! Começar` : `I'm ${activePlayer?.name ?? ''}! Ready`
              }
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

      <DrawPassRulesModal
        visible={rulesVisible}
        isPt={isPt}
        onClose={() => setRulesVisible(false)}
      />
    </GameScreenShell>
  );
}
