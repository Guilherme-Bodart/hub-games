import { useCallback, useEffect, useMemo, useState } from 'react';

import {
  StoryCategoryId,
  getStoriesDeck,
  storiesCatalog,
} from '@/src/features/games/historinhas/content';
import {
  mutateRemoteHistorinhasStateTx,
  resetRemoteHistorinhasState,
  saveRemoteHistorinhasState,
  subscribeRemoteHistorinhasState,
} from '@/src/features/games/historinhas/realtime';
import {
  HistorinhasPlayer,
  HistorinhasRemoteState,
} from '@/src/features/games/historinhas/types/historinhas.types';
import { GameRuntimeScreenProps } from '@/src/features/games/types';
import { triggerGameFeedback, triggerHaptic } from '@/src/ui/feedback';

const pickNextStory = (category: StoryCategoryId, usedIds: string[]) => {
  const deck = getStoriesDeck(category, true);
  const usedSet = new Set(usedIds);
  const fresh = deck.find((item) => !usedSet.has(item.id));
  if (fresh) {
    return { story: fresh, nextUsed: [...usedIds, fresh.id] };
  }
  const fallback = deck[0] ?? storiesCatalog[0];
  return { story: fallback, nextUsed: [fallback.id] };
};

const createInitialState = (
  players: HistorinhasPlayer[],
  category: StoryCategoryId = 'all',
  narratorIndex = 0,
  usedIds: string[] = []
): HistorinhasRemoteState => {
  const { story, nextUsed } = pickNextStory(category, usedIds);
  return {
    roundId: `hs-${Date.now()}`,
    category,
    players,
    narratorIndex,
    storyId: story.id,
    usedStoryIds: nextUsed,
    phase: 'investigating',
    updatedAt: Date.now(),
  };
};

export function useHistorinhasGame(lobby: GameRuntimeScreenProps['lobby']) {
  const isRemote = lobby.mode === 'remote';
  const roomCode = lobby.roomCode;
  const localDeviceId = lobby.selectedDeviceId;

  const players = useMemo<HistorinhasPlayer[]>(
    () =>
      (isRemote ? lobby.devices.filter((d) => d.isConnected) : lobby.devices).flatMap((device) =>
        device.players.map((p) => ({
          id: p.id,
          name: p.name,
          avatarId: p.avatarId,
          deviceId: device.id,
          isHost: p.isHost,
        }))
      ),
    [isRemote, lobby.devices]
  );

  const localPlayerIds = useMemo(() => {
    if (!isRemote) return new Set(players.map((p) => p.id));
    const dev = lobby.devices.find((d) => d.id === localDeviceId);
    return new Set(dev?.players.map((p) => p.id) ?? []);
  }, [isRemote, lobby.devices, localDeviceId, players]);

  const isHost = useMemo(() => {
    if (!isRemote) return true;
    const dev = lobby.devices.find((d) => d.id === localDeviceId);
    return Boolean(dev?.players.some((p) => p.isHost));
  }, [isRemote, lobby.devices, localDeviceId]);

  const [state, setState] = useState<HistorinhasRemoteState>(() => createInitialState(players));
  const [isPeekingSolution, setIsPeekingSolution] = useState(false);
  const [rulesVisible, setRulesVisible] = useState(false);

  useEffect(() => {
    if (!isRemote) return;
    return subscribeRemoteHistorinhasState(
      roomCode,
      (remote) => {
        if (remote) setState(remote);
      },
      () => undefined
    );
  }, [isRemote, roomCode]);

  useEffect(() => {
    if (!isRemote || !isHost || players.length < 2) return;
    void saveRemoteHistorinhasState(roomCode, state, localDeviceId).catch(() => undefined);
    // Initial seed when host opens room
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRemote, isHost, roomCode]);

  useEffect(() => {
    setIsPeekingSolution(false);
  }, [state.roundId, state.phase]);

  const narrator = state.players[state.narratorIndex % Math.max(state.players.length, 1)] ?? null;
  const isLocalNarrator = !isRemote || Boolean(narrator && localPlayerIds.has(narrator.id));
  const currentStory =
    storiesCatalog.find((s) => s.id === state.storyId) ?? storiesCatalog[0];

  const handleSelectCategory = useCallback(
    (category: StoryCategoryId) => {
      triggerHaptic('selection');
      if (isRemote) {
        void mutateRemoteHistorinhasStateTx(
          roomCode,
          (curr) => {
            const { story, nextUsed } = pickNextStory(category, curr.usedStoryIds);
            return {
              ...curr,
              category,
              storyId: story.id,
              usedStoryIds: nextUsed,
              phase: 'investigating',
            };
          },
          localDeviceId
        );
      } else {
        setState((curr) => {
          const { story, nextUsed } = pickNextStory(category, curr.usedStoryIds);
          return {
            ...curr,
            category,
            storyId: story.id,
            usedStoryIds: nextUsed,
            phase: 'investigating',
          };
        });
      }
    },
    [isRemote, localDeviceId, roomCode]
  );

  const handleRevealSolution = useCallback(() => {
    triggerGameFeedback('reveal');
    if (isRemote) {
      void mutateRemoteHistorinhasStateTx(
        roomCode,
        (curr) => ({ ...curr, phase: 'revealed' }),
        localDeviceId
      );
    } else {
      setState((curr) => ({ ...curr, phase: 'revealed' }));
    }
  }, [isRemote, localDeviceId, roomCode]);

  const handleNextStory = useCallback(() => {
    triggerGameFeedback('confirm');
    const nextNarrator = (state.narratorIndex + 1) % Math.max(state.players.length, 1);
    const nextState = createInitialState(
      state.players,
      state.category,
      nextNarrator,
      state.usedStoryIds
    );
    if (isRemote) {
      void saveRemoteHistorinhasState(roomCode, nextState, localDeviceId);
    } else {
      setState(nextState);
    }
  }, [isRemote, localDeviceId, roomCode, state.category, state.narratorIndex, state.players, state.usedStoryIds]);

  const handleExit = useCallback(
    async (onExitLobby: () => void) => {
      if (isRemote && isHost) {
        try {
          await resetRemoteHistorinhasState(roomCode);
        } catch {
          // Ignore cleanup failures
        }
      }
      onExitLobby();
    },
    [isHost, isRemote, roomCode]
  );

  return {
    isRemote,
    isHost,
    state,
    narrator,
    isLocalNarrator,
    currentStory,
    isPeekingSolution,
    setIsPeekingSolution,
    rulesVisible,
    setRulesVisible,
    handleSelectCategory,
    handleRevealSolution,
    handleNextStory,
    handleExit,
  };
}
