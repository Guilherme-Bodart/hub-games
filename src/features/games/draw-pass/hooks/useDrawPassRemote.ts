import { useCallback, useEffect, useMemo, useState } from 'react';

import { DrawCategoryId, pickDrawPrompt } from '@/src/features/games/draw-pass/content';
import {
  createRemoteDrawPassState,
  getAssignedChainForPlayer,
  isPlayerDrawingAtStep,
} from '@/src/features/games/draw-pass/logic/remote';
import {
  resetRemoteDrawPassState,
  saveRemoteDrawPassState,
  submitRemoteDrawPassEntryTx,
  subscribeRemoteDrawPassState,
} from '@/src/features/games/draw-pass/realtime';
import {
  DrawPassPlayer,
  DrawPassRemoteState,
  Stroke,
} from '@/src/features/games/draw-pass/types/drawPass.types';
import { GameRuntimeScreenProps } from '@/src/features/games/types';
import { Locale } from '@/src/i18n';
import { triggerGameFeedback, triggerHaptic } from '@/src/ui/feedback';

export function useDrawPassRemote(lobby: GameRuntimeScreenProps['lobby'], locale: Locale) {
  const isRemote = lobby.mode === 'remote';
  const roomCode = lobby.roomCode;
  const localDeviceId = lobby.selectedDeviceId;

  const players = useMemo<DrawPassPlayer[]>(
    () =>
      lobby.devices
        .filter((d) => d.isConnected)
        .flatMap((d) =>
          d.players.map((p) => ({
            id: p.id,
            name: p.name,
            avatarId: p.avatarId,
            deviceId: d.id,
            isHost: p.isHost,
          }))
        ),
    [lobby.devices]
  );

  const localPlayers = useMemo(() => {
    const device = lobby.devices.find((d) => d.id === localDeviceId);
    const list = device?.players ?? [];
    if (list.length > 0) {
      return list.map((p) => ({
        id: p.id,
        name: p.name,
        avatarId: p.avatarId,
        deviceId: localDeviceId,
        isHost: p.isHost,
      }));
    }
    return players[0] ? [players[0]] : [];
  }, [lobby.devices, localDeviceId, players]);

  const isHost = useMemo(() => localPlayers.some((p) => p.isHost), [localPlayers]);

  const [remoteState, setRemoteState] = useState<DrawPassRemoteState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [category, setCategory] = useState<DrawCategoryId>('all');
  const [promptDraft, setPromptDraft] = useState('');
  const [guessDraft, setGuessDraft] = useState('');
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [selectedChainIndex, setSelectedChainIndex] = useState(0);

  useEffect(() => {
    if (!isRemote) return;
    const unsub = subscribeRemoteDrawPassState(
      roomCode,
      (next) => {
        setRemoteState(next);
        setError(null);
      },
      (msg) => setError(msg)
    );
    return unsub;
  }, [isRemote, roomCode]);

  useEffect(() => {
    if (!isRemote || !isHost || remoteState !== null || players.length < 2) {
      return;
    }
    const initial = createRemoteDrawPassState(players, category);
    void saveRemoteDrawPassState(roomCode, initial, localDeviceId).catch((err) => {
      setError(err instanceof Error ? err.message : 'Erro ao iniciar rodada.');
    });
  }, [category, isHost, isRemote, localDeviceId, players, remoteState, roomCode]);

  const localPlayer = useMemo(() => {
    if (!remoteState) {
      return localPlayers[0] ?? null;
    }
    return (
      localPlayers.find((p) => !remoteState.submittedByPlayerIds.includes(p.id)) ?? null
    );
  }, [localPlayers, remoteState]);

  const currentStep = remoteState?.step ?? 0;
  useEffect(() => {
    setStrokes([]);
    setGuessDraft('');
    setPromptDraft('');
  }, [remoteState?.roundId, currentStep, localPlayer?.id]);

  const assignedChain = useMemo(() => {
    if (!remoteState || !localPlayer) return null;
    return getAssignedChainForPlayer(remoteState, localPlayer.id);
  }, [localPlayer, remoteState]);

  const previousEntry = useMemo(() => {
    if (!assignedChain || assignedChain.entries.length === 0) return undefined;
    return assignedChain.entries[assignedChain.entries.length - 1];
  }, [assignedChain]);

  const isDrawingTurn = Boolean(
    remoteState && localPlayer && isPlayerDrawingAtStep(remoteState, localPlayer.id)
  );
  const hasSubmitted = Boolean(remoteState && !localPlayer);

  const handleRerollPrompt = useCallback(() => {
    setPromptDraft(pickDrawPrompt(locale, category, promptDraft));
    triggerHaptic('selection');
  }, [category, locale, promptDraft]);

  const handleSubmitPrompt = useCallback(() => {
    if (!remoteState || !localPlayer || !promptDraft.trim()) return;
    triggerGameFeedback('submit');
    void submitRemoteDrawPassEntryTx(
      roomCode,
      localPlayer.id,
      {
        type: 'prompt',
        authorId: localPlayer.id,
        authorName: localPlayer.name,
        authorAvatarId: localPlayer.avatarId,
        text: promptDraft.trim(),
      },
      localDeviceId
    ).catch((err) => {
      setError(err instanceof Error ? err.message : 'Erro ao enviar frase.');
    });
  }, [localDeviceId, localPlayer, promptDraft, remoteState, roomCode]);

  const handleSubmitStep = useCallback(() => {
    if (!remoteState || !localPlayer) return;
    const entry = isDrawingTurn
      ? {
          type: 'drawing' as const,
          authorId: localPlayer.id,
          authorName: localPlayer.name,
          authorAvatarId: localPlayer.avatarId,
          strokes,
        }
      : {
          type: 'prompt' as const,
          authorId: localPlayer.id,
          authorName: localPlayer.name,
          authorAvatarId: localPlayer.avatarId,
          text: guessDraft.trim(),
        };

    if (isDrawingTurn && strokes.length === 0) return;
    if (!isDrawingTurn && !guessDraft.trim()) return;

    triggerGameFeedback('submit');
    void submitRemoteDrawPassEntryTx(roomCode, localPlayer.id, entry, localDeviceId).catch((err) => {
      setError(err instanceof Error ? err.message : 'Erro ao enviar.');
    });
  }, [guessDraft, isDrawingTurn, localDeviceId, localPlayer, remoteState, roomCode, strokes]);

  const handleNewRound = useCallback(() => {
    const fresh = createRemoteDrawPassState(players, category);
    setSelectedChainIndex(0);
    triggerGameFeedback('confirm');
    void saveRemoteDrawPassState(roomCode, fresh, localDeviceId).catch((err) => {
      setError(err instanceof Error ? err.message : 'Erro ao reiniciar.');
    });
  }, [category, localDeviceId, players, roomCode]);

  const handleExit = useCallback(async (onExitLobby: () => void) => {
    if (isRemote && isHost) {
      try {
        await resetRemoteDrawPassState(roomCode);
      } catch {
        // Ignore cleanup failures and still return to lobby.
      }
    }
    onExitLobby();
  }, [isHost, isRemote, roomCode]);

  const galleryChains = useMemo(
    () => (remoteState ? Object.values(remoteState.chains) : []),
    [remoteState]
  );

  return {
    isRemote,
    isHost,
    error,
    remoteState,
    localPlayer,
    category,
    setCategory,
    promptDraft,
    setPromptDraft,
    guessDraft,
    setGuessDraft,
    strokes,
    addStroke: (s: Stroke) => setStrokes((prev) => [...prev, s]),
    undoStroke: () => {
      setStrokes((prev) => prev.slice(0, -1));
      triggerHaptic('selection');
    },
    clearStrokes: () => setStrokes([]),
    previousEntry,
    isDrawingTurn,
    hasSubmitted,
    handleRerollPrompt,
    handleSubmitPrompt,
    handleSubmitStep,
    handleNewRound,
    handleExit,
    galleryChains,
    selectedChainIndex,
    setSelectedChainIndex,
  };
}
