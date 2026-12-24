import {
  ChainEntry,
  DrawPassCategory,
  DrawPassChain,
  DrawPassPlayer,
  DrawPassRemoteState,
  Stroke,
} from '@/src/features/games/draw-pass/types/drawPass.types';

/**
 * Lightly downsamples strokes before saving to Firebase so payloads stay small and fast on mobile networks.
 */
export const simplifyStrokes = (strokes: Stroke[], minDistance = 3.5): Stroke[] =>
  strokes.map((stroke) => {
    if (stroke.points.length <= 2) {
      return {
        color: stroke.color,
        size: stroke.size,
        points: stroke.points.map((pt) => ({
          x: Math.round(pt.x * 10) / 10,
          y: Math.round(pt.y * 10) / 10,
        })),
      };
    }

    const kept: typeof stroke.points = [];
    let last = stroke.points[0];
    kept.push({ x: Math.round(last.x * 10) / 10, y: Math.round(last.y * 10) / 10 });

    for (let i = 1; i < stroke.points.length - 1; i += 1) {
      const current = stroke.points[i];
      const dx = current.x - last.x;
      const dy = current.y - last.y;
      if (dx * dx + dy * dy >= minDistance * minDistance) {
        kept.push({ x: Math.round(current.x * 10) / 10, y: Math.round(current.y * 10) / 10 });
        last = current;
      }
    }

    const end = stroke.points[stroke.points.length - 1];
    kept.push({ x: Math.round(end.x * 10) / 10, y: Math.round(end.y * 10) / 10 });

    return {
      color: stroke.color,
      size: stroke.size,
      points: kept,
    };
  });

export const createRemoteDrawPassState = (
  players: DrawPassPlayer[],
  category: DrawPassCategory = 'all'
): DrawPassRemoteState => {
  const chains = players.reduce<Record<string, DrawPassChain>>((acc, player) => {
    acc[player.id] = {
      id: player.id,
      ownerPlayerId: player.id,
      ownerName: player.name,
      ownerAvatarId: player.avatarId,
      entries: [],
    };
    return acc;
  }, {});

  return {
    roundId: `draw-pass-${Date.now()}`,
    category,
    players,
    step: 0,
    totalSteps: Math.max(players.length, 1),
    phase: 'prompt',
    chains,
    submittedByPlayerIds: [],
    updatedAt: Date.now(),
  };
};

/**
 * Returns the chain that `playerId` should contribute to during the given `step`.
 * Each player always rotates around the table so nobody sees their own previous step.
 */
export const getAssignedChainForPlayer = (
  state: DrawPassRemoteState,
  playerId: string
): DrawPassChain | null => {
  const playerIndex = state.players.findIndex((p) => p.id === playerId);
  if (playerIndex === -1 || state.players.length === 0) {
    return null;
  }

  const count = state.players.length;
  const ownerIndex = (playerIndex + state.step) % count;
  const owner = state.players[ownerIndex];
  return owner ? state.chains[owner.id] ?? null : null;
};

export const isPlayerDrawingAtStep = (state: DrawPassRemoteState, playerId: string): boolean => {
  if (state.phase === 'prompt' || state.step === 0) {
    return false;
  }

  const chain = getAssignedChainForPlayer(state, playerId);
  if (!chain || chain.entries.length === 0) {
    return state.step % 2 === 1;
  }

  const last = chain.entries[chain.entries.length - 1];
  return last.type === 'prompt';
};

export const submitRemoteEntry = (
  state: DrawPassRemoteState,
  playerId: string,
  entry: ChainEntry
): DrawPassRemoteState => {
  if (state.phase === 'gallery') {
    return state;
  }

  if (state.submittedByPlayerIds.includes(playerId)) {
    return state;
  }

  const chain = getAssignedChainForPlayer(state, playerId);
  if (!chain) {
    return state;
  }

  const safeEntry: ChainEntry =
    entry.type === 'drawing'
      ? { ...entry, strokes: simplifyStrokes(entry.strokes) }
      : { ...entry, text: entry.text.trim() };

  const nextChains: Record<string, DrawPassChain> = {
    ...state.chains,
    [chain.id]: {
      ...chain,
      entries: [...chain.entries, safeEntry],
    },
  };

  const nextSubmitted = [...state.submittedByPlayerIds, playerId];
  const allSubmitted = state.players.every((p) => nextSubmitted.includes(p.id));

  if (!allSubmitted) {
    return {
      ...state,
      chains: nextChains,
      submittedByPlayerIds: nextSubmitted,
      updatedAt: Date.now(),
    };
  }

  const nextStep = state.step + 1;
  const isDone = nextStep >= state.totalSteps;

  return {
    ...state,
    chains: nextChains,
    step: nextStep,
    phase: isDone ? 'gallery' : 'playing',
    submittedByPlayerIds: [],
    updatedAt: Date.now(),
  };
};
