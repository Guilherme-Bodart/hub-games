import { get, onValue, ref, set, update } from 'firebase/database';

import { parseRemoteImpostorRound } from '@/src/features/games/impostor/realtimeSchema';
import { runWithRetry, toFirebaseError } from '@/src/features/games/impostor/realtimeUtils';
import { ImpostorRound } from '@/src/features/games/impostor/types';
import { ensureFirebaseAnonymousAuth, getFirebaseServices } from '@/src/integrations/firebase';

type SubscribeRemoteImpostorStateParams = {
  roomCode: string;
  onState: (round: ImpostorRound | null) => void;
  onError: (message: string) => void;
};

const getDatabaseOrThrow = () => {
  const services = getFirebaseServices();

  if (!services.database || services.error) {
    throw new Error(
      services.error || 'Realtime Database unavailable. Check EXPO_PUBLIC_FIREBASE_DATABASE_URL.'
    );
  }

  return services.database;
};

const getLiveRef = (roomCode: string) =>
  ref(getDatabaseOrThrow(), `rooms/${roomCode}/games/impostor-neon/live`);

const touchRoomActivity = async (roomCode: string): Promise<void> => {
  await update(ref(getDatabaseOrThrow(), `rooms/${roomCode}/lobby`), {
    lastActivityAt: Date.now(),
  });
};

export const remoteImpostorStateExists = async (roomCode: string): Promise<boolean> => {
  await ensureFirebaseAnonymousAuth();
  const snapshot = await runWithRetry(
    () => get(getLiveRef(roomCode)),
    'Falha ao verificar estado remoto de Impostor.'
  );
  return snapshot.exists();
};

export const initializeRemoteImpostorRound = async (
  roomCode: string,
  round: ImpostorRound,
  deviceId: string
): Promise<void> => {
  await ensureFirebaseAnonymousAuth();
  await runWithRetry(
    () =>
      set(getLiveRef(roomCode), {
        round,
        updatedByDeviceId: deviceId,
        updatedAt: Date.now(),
      }),
    'Falha ao iniciar rodada remota de Impostor.'
  );
  await runWithRetry(() => touchRoomActivity(roomCode), 'Falha ao registrar atividade da sala.');
};

export const updateRemoteImpostorRound = async (
  roomCode: string,
  round: ImpostorRound,
  deviceId: string
): Promise<void> => {
  await ensureFirebaseAnonymousAuth();
  await runWithRetry(
    () =>
      set(getLiveRef(roomCode), {
        round,
        updatedByDeviceId: deviceId,
        updatedAt: Date.now(),
      }),
    'Falha ao sincronizar rodada remota de Impostor.'
  );
  await runWithRetry(() => touchRoomActivity(roomCode), 'Falha ao registrar atividade da sala.');
};

export const resetRemoteImpostorRound = async (roomCode: string): Promise<void> => {
  await ensureFirebaseAnonymousAuth();
  await runWithRetry(
    () => set(getLiveRef(roomCode), null),
    'Falha ao limpar rodada remota de Impostor.'
  );
  await runWithRetry(() => touchRoomActivity(roomCode), 'Falha ao registrar atividade da sala.');
};

export const subscribeRemoteImpostorState = ({
  roomCode,
  onState,
  onError,
}: SubscribeRemoteImpostorStateParams): (() => void) => {
  const liveRef = getLiveRef(roomCode);
  let lastRound: ImpostorRound | null = null;

  return onValue(
    liveRef,
    (snapshot) => {
      if (!snapshot.exists()) {
        lastRound = null;
        onState(null);
        return;
      }

      const parsedRound = parseRemoteImpostorRound(snapshot.val(), lastRound);

      if (!parsedRound) {
        if (lastRound) {
          onState(lastRound);
          return;
        }

        onError('Estado remoto incompleto no Impostor.');
        return;
      }

      lastRound = parsedRound;
      onState(parsedRound);
    },
    (error) => {
      onError(toFirebaseError('Sincronização remota de Impostor instável.', error).message);
    }
  );
};
