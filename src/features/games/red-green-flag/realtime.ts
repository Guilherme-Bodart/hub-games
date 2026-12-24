import { onValue, ref, runTransaction, set, update } from 'firebase/database';

import {
  CandidateSubmission,
  RedGreenFlagRemoteState,
} from '@/src/features/games/red-green-flag/types/redGreenFlag.types';
import { ensureFirebaseAnonymousAuth, getFirebaseServices } from '@/src/integrations/firebase';

const getDatabaseOrThrow = () => {
  const services = getFirebaseServices();
  if (!services.database || services.error) {
    throw new Error(services.error || 'Realtime Database unavailable.');
  }
  return services.database;
};

const getLiveRef = (roomCode: string) =>
  ref(getDatabaseOrThrow(), `rooms/${roomCode}/games/red-green-flag/live`);

const touchRoomActivity = async (roomCode: string): Promise<void> => {
  await update(ref(getDatabaseOrThrow(), `rooms/${roomCode}/lobby`), {
    lastActivityAt: Date.now(),
  });
};

const normalizeState = (raw: unknown): RedGreenFlagRemoteState | null => {
  if (!raw || typeof raw !== 'object') return null;
  const root = raw as Record<string, unknown>;
  const state = (root.state ?? root) as Record<string, unknown>;
  if (!state || typeof state.roundId !== 'string' || !Array.isArray(state.players)) {
    return null;
  }

  const rawSubs = state.submissions;
  const submissions = Array.isArray(rawSubs)
    ? (rawSubs as CandidateSubmission[])
    : rawSubs && typeof rawSubs === 'object'
      ? (Object.values(rawSubs) as CandidateSubmission[])
      : [];

  return {
    roundId: state.roundId,
    category: (state.category as RedGreenFlagRemoteState['category']) ?? 'all',
    players: state.players as RedGreenFlagRemoteState['players'],
    singleIndex: Number(state.singleIndex ?? 0),
    phase: (state.phase as RedGreenFlagRemoteState['phase']) ?? 'building',
    submissions,
    winningCupidId: typeof state.winningCupidId === 'string' ? state.winningCupidId : null,
    updatedAt: Number(state.updatedAt ?? Date.now()),
  };
};

export const saveRemoteFlagState = async (
  roomCode: string,
  state: RedGreenFlagRemoteState,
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

export const submitRemoteCandidateTx = async (
  roomCode: string,
  submission: CandidateSubmission,
  deviceId: string
): Promise<void> => {
  await ensureFirebaseAnonymousAuth();
  await runTransaction(getLiveRef(roomCode), (raw) => {
    const current = normalizeState(raw);
    if (!current || current.phase !== 'building') return raw;

    const alreadySubmitted = current.submissions.some(
      (item) => item.cupidId === submission.cupidId
    );
    if (alreadySubmitted) return raw;

    const single = current.players[current.singleIndex % Math.max(current.players.length, 1)];
    const cupidCount = current.players.filter((p) => p.id !== single?.id).length;
    const nextSubs = [...current.submissions, submission];
    const allDone = nextSubs.length >= cupidCount;

    return {
      state: {
        ...current,
        submissions: nextSubs,
        phase: allDone ? 'pitching' : 'building',
        updatedAt: Date.now(),
      },
      updatedByDeviceId: deviceId,
      updatedAt: Date.now(),
    };
  });
  await touchRoomActivity(roomCode);
};

export const mutateRemoteFlagStateTx = async (
  roomCode: string,
  updater: (current: RedGreenFlagRemoteState) => RedGreenFlagRemoteState,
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

export const resetRemoteFlagState = async (roomCode: string): Promise<void> => {
  await ensureFirebaseAnonymousAuth();
  await set(getLiveRef(roomCode), null);
  await touchRoomActivity(roomCode);
};

export const subscribeRemoteFlagState = (
  roomCode: string,
  onState: (state: RedGreenFlagRemoteState | null) => void,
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
      onError(error.message || 'Erro ao sincronizar Red/Green Flag.');
    }
  );
};
