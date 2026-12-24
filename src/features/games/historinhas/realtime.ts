import { onValue, ref, runTransaction, set, update } from 'firebase/database';

import { HistorinhasRemoteState } from '@/src/features/games/historinhas/types/historinhas.types';
import { ensureFirebaseAnonymousAuth, getFirebaseServices } from '@/src/integrations/firebase';

const getDatabaseOrThrow = () => {
  const services = getFirebaseServices();
  if (!services.database || services.error) {
    throw new Error(services.error || 'Realtime Database unavailable.');
  }
  return services.database;
};

const getLiveRef = (roomCode: string) =>
  ref(getDatabaseOrThrow(), `rooms/${roomCode}/games/historinhas/live`);

const touchRoomActivity = async (roomCode: string): Promise<void> => {
  await update(ref(getDatabaseOrThrow(), `rooms/${roomCode}/lobby`), {
    lastActivityAt: Date.now(),
  });
};

const normalizeState = (raw: unknown): HistorinhasRemoteState | null => {
  if (!raw || typeof raw !== 'object') return null;
  const root = raw as Record<string, unknown>;
  const state = (root.state ?? root) as Record<string, unknown>;
  if (!state || typeof state.roundId !== 'string' || !Array.isArray(state.players)) {
    return null;
  }

  const rawUsed = state.usedStoryIds;
  const usedStoryIds = Array.isArray(rawUsed)
    ? rawUsed.filter((id): id is string => typeof id === 'string')
    : rawUsed && typeof rawUsed === 'object'
      ? Object.values(rawUsed).filter((id): id is string => typeof id === 'string')
      : [];

  return {
    roundId: state.roundId,
    category: (state.category as HistorinhasRemoteState['category']) ?? 'all',
    players: state.players as HistorinhasRemoteState['players'],
    narratorIndex: Number(state.narratorIndex ?? 0),
    storyId: String(state.storyId ?? ''),
    usedStoryIds,
    phase: (state.phase as HistorinhasRemoteState['phase']) ?? 'investigating',
    updatedAt: Number(state.updatedAt ?? Date.now()),
  };
};

export const saveRemoteHistorinhasState = async (
  roomCode: string,
  state: HistorinhasRemoteState,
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

export const mutateRemoteHistorinhasStateTx = async (
  roomCode: string,
  updater: (current: HistorinhasRemoteState) => HistorinhasRemoteState,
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

export const resetRemoteHistorinhasState = async (roomCode: string): Promise<void> => {
  await ensureFirebaseAnonymousAuth();
  await set(getLiveRef(roomCode), null);
  await touchRoomActivity(roomCode);
};

export const subscribeRemoteHistorinhasState = (
  roomCode: string,
  onState: (state: HistorinhasRemoteState | null) => void,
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
      onError(error.message || 'Erro ao sincronizar Historinhas.');
    }
  );
};
