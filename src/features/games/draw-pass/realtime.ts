import { onValue, ref, runTransaction, set, update } from 'firebase/database';

import { submitRemoteEntry } from '@/src/features/games/draw-pass/logic/remote';
import {
  ChainEntry,
  DrawPassRemoteState,
} from '@/src/features/games/draw-pass/types/drawPass.types';
import { ensureFirebaseAnonymousAuth, getFirebaseServices } from '@/src/integrations/firebase';

const getDatabaseOrThrow = () => {
  const services = getFirebaseServices();
  if (!services.database || services.error) {
    throw new Error(services.error || 'Realtime Database unavailable.');
  }
  return services.database;
};

const getLiveRef = (roomCode: string) =>
  ref(getDatabaseOrThrow(), `rooms/${roomCode}/games/draw-pass/live`);

const touchRoomActivity = async (roomCode: string): Promise<void> => {
  await update(ref(getDatabaseOrThrow(), `rooms/${roomCode}/lobby`), {
    lastActivityAt: Date.now(),
  });
};

const normalizeRemoteState = (raw: unknown): DrawPassRemoteState | null => {
  if (!raw || typeof raw !== 'object') {
    return null;
  }
  const obj = raw as Record<string, unknown>;
  const state = (obj.state ?? obj) as Record<string, unknown>;
  if (!state || typeof state.roundId !== 'string' || !Array.isArray(state.players)) {
    return null;
  }

  const submittedRaw = state.submittedByPlayerIds;
  const submitted = Array.isArray(submittedRaw)
    ? submittedRaw.filter((id): id is string => typeof id === 'string')
    : submittedRaw && typeof submittedRaw === 'object'
      ? Object.values(submittedRaw).filter((id): id is string => typeof id === 'string')
      : [];

  const chainsRaw = (state.chains ?? {}) as Record<string, Record<string, unknown>>;
  const chains = Object.entries(chainsRaw).reduce<DrawPassRemoteState['chains']>((acc, [key, value]) => {
    const entriesRaw = value?.entries;
    const entries = Array.isArray(entriesRaw)
      ? entriesRaw
      : entriesRaw && typeof entriesRaw === 'object'
        ? Object.values(entriesRaw)
        : [];
    acc[key] = {
      id: String(value?.id ?? key),
      ownerPlayerId: String(value?.ownerPlayerId ?? key),
      ownerName: String(value?.ownerName ?? ''),
      ownerAvatarId: Number(value?.ownerAvatarId ?? 0),
      entries: entries as DrawPassRemoteState['chains'][string]['entries'],
    };
    return acc;
  }, {});

  return {
    roundId: state.roundId,
    category: (state.category as DrawPassRemoteState['category']) ?? 'all',
    players: state.players as DrawPassRemoteState['players'],
    step: Number(state.step ?? 0),
    totalSteps: Number(state.totalSteps ?? state.players.length),
    phase: (state.phase as DrawPassRemoteState['phase']) ?? 'prompt',
    chains,
    submittedByPlayerIds: submitted,
    updatedAt: Number(state.updatedAt ?? Date.now()),
  };
};

export const saveRemoteDrawPassState = async (
  roomCode: string,
  state: DrawPassRemoteState,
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

/**
 * Atomic transaction submit so concurrent players never overwrite each other's drawing or prompt.
 */
export const submitRemoteDrawPassEntryTx = async (
  roomCode: string,
  playerId: string,
  entry: ChainEntry,
  deviceId: string
): Promise<void> => {
  await ensureFirebaseAnonymousAuth();
  await runTransaction(getLiveRef(roomCode), (currentRaw) => {
    const current = normalizeRemoteState(currentRaw);
    if (!current) {
      return currentRaw;
    }
    const next = submitRemoteEntry(current, playerId, entry);
    return {
      state: next,
      updatedByDeviceId: deviceId,
      updatedAt: Date.now(),
    };
  });
  await touchRoomActivity(roomCode);
};

export const resetRemoteDrawPassState = async (roomCode: string): Promise<void> => {
  await ensureFirebaseAnonymousAuth();
  await set(getLiveRef(roomCode), null);
  await touchRoomActivity(roomCode);
};

export const subscribeRemoteDrawPassState = (
  roomCode: string,
  onState: (state: DrawPassRemoteState | null) => void,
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
      onState(normalizeRemoteState(snapshot.val()));
    },
    (error) => {
      onError(error.message || 'Erro ao sincronizar Desenha e Passa.');
    }
  );
};
