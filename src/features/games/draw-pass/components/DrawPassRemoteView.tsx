import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';

import { DrawPassGallery } from '@/src/features/games/draw-pass/components/DrawPassGallery';
import { DrawPassPromptComposer } from '@/src/features/games/draw-pass/components/DrawPassPromptComposer';
import { DrawPassRulesModal } from '@/src/features/games/draw-pass/components/DrawPassRulesModal';
import { DrawPassTurnCard } from '@/src/features/games/draw-pass/components/DrawPassTurnCard';
import { DrawPassWaiting } from '@/src/features/games/draw-pass/components/DrawPassWaiting';
import { useDrawPassRemote } from '@/src/features/games/draw-pass/hooks/useDrawPassRemote';
import { drawPassScreenStyles as styles } from '@/src/features/games/draw-pass/styles/drawPassScreenStyles';
import { Locale } from '@/src/i18n';
import { getGameAccent, useTheme } from '@/src/theme';
import { Button, GameScreenShell, GameTopBar } from '@/src/ui/atoms';

type DrawPassRemoteViewProps = {
  remoteGame: ReturnType<typeof useDrawPassRemote>;
  locale: Locale;
  isPt: boolean;
  rulesVisible: boolean;
  onOpenRules: () => void;
  onCloseRules: () => void;
  onExitLobby: () => void;
};

export function DrawPassRemoteView({
  remoteGame,
  locale,
  isPt,
  rulesVisible,
  onOpenRules,
  onCloseRules,
  onExitLobby,
}: DrawPassRemoteViewProps) {
  const { theme } = useTheme();
  const accent = getGameAccent('draw-pass');
  const state = remoteGame.remoteState;
  const isGallery = state?.phase === 'gallery';
  const isPromptPhase = state?.phase === 'prompt';
  const stepLabel = state ? `${Math.min(state.step + 1, state.totalSteps)}/${state.totalSteps}` : '';
  const activeName = remoteGame.localPlayer?.name ?? '';

  const subtitle = isGallery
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
          : `Guess · ${activeName}`;

  return (
    <GameScreenShell accentColor={accent.primary}>
      <GameTopBar
        title={isPt ? 'Desenha e Passa' : 'Draw & Pass'}
        subtitle={subtitle}
        statusTone="info"
        statusLabel={!isGallery ? stepLabel : undefined}
        onPressLeft={() => void remoteGame.handleExit(onExitLobby)}
        onPressRight={onOpenRules}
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

      <DrawPassRulesModal visible={rulesVisible} isPt={isPt} onClose={onCloseRules} />
    </GameScreenShell>
  );
}
