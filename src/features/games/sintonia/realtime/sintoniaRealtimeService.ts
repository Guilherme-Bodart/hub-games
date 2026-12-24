import { get, onValue, ref, set, update } from 'firebase/database';
import { z } from 'zod';

import { createDevicesReadyMap, createHiddenRevealMap } from '@/src/features/games/sintonia/logic';
import {
  liveSchema,
  mapRoundToSession,
  mapSessionToRound,
  sessionSchema,
  type SintoniaRealtimeState,
} from '@/src/features/games/sintonia/realtime/sintoniaRealtimeSchema';
import {
  SintoniaPhase,
  SintoniaRevealFeedback,
  SintoniaRound,
  SintoniaRoundResult,
} from '@/src/features/games/sintonia/types';
import { mapRealtimeMessage } from '@/src/features/lobby/lobbyErrorMap';
import { executeWithRetry } from '@/src/features/lobby/lobbyRetry';
import { ensureFirebaseAnonymousAuth, getFirebaseServices } from '@/src/integrations/firebase';

export type SubscribeSintoniaParams = {
  roomCode: string;
  localDeviceId: string;
  onState: (state: SintoniaRealtimeState | null) => void;
  onError: (message: string) => void;
};

const getDatabaseOrThrow = () => {
  const services = getFirebaseServices();
  if (!services.database || services.error) {
    throw new Error(
      services.error || 'Realtime Database indisponível. Verifique EXPO_PUBLIC_FIREBASE_DATABASE_URL.'
    );
  }
  return services.database;
};

const touchRoomActivity = async (roomCode: string): Promise<void> => {
  const database = getDatabaseOrThrow();
  await update(ref(database, `rooms/${roomCode}/lobby`), { lastActivityAt: Date.now() });
};

const updateLiveNode = async (
  roomCode: string,
  payload: Record<string, unknown>,
  deviceId: string,
  fallbackMessage: string
): Promise<void> => {
  await ensureFirebaseAnonymousAuth();
  const database = getDatabaseOrThrow();
  await executeWithRetry(
    () =>
      update(ref(database, `rooms/${roomCode}/games/sintonia/live`), {
        ...payload,
        updatedAt: Date.now(),
        updatedByDeviceId: deviceId,
      }),
    { fallbackMessage }
  );
  void touchRoomActivity(roomCode).catch(() => undefined);
};

export const initializeRemoteSintoniaRound = async (
  roomCode: string,
  round: SintoniaRound,
  ownerDeviceId: string,
  streak = 0
): Promise<void> => {
  await ensureFirebaseAnonymousAuth();
  const database = getDatabaseOrThrow();
  const session = mapRoundToSession(round);
  const live = {
    roundId: round.id,
    phase: 'secrets' as const,
    roundResult: 'pending' as const,
    orderedPlayerIds: round.initialOrder,
    revealedById: createHiddenRevealMap(round.players),
    revealedCount: 0,
    devicesReadyById: createDevicesReadyMap(round.players),
    streak,
    updatedAt: Date.now(),
    updatedByDeviceId: ownerDeviceId,
  };

  await executeWithRetry(
    () => update(ref(database, `rooms/${roomCode}/games/sintonia`), { session, live }),
    { fallbackMessage: 'Falha ao iniciar rodada remota da Sintonia.' }
  );
  void touchRoomActivity(roomCode).catch(() => undefined);
};

export const updateRemoteSintoniaTheme = async (
  roomCode: string,
  theme: string,
  themeScaleLow: string,
  themeScaleHigh: string,
  deviceId: string
): Promise<void> => {
  await ensureFirebaseAnonymousAuth();
  const database = getDatabaseOrThrow();
  await executeWithRetry(
    () =>
      update(ref(database, `rooms/${roomCode}/games/sintonia/session`), {
        theme,
        themeScaleLow,
        themeScaleHigh,
      }),
    { fallbackMessage: 'Falha ao trocar tema da Sintonia.' }
  );
  await updateLiveNode(roomCode, {}, deviceId, 'Falha ao registrar troca de tema.');
};

