import {
  get,
  onDisconnect,
  onValue,
  ref,
  serverTimestamp,
  set,
  update,
} from 'firebase/database';

import { normalizeRoomCode } from '@/src/features/lobby/lobbyPersistenceService';
import { createRoomCode } from '@/src/features/lobby/lobbySessionUtils';
import {
  MAX_ROOM_CODE_ATTEMPTS,
  collectUsedAvatarIds,
  countLobbyPlayers,
  createId,
  getDatabaseOrThrow,
  getLobbyMaxPlayers,
  getRoomIdleCutoff,
  isPermissionDeniedError,
  pickRemoteAvatarId,
  resolveInitialRoomSettings,
  toFirebaseError,
} from '@/src/features/lobby/realtime/lobbyRealtimeHelpers';
import {
  mapSnapshotToLobbyState,
  parseRemoteLobbySnapshot,
  type RemoteDevicePayload,
  type RemoteLobbySnapshot,
} from '@/src/features/lobby/realtime/lobbyRealtimeSchema';
import type { HybridLobbyState } from '@/src/features/lobby/types';
import { ensureFirebaseAnonymousAuth } from '@/src/integrations/firebase';

export type RemoteIdentity = {
  playerName: string;
  deviceLabel: string;
  preferredAvatarId?: number;
};

export type CreateRemoteRoomParams = RemoteIdentity & {
  gameId: string;
};

export type JoinRemoteRoomParams = RemoteIdentity & {
  roomCode: string;
};

export type RemoteRoomHandle = {
  roomCode: string;
  deviceId: string;
};

export type SubscribeRemoteLobbyParams = {
  roomCode: string;
  localDeviceId: string;
  onLobby: (lobby: HybridLobbyState) => void;
  onError: (message: string) => void;
};

const buildRemoteDevice = (
  lobby: RemoteLobbySnapshot,
  identity: RemoteIdentity,
  ownerUid: string,
  isHostDevice: boolean
): { deviceId: string; devicePayload: RemoteDevicePayload } => {
  const deviceId = createId('device');
  const playerId = createId('player');
  const avatarId = pickRemoteAvatarId(collectUsedAvatarIds(lobby), identity.preferredAvatarId);

  return {
    deviceId,
    devicePayload: {
      id: deviceId,
      label: identity.deviceLabel.trim(),
      ownerUid,
      isConnected: true,
      lastSeenAt: Date.now(),
      players: {
        [playerId]: {
          id: playerId,
          name: identity.playerName.trim(),
          avatarId,
          isReady: isHostDevice,
          isHost: isHostDevice,
          deviceId,
        },
      },
    },
  };
};

export const createRemoteRoom = async (
  params: CreateRemoteRoomParams
): Promise<RemoteRoomHandle> => {
  const ownerUid = await ensureFirebaseAnonymousAuth();
  const database = getDatabaseOrThrow();

  for (let attempt = 0; attempt < MAX_ROOM_CODE_ATTEMPTS; attempt += 1) {
    const roomCode = createRoomCode();
    const deviceId = createId('device');
    const playerId = createId('player');
    const now = Date.now();

    const initialRoomPayload = {
      lobby: {
        roomCode,
        gameId: params.gameId,
        mode: 'remote' as const,
        settings: resolveInitialRoomSettings(params.gameId),
        startAt: null,
        lastActivityAt: now,
        members: { [ownerUid]: deviceId },
        devices: {
          [deviceId]: {
            id: deviceId,
            label: params.deviceLabel.trim(),
            ownerUid,
            isConnected: true,
            lastSeenAt: now,
            players: {
              [playerId]: {
                id: playerId,
                name: params.playerName.trim(),
                avatarId: pickRemoteAvatarId(new Set<number>(), params.preferredAvatarId),
                isReady: true,
                isHost: true,
                deviceId,
              },
            },
          },
        },
      },
      games: {},
      createdAt: now,
    };

    try {
      await set(ref(database, `rooms/${roomCode}`), initialRoomPayload);
      return { roomCode, deviceId };
    } catch (error) {
      if (isPermissionDeniedError(error)) {
        continue;
      }
      throw toFirebaseError('Unable to create remote room right now.', error);
    }
  }

  throw new Error('Unable to create a unique room right now.');
};

