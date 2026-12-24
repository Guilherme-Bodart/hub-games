import { useCallback, useMemo, useState } from 'react';

import { DrawCategoryId, pickDrawPrompt } from '@/src/features/games/draw-pass/content';
import {
  createRemoteDrawPassState,
  getAssignedChainForPlayer,
  isPlayerDrawingAtStep,
  submitRemoteEntry,
} from '@/src/features/games/draw-pass/logic/remote';
import {
  DrawPassPlayer,
  DrawPassRemoteState,
  Stroke,
} from '@/src/features/games/draw-pass/types/drawPass.types';
import { GameRuntimeScreenProps } from '@/src/features/games/types';
import { Locale } from '@/src/i18n';
import { triggerGameFeedback, triggerHaptic } from '@/src/ui/feedback';

export function useDrawPassGame(lobby: GameRuntimeScreenProps['lobby'], locale: Locale) {
  const isPt = locale === 'pt';

  const players = useMemo<DrawPassPlayer[]>(
    () =>
      lobby.devices.flatMap((device) =>
        device.players.map((player) => ({
          id: player.id,
          name: player.name,
          avatarId: player.avatarId,
          deviceId: device.id,
          isHost: player.isHost,
        }))
      ),
    [lobby.devices]
  );

  const [category, setCategory] = useState<DrawCategoryId>('all');
  const [state, setState] = useState<DrawPassRemoteState>(() =>
    createRemoteDrawPassState(players, 'all')
  );
  const [currentStrokes, setCurrentStrokes] = useState<Stroke[]>([]);
  const [promptDraft, setPromptDraft] = useState('');
  const [currentGuess, setCurrentGuess] = useState('');
  const [isHandoffPending, setIsHandoffPending] = useState(false);
  const [selectedChainIndex, setSelectedChainIndex] = useState(0);

  const isFinished = state.phase === 'gallery';
  const isPromptPhase = state.phase === 'prompt';

  // First player in the current step who hasn't submitted yet
  const activePlayer = useMemo(() => {
    if (isFinished) return undefined;
    return state.players.find((p) => !state.submittedByPlayerIds.includes(p.id));
  }, [isFinished, state.players, state.submittedByPlayerIds]);

  const assignedChain = useMemo(() => {
    if (!activePlayer) return null;
    return getAssignedChainForPlayer(state, activePlayer.id);
  }, [activePlayer, state]);

  const previousEntry = useMemo(() => {
    if (!assignedChain || assignedChain.entries.length === 0) return undefined;
    return assignedChain.entries[assignedChain.entries.length - 1];
  }, [assignedChain]);

  const isDrawingTurn = Boolean(
    activePlayer && isPlayerDrawingAtStep(state, activePlayer.id)
  );

  const promptToDraw =
    previousEntry?.type === 'prompt' ? previousEntry.text : '';

  const handleSelectCategory = useCallback((nextCategory: DrawCategoryId) => {
    setCategory(nextCategory);
    triggerHaptic('selection');
  }, []);

  const handleRerollPrompt = useCallback(() => {
    setPromptDraft(pickDrawPrompt(locale, category, promptDraft));
    triggerHaptic('selection');
  }, [category, locale, promptDraft]);

  const handleAddStroke = useCallback((stroke: Stroke) => {
    setCurrentStrokes((prev) => [...prev, stroke]);
  }, []);

  const handleUndoStroke = useCallback(() => {
    setCurrentStrokes((prev) => prev.slice(0, -1));
    triggerHaptic('selection');
  }, []);

  const handleClearCanvas = useCallback(() => {
    if (currentStrokes.length === 0) return;
    setCurrentStrokes([]);
    triggerHaptic('impactLight');
  }, [currentStrokes.length]);

  const handleAcceptHandoff = useCallback(() => {
    setIsHandoffPending(false);
    triggerGameFeedback('reveal');
  }, []);

  const handleSubmitStep = useCallback(() => {
    if (!activePlayer) return;

    let nextState = state;
    if (isPromptPhase) {
      if (!promptDraft.trim()) return;
      nextState = submitRemoteEntry(state, activePlayer.id, {
        type: 'prompt',
        authorId: activePlayer.id,
        authorName: activePlayer.name,
        authorAvatarId: activePlayer.avatarId,
        text: promptDraft.trim(),
      });
      setPromptDraft('');
    } else if (isDrawingTurn) {
      if (currentStrokes.length === 0) return;
      nextState = submitRemoteEntry(state, activePlayer.id, {
        type: 'drawing',
        authorId: activePlayer.id,
        authorName: activePlayer.name,
        authorAvatarId: activePlayer.avatarId,
        strokes: currentStrokes,
      });
      setCurrentStrokes([]);
    } else {
      if (!currentGuess.trim()) return;
      nextState = submitRemoteEntry(state, activePlayer.id, {
        type: 'prompt',
        authorId: activePlayer.id,
        authorName: activePlayer.name,
        authorAvatarId: activePlayer.avatarId,
        text: currentGuess.trim(),
      });
      setCurrentGuess('');
    }

    setState(nextState);
    triggerGameFeedback('submit');
    setIsHandoffPending(nextState.phase !== 'gallery');
  }, [activePlayer, currentGuess, currentStrokes, isDrawingTurn, isPromptPhase, promptDraft, state]);

  const handleNewGame = useCallback(() => {
    setState(createRemoteDrawPassState(players, category));
    setCurrentStrokes([]);
    setPromptDraft('');
    setCurrentGuess('');
    setSelectedChainIndex(0);
    setIsHandoffPending(false);
    triggerGameFeedback('confirm');
  }, [category, players]);

  const galleryChains = useMemo(() => Object.values(state.chains), [state.chains]);

  const canSubmit = isPromptPhase
    ? Boolean(promptDraft.trim())
    : isDrawingTurn
      ? currentStrokes.length > 0
      : Boolean(currentGuess.trim());

  return {
    isPt,
    players: state.players,
    category,
    step: state.step,
    totalSteps: state.totalSteps,
    isPromptPhase,
    isFinished,
    currentStrokes,
    promptDraft,
    setPromptDraft,
    currentGuess,
    setCurrentGuess,
    isHandoffPending,
    activePlayer,
    isDrawingTurn,
    previousEntry,
    promptToDraw,
    galleryChains,
    selectedChainIndex,
    setSelectedChainIndex,
    canSubmit,
    handleSelectCategory,
    handleRerollPrompt,
    handleAddStroke,
    handleUndoStroke,
    handleClearCanvas,
    handleAcceptHandoff,
    handleSubmitStep,
    handleNewGame,
  };
}