export const subscribeRemoteSintoniaState = ({
  roomCode,
  localDeviceId,
  onState,
  onError,
}: SubscribeSintoniaParams): (() => void) => {
  const database = getDatabaseOrThrow();
  const sessionRef = ref(database, `rooms/${roomCode}/games/sintonia/session`);
  const liveRef = ref(database, `rooms/${roomCode}/games/sintonia/live`);

  let session: z.infer<typeof sessionSchema> | null = null;
  let cachedRound: SintoniaRound | null = null;
  let live: z.infer<typeof liveSchema> | null = null;
  let hasReceivedSession = false;
  let hasReceivedLive = false;

  const emitIfReady = (): void => {
    if (!hasReceivedSession || !hasReceivedLive) {
      return;
    }
    if (!session || !cachedRound || !live) {
      onState(null);
      return;
    }
    if (session.roundId !== live.roundId) {
      return;
    }
    onState({
      round: cachedRound,
      phase: live.phase,
      roundResult: live.roundResult,
      orderedPlayerIds: live.orderedPlayerIds,
      revealedById: live.revealedById,
      revealedCount: live.revealedCount,
      devicesReadyById: live.devicesReadyById,
      streak: live.streak,
      updatedByDeviceId: live.updatedByDeviceId,
    });
  };

  const unsubscribeSession = onValue(
    sessionRef,
    (snapshot) => {
      hasReceivedSession = true;
      if (!snapshot.exists()) {
        session = null;
        cachedRound = null;
        emitIfReady();
        return;
      }
      const parsed = sessionSchema.safeParse(snapshot.val());
      if (!parsed.success) {
        if (!session) {
          onError('Sessão Sintonia inválida no Firebase.');
        }
        return;
      }
      session = parsed.data;
      cachedRound = mapSessionToRound(session, localDeviceId);
      emitIfReady();
    },
    (error) => {
      onError(mapRealtimeMessage(error.message || '', 'Falha ao sincronizar sessão da Sintonia.'));
    }
  );

  const unsubscribeLive = onValue(
    liveRef,
    (snapshot) => {
      hasReceivedLive = true;
      if (!snapshot.exists()) {
        live = null;
        emitIfReady();
        return;
      }
      const parsed = liveSchema.safeParse(snapshot.val());
      if (!parsed.success) {
        if (!live) {
          onError('Estado em tempo real da Sintonia inválido.');
        }
        return;
      }
      live = parsed.data;
      emitIfReady();
    },
    (error) => {
      onError(mapRealtimeMessage(error.message || '', 'Falha ao sincronizar estado Sintonia.'));
    }
  );

  return () => {
    unsubscribeSession();
    unsubscribeLive();
  };
};

export const remoteSintoniaStateExists = async (roomCode: string): Promise<boolean> => {
  await ensureFirebaseAnonymousAuth();
  const database = getDatabaseOrThrow();
  const snapshot = await executeWithRetry(
    () => get(ref(database, `rooms/${roomCode}/games/sintonia/session`)),
    { fallbackMessage: 'Falha ao verificar estado remoto da Sintonia.' }
  );
  return snapshot.exists();
};

export const setRemoteSintoniaPhase = (roomCode: string, phase: SintoniaPhase, deviceId: string) =>
  updateLiveNode(roomCode, { phase }, deviceId, 'Falha ao sincronizar fase da Sintonia.');

export const setRemoteSintoniaOrder = (
  roomCode: string,
  orderedPlayerIds: string[],
  deviceId: string
) =>
  updateLiveNode(roomCode, { orderedPlayerIds }, deviceId, 'Falha ao sincronizar ordem da Sintonia.');

export const setRemoteSintoniaDeviceReady = (
  roomCode: string,
  readyDeviceId: string,
  ready: boolean,
  actorDeviceId: string
) =>
  updateLiveNode(
    roomCode,
    { [`devicesReadyById/${readyDeviceId}`]: ready },
    actorDeviceId,
    'Falha ao sincronizar prontidão do dispositivo.'
  );

export const startRemoteSintoniaReveal = (
  roomCode: string,
  revealedById: Record<string, SintoniaRevealFeedback>,
  deviceId: string
) =>
  updateLiveNode(
    roomCode,
    { phase: 'revealing', roundResult: 'pending', revealedById, revealedCount: 0 },
    deviceId,
    'Falha ao iniciar revelação remota na Sintonia.'
  );

export const applyRemoteSintoniaRevealStep = (
  roomCode: string,
  playerId: string,
  feedback: SintoniaRevealFeedback,
  revealedCount: number,
  deviceId: string
) =>
  updateLiveNode(
    roomCode,
    { [`revealedById/${playerId}`]: feedback, revealedCount },
    deviceId,
    'Falha ao sincronizar etapa de revelação da Sintonia.'
  );

export const finishRemoteSintoniaRound = (
  roomCode: string,
  roundResult: SintoniaRoundResult,
  deviceId: string,
  nextStreak = 0
) =>
  updateLiveNode(
    roomCode,
    { phase: 'finished', roundResult, streak: nextStreak },
    deviceId,
    'Falha ao finalizar rodada remota da Sintonia.'
  );

export const clearRemoteSintoniaState = async (roomCode: string): Promise<void> => {
  await ensureFirebaseAnonymousAuth();
  const database = getDatabaseOrThrow();
  await executeWithRetry(
    () => set(ref(database, `rooms/${roomCode}/games/sintonia`), null),
    { fallbackMessage: 'Falha ao limpar estado remoto da Sintonia.' }
  );
  void touchRoomActivity(roomCode).catch(() => undefined);
};
