import { onValue, ref, runTransaction, set, update } from 'firebase/database';

import { ForbiddenGameState } from '@/src/features/games/forbidden-word/types/forbiddenWord.types';
import { ensureFirebaseAnonymousAuth, getFirebaseServices } from '@/src/integrations/firebase';

const getDatabaseOrThrow = () => {
  const services = getFirebaseServices();
  if (!services.database || services.error) {
    throw new Error(services.error || 'Realtime Database unavailable.');
  }
  return services.database;
};

const getLiveRef = (roomCode: string) =>
  ref(getDatabaseOrThrow(), `rooms/${roomCode}/games/forbidden-word/live`);

const touchRoomActivity = async (roomCode: string): Promise<void> => {
  await update(ref(getDatabaseOrThrow(), `rooms/${roomCode}/lobby`), {
    lastActivityAt: Date.now(),
  });
};

const normalizeState = (raw: unknown): ForbiddenGameState | null => {
  if (!raw || typeof raw !== 'object') return null;
  const root = raw as Record<string, unknown>;
  const state = (root.state ?? root) as Record<string, unknown>;
  if (!state || typeof state.roundId !== 'string' || !Array.isArray(state.players)) {
    return null;
  }

  const rawTeams = Array.isArray(state.teams) ? state.teams : Object.values(state.teams ?? {});
  const teams = rawTeams.map((t) => {
    const team = t as Record<string, unknown>;
    const rawIds = team.playerIds;
    const playerIds = Array.isArray(rawIds)
      ? rawIds.filter((id): id is string => typeof id === 'string')
      : rawIds && typeof rawIds === 'object'
        ? Object.values(rawIds).filter((id): id is string => typeof id === 'string')
        : [];
    return {
      id: String(team.id ?? ''),
      name: String(team.name ?? ''),
      color: String(team.color ?? '#F97316'),
      playerIds,
      score: Number(team.score ?? 0),
    };
  });

  const rawDeck = state.deckIds;
  const deckIds = Array.isArray(rawDeck)
    ? rawDeck.filter((id): id is string => typeof id === 'string')
    : rawDeck && typeof rawDeck === 'object'
      ? Object.values(rawDeck).filter((id): id is string => typeof id === 'string')
      : [];

  return {
    roundId: state.roundId,
    phase: (state.phase as ForbiddenGameState['phase']) ?? 'setup',
    category: (state.category as ForbiddenGameState['category']) ?? 'all',
    turnDuration: (state.turnDuration as ForbiddenGameState['turnDuration']) ?? 45,
    totalRounds: (state.totalRounds as ForbiddenGameState['totalRounds']) ?? 3,
    currentRound: Number(state.currentRound ?? 1),
    players: state.players as ForbiddenGameState['players'],
    teams,
    activeTeamIndex: Number(state.activeTeamIndex ?? 0),
    cardIndex: Number(state.cardIndex ?? 0),
    deckIds,
    turnStartedAt: Number(state.turnStartedAt ?? 0),
    turnHits: Number(state.turnHits ?? 0),
    turnBuzzes: Number(state.turnBuzzes ?? 0),
    updatedAt: Number(state.updatedAt ?? Date.now()),
  };
};

export const saveRemoteForbiddenState = async (
  roomCode: string,
  state: ForbiddenGameState,
  deviceId: string
): Promise<void> => {
  await ensureFirebaseAnonymousAuth();
  await set(getLiveRef(roomCode), {
    state,
    updatedByDeviceId: deviceId,
    updatedAt: Date.now(),
  });
  await touchRoomActivity(roomCode);
};

export const mutateRemoteForbiddenStateTx = async (
  roomCode: string,
  updater: (current: ForbiddenGameState) => ForbiddenGameState,
  deviceId: string
): Promise<void> => {
  await ensureFirebaseAnonymousAuth();
  await runTransaction(getLiveRef(roomCode), (raw) => {
    const current = normalizeState(raw);
    if (!current) return raw;
    return {
      state: updater(current),
      updatedByDeviceId: deviceId,
      updatedAt: Date.now(),
    };
  });
  await touchRoomActivity(roomCode);
};

export const resetRemoteForbiddenState = async (roomCode: string): Promise<void> => {
  await ensureFirebaseAnonymousAuth();
  await set(getLiveRef(roomCode), null);
  await touchRoomActivity(roomCode);
};

export const subscribeRemoteForbiddenState = (
  roomCode: string,
  onState: (state: ForbiddenGameState | null) => void,
  onError: (message: string) => void
): (() => void) => {
  const liveRef = getLiveRef(roomCode);
  return onValue(
    liveRef,
    (snapshot) => {
      if (!snapshot.exists()) {
        onState(null);
        return;
      }
      onState(normalizeState(snapshot.val()));
    },
    (error) => {
      onError(error.message || 'Erro ao sincronizar Palavra Proibida.');
    }
  );
};
