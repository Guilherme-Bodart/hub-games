import { get, ref, runTransaction, set, update } from 'firebase/database';

import { resolveAllowLocalPlayers } from '@/src/features/lobby/gameSettings';
import {
  MAX_DEVICE_PLAYERS,
  collectUsedAvatarIds,
  countLobbyPlayers,
  createId,
  getDatabaseOrThrow,
  getLobbyMaxPlayers,
  pickRemoteAvatarId,
} from '@/src/features/lobby/realtime/lobbyRealtimeHelpers';
import {
  parseRemoteLobbySnapshot,
  remotePlayerSchema,
} from '@/src/features/lobby/realtime/lobbyRealtimeSchema';
import type { LobbyGameSettings } from '@/src/features/lobby/types';
import { ensureFirebaseAnonymousAuth } from '@/src/integrations/firebase';

export const updateRemoteLobbySettings = async (
  roomCode: string,
  settings: LobbyGameSettings
): Promise<void> => {
  await ensureFirebaseAnonymousAuth();
  const database = getDatabaseOrThrow();
  await update(ref(database, `rooms/${roomCode}/lobby`), {
    settings,
    lastActivityAt: Date.now(),
  });
};

export const updateRemoteLobbyGame = async (
  roomCode: string,
  gameId: string,
  settings: LobbyGameSettings
): Promise<void> => {
  await ensureFirebaseAnonymousAuth();
  const database = getDatabaseOrThrow();
  await update(ref(database, `rooms/${roomCode}/lobby`), {
    gameId,
    settings,
    startAt: null,
    lastActivityAt: Date.now(),
  });
};

export const setRemoteLobbyStartAt = async (
  roomCode: string,
  startAt: number | null
): Promise<void> => {
  await ensureFirebaseAnonymousAuth();
  const database = getDatabaseOrThrow();
  await update(ref(database, `rooms/${roomCode}/lobby`), {
    startAt,
    lastActivityAt: Date.now(),
  });
};

export const addRemotePlayer = async (
  roomCode: string,
  deviceId: string,
  playerName: string
): Promise<void> => {
  await ensureFirebaseAnonymousAuth();
  const database = getDatabaseOrThrow();
  const lobbyRef = ref(database, `rooms/${roomCode}/lobby`);
  const lobbySnapshot = await get(lobbyRef);

  if (!lobbySnapshot.exists()) {
    throw new Error('Room not found.');
  }

  const lobby = parseRemoteLobbySnapshot(lobbySnapshot, { fallbackRoomCode: roomCode });
  const targetDevice = lobby.devices[deviceId];
  const maxPlayers = getLobbyMaxPlayers(lobby);
  const totalPlayersInRoom = countLobbyPlayers(lobby);

  if (!targetDevice) {
    throw new Error('Local device not found in room.');
  }

  const totalPlayersForDevice = Object.keys(targetDevice.players).length;

  if (!resolveAllowLocalPlayers(lobby.settings) && totalPlayersForDevice >= 1) {
    throw new Error('Esta sala está no modo Apenas Online (1 jogador por celular).');
  }

  if (totalPlayersForDevice >= MAX_DEVICE_PLAYERS) {
    throw new Error('Device player limit reached.');
  }

  if (totalPlayersInRoom >= maxPlayers) {
    throw new Error(`Room player limit reached (${maxPlayers}).`);
  }

  const playerId = createId('player');

  await update(lobbyRef, {
    lastActivityAt: Date.now(),
    [`devices/${deviceId}/players/${playerId}`]: {
      id: playerId,
      name: playerName.trim(),
      avatarId: pickRemoteAvatarId(collectUsedAvatarIds(lobby)),
      isReady: true,
      isHost: false,
      deviceId,
    },
  });
};

export const toggleRemotePlayerReady = async (
  roomCode: string,
  deviceId: string,
  playerId: string
): Promise<void> => {
  await ensureFirebaseAnonymousAuth();
  const database = getDatabaseOrThrow();
  const playerRef = ref(
    database,
    `rooms/${roomCode}/lobby/devices/${deviceId}/players/${playerId}`
  );
  const lobbyRef = ref(database, `rooms/${roomCode}/lobby`);

  await runTransaction(playerRef, (currentPlayer) => {
    if (!currentPlayer || typeof currentPlayer !== 'object') {
      return currentPlayer;
    }

    const parsedPlayer = remotePlayerSchema.safeParse(currentPlayer);
    if (!parsedPlayer.success) {
      return currentPlayer;
    }

    return {
      ...parsedPlayer.data,
      isReady: !parsedPlayer.data.isReady,
    };
  });

  await update(lobbyRef, { lastActivityAt: Date.now() });
};

export const removeRemotePlayer = async (
  roomCode: string,
  deviceId: string,
  playerId: string
): Promise<void> => {
  await ensureFirebaseAnonymousAuth();
  const database = getDatabaseOrThrow();
  const playerRef = ref(
    database,
    `rooms/${roomCode}/lobby/devices/${deviceId}/players/${playerId}`
  );
  const playerSnapshot = await get(playerRef);

  if (!playerSnapshot.exists()) {
    return;
  }

  const parsedPlayer = remotePlayerSchema.safeParse(playerSnapshot.val());
  if (!parsedPlayer.success) {
    throw new Error('Invalid remote player payload.');
  }

  if (parsedPlayer.data.isHost) {
    throw new Error('Host player cannot be removed.');
  }

  await set(playerRef, null);
  await update(ref(database, `rooms/${roomCode}/lobby`), {
    lastActivityAt: Date.now(),
  });
};