export const joinRemoteRoom = async (
  params: JoinRemoteRoomParams
): Promise<RemoteRoomHandle> => {
  const ownerUid = await ensureFirebaseAnonymousAuth();
  const database = getDatabaseOrThrow();
  const roomCode = normalizeRoomCode(params.roomCode);
  const lobbyRef = ref(database, `rooms/${roomCode}/lobby`);
  let preflightSnapshot;

  try {
    preflightSnapshot = await get(lobbyRef);
  } catch (error) {
    if (isPermissionDeniedError(error)) {
      throw new Error('Permission denied while checking this room. Verify deployed Firebase rules.');
    }
    throw toFirebaseError('Unable to verify room before joining.', error);
  }

  if (!preflightSnapshot.exists()) {
    throw new Error('Room not found for this code.');
  }

  const lobby = parseRemoteLobbySnapshot(preflightSnapshot, { fallbackRoomCode: roomCode });
  const lastActivity =
    typeof preflightSnapshot.child('lastActivityAt').val() === 'number'
      ? Number(preflightSnapshot.child('lastActivityAt').val())
      : 0;

  if (lastActivity > 0 && lastActivity < getRoomIdleCutoff()) {
    throw new Error('Room expired due to inactivity.');
  }

  const existingDeviceId = lobby.members[ownerUid];
  const existingDevice =
    (existingDeviceId && lobby.devices[existingDeviceId]) ||
    Object.values(lobby.devices).find((device) => device.ownerUid === ownerUid);
  const maxPlayers = getLobbyMaxPlayers(lobby);
  const totalPlayers = countLobbyPlayers(lobby);
  const now = Date.now();

  if (existingDevice) {
    const updates: Record<string, unknown> = {
      [`members/${ownerUid}`]: existingDevice.id,
      [`devices/${existingDevice.id}/label`]: params.deviceLabel.trim(),
      [`devices/${existingDevice.id}/isConnected`]: true,
      [`devices/${existingDevice.id}/lastSeenAt`]: now,
      [`devices/${existingDevice.id}/ownerUid`]: ownerUid,
      lastActivityAt: now,
    };

    if (Object.keys(existingDevice.players).length === 0) {
      if (totalPlayers >= maxPlayers) {
        throw new Error(`Room player limit reached (${maxPlayers}).`);
      }
      const newPlayerId = createId('player');
      updates[`devices/${existingDevice.id}/players/${newPlayerId}`] = {
        id: newPlayerId,
        name: params.playerName.trim(),
        avatarId: pickRemoteAvatarId(collectUsedAvatarIds(lobby), params.preferredAvatarId),
        isReady: false,
        isHost: false,
        deviceId: existingDevice.id,
      };
    }

    try {
      await update(lobbyRef, updates);
    } catch (error) {
      if (isPermissionDeniedError(error)) {
        throw new Error('Permission denied while joining this room. Verify deployed Firebase rules.');
      }
      throw toFirebaseError('Unable to join room right now.', error);
    }

    return { roomCode, deviceId: existingDevice.id };
  }

  if (totalPlayers >= maxPlayers) {
    throw new Error(`Room player limit reached (${maxPlayers}).`);
  }

  const { deviceId, devicePayload } = buildRemoteDevice(lobby, params, ownerUid, false);
  try {
    await update(lobbyRef, {
      [`members/${ownerUid}`]: deviceId,
      [`devices/${deviceId}`]: devicePayload,
      lastActivityAt: now,
    });
  } catch (error) {
    if (isPermissionDeniedError(error)) {
      throw new Error('Permission denied while joining this room. Verify deployed Firebase rules.');
    }
    throw toFirebaseError('Unable to join room right now.', error);
  }

  return { roomCode, deviceId };
};

export const setDevicePresence = (roomCode: string, deviceId: string): (() => void) => {
  const database = getDatabaseOrThrow();
  const connectedRef = ref(database, '.info/connected');
  const deviceBaseRef = ref(database, `rooms/${roomCode}/lobby/devices/${deviceId}`);
  const deviceConnectedRef = ref(database, `rooms/${roomCode}/lobby/devices/${deviceId}/isConnected`);
  const lastSeenAtRef = ref(database, `rooms/${roomCode}/lobby/devices/${deviceId}/lastSeenAt`);
  const lobbyRef = ref(database, `rooms/${roomCode}/lobby`);

  const unsubscribe = onValue(connectedRef, (snapshot) => {
    if (snapshot.val() !== true) {
      return;
    }

    void onDisconnect(deviceConnectedRef).set(false).catch(() => undefined);
    void onDisconnect(lastSeenAtRef).set(serverTimestamp()).catch(() => undefined);
    void update(deviceBaseRef, { isConnected: true, lastSeenAt: Date.now() }).catch(() => undefined);
    void update(lobbyRef, { lastActivityAt: Date.now() }).catch(() => undefined);
  });

  return () => {
    unsubscribe();
    void update(deviceBaseRef, { isConnected: false, lastSeenAt: Date.now() }).catch(() => undefined);
    void update(lobbyRef, { lastActivityAt: Date.now() }).catch(() => undefined);
  };
};

export const subscribeRemoteLobby = ({
  roomCode,
  localDeviceId,
  onLobby,
  onError,
}: SubscribeRemoteLobbyParams): (() => void) => {
  const database = getDatabaseOrThrow();
  const lobbyRef = ref(database, `rooms/${roomCode}/lobby`);
  let lastSnapshot: RemoteLobbySnapshot | null = null;

  return onValue(
    lobbyRef,
    (snapshot) => {
      if (!snapshot.exists()) {
        onError('Room closed or unavailable.');
        return;
      }

      try {
        const parsedLobby = parseRemoteLobbySnapshot(snapshot, {
          fallbackRoomCode: roomCode,
          fallbackGameId: lastSnapshot?.gameId,
        });
        lastSnapshot = parsedLobby;
        onLobby(mapSnapshotToLobbyState(parsedLobby, localDeviceId));
      } catch (error) {
        if (lastSnapshot) {
          onLobby(mapSnapshotToLobbyState(lastSnapshot, localDeviceId));
          return;
        }
        onError(toFirebaseError('Falha ao ler dados da sala remota.', error).message);
      }
    },
    (error) => {
      onError(toFirebaseError('Sincronização da sala instável. Tentando reconectar.', error).message);
    }
  );
};
