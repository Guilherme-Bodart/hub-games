import { DataSnapshot } from 'firebase/database';
import { z } from 'zod';

import { normalizeLobbyGameSettings } from '@/src/features/lobby/gameSettings';
import { normalizeRoomCode } from '@/src/features/lobby/lobbyPersistenceService';
import { HybridLobbyState, LobbyDeviceGroup, LobbyPlayer } from '@/src/features/lobby/types';
import { normalizeAvatarId } from '@/src/shared/avatars';

export const ROOM_CODE_LENGTH = 5;

export const remotePlayerSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  avatarId: z.number().int().min(0),
  isReady: z.boolean(),
  isHost: z.boolean(),
  deviceId: z.string().min(1),
});

export const remoteDeviceSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  ownerUid: z.string().min(1),
  isConnected: z.boolean(),
  lastSeenAt: z.number().optional(),
  players: z.record(z.string(), remotePlayerSchema).default({}),
});

export const remoteLobbySchema = z.object({
  roomCode: z.string().length(ROOM_CODE_LENGTH),
  gameId: z.string().min(1),
  mode: z.literal('remote'),
  settings: z.record(z.string(), z.union([z.string(), z.number(), z.boolean(), z.null()])).default({}),
  members: z.record(z.string(), z.string().min(1)).default({}),
  devices: z.record(z.string(), remoteDeviceSchema).default({}),
  startAt: z.number().int().min(0).nullable().default(null),
});

export type RemoteDevicePayload = z.infer<typeof remoteDeviceSchema>;
export type RemoteLobbySnapshot = z.infer<typeof remoteLobbySchema>;

const isLobbySettingValue = (value: unknown): value is string | number | boolean | null =>
  value === null ||
  typeof value === 'string' ||
  typeof value === 'boolean' ||
  (typeof value === 'number' && Number.isFinite(value));

const toRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};

const coerceRemotePlayerPayload = (
  playerId: string,
  deviceId: string,
  rawPlayer: unknown
): z.infer<typeof remotePlayerSchema> | null => {
  const strictPlayer = remotePlayerSchema.safeParse(rawPlayer);
  if (strictPlayer.success) {
    return strictPlayer.data;
  }

  const record = toRecord(rawPlayer);
  const name = typeof record.name === 'string' ? record.name.trim() : '';
  if (!name) {
    return null;
  }

  const rawAvatar = typeof record.avatarId === 'number' && Number.isFinite(record.avatarId)
    ? record.avatarId
    : 0;

  return {
    id: typeof record.id === 'string' && record.id.trim() ? record.id.trim() : playerId,
    name,
    avatarId: normalizeAvatarId(rawAvatar),
    isReady: typeof record.isReady === 'boolean' ? record.isReady : false,
    isHost: typeof record.isHost === 'boolean' ? record.isHost : false,
    deviceId:
      typeof record.deviceId === 'string' && record.deviceId.trim()
        ? record.deviceId.trim()
        : deviceId,
  };
};

const coerceRemoteDevicePayload = (deviceId: string, rawDevice: unknown): RemoteDevicePayload => {
  const strictDevice = remoteDeviceSchema.safeParse(rawDevice);
  if (strictDevice.success) {
    return strictDevice.data;
  }

  const record = toRecord(rawDevice);
  const rawPlayers = toRecord(record.players);
  const players: Record<string, z.infer<typeof remotePlayerSchema>> = {};

  Object.entries(rawPlayers).forEach(([playerId, rawPlayer]) => {
    const normalized = coerceRemotePlayerPayload(playerId, deviceId, rawPlayer);
    if (normalized) {
      players[playerId] = normalized;
    }
  });

  return {
    id: typeof record.id === 'string' && record.id.trim() ? record.id.trim() : deviceId,
    label: typeof record.label === 'string' && record.label.trim() ? record.label.trim() : 'Dispositivo',
    ownerUid: typeof record.ownerUid === 'string' && record.ownerUid.trim() ? record.ownerUid.trim() : 'anonymous',
    isConnected: typeof record.isConnected === 'boolean' ? record.isConnected : true,
    lastSeenAt:
      typeof record.lastSeenAt === 'number' && Number.isFinite(record.lastSeenAt)
        ? record.lastSeenAt
        : undefined,
    players,
  };
};

const coerceRemoteLobbyPayload = (
  rawLobby: unknown,
  options?: { fallbackRoomCode?: string; fallbackGameId?: string }
): unknown => {
  const record = toRecord(rawLobby);
  const settings: Record<string, string | number | boolean | null> = {};
  Object.entries(toRecord(record.settings)).forEach(([key, value]) => {
    if (isLobbySettingValue(value)) {
      settings[key] = value;
    }
  });

  const members: Record<string, string> = {};
  Object.entries(toRecord(record.members)).forEach(([uid, deviceId]) => {
    if (typeof deviceId === 'string' && deviceId.trim()) {
      members[uid] = deviceId.trim();
    }
  });

  const devices: Record<string, RemoteDevicePayload> = {};
  Object.entries(toRecord(record.devices)).forEach(([deviceId, rawDevice]) => {
    devices[deviceId] = coerceRemoteDevicePayload(deviceId, rawDevice);
  });

  const roomCodeFromPayload =
    typeof record.roomCode === 'string' ? normalizeRoomCode(record.roomCode) : '';
  const fallbackRoomCode = options?.fallbackRoomCode ? normalizeRoomCode(options.fallbackRoomCode) : '';
  const gameIdFromPayload = typeof record.gameId === 'string' ? record.gameId.trim() : '';
  const fallbackGameId = typeof options?.fallbackGameId === 'string' ? options.fallbackGameId.trim() : '';

  return {
    roomCode: roomCodeFromPayload || fallbackRoomCode,
    gameId: gameIdFromPayload || fallbackGameId,
    mode: 'remote',
    settings,
    members,
    devices,
    startAt:
      typeof record.startAt === 'number' && Number.isFinite(record.startAt)
        ? Math.max(0, Math.floor(record.startAt))
        : null,
  };
};

export const parseRemoteLobbySnapshot = (
  snapshot: DataSnapshot,
  options?: { fallbackRoomCode?: string; fallbackGameId?: string }
): RemoteLobbySnapshot => {
  const strict = remoteLobbySchema.safeParse(snapshot.val());
  if (strict.success) {
    return strict.data;
  }

  const reparsed = remoteLobbySchema.safeParse(coerceRemoteLobbyPayload(snapshot.val(), options));
  if (!reparsed.success) {
    throw new Error('Dados da sala estão incompletos no Firebase.');
  }

  return reparsed.data;
};

const extractPlayerOrder = (playerId: string): number => {
  const segments = playerId.split('-');
  if (segments.length >= 3) {
    const parsed = Number.parseInt(segments[1], 36);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }
  return Number.MAX_SAFE_INTEGER;
};

const sortPlayers = (players: LobbyPlayer[]): LobbyPlayer[] =>
  [...players].sort((left, right) => {
    if (left.isHost !== right.isHost) {
      return left.isHost ? -1 : 1;
    }
    const orderDiff = extractPlayerOrder(left.id) - extractPlayerOrder(right.id);
    return orderDiff !== 0 ? orderDiff : left.id.localeCompare(right.id);
  });

export const mapSnapshotToLobbyState = (
  snapshot: RemoteLobbySnapshot,
  localDeviceId: string
): HybridLobbyState => {
  const totalPlayers = Object.values(snapshot.devices).reduce(
    (sum, device) => sum + Object.keys(device.players).length,
    0
  );

  const devices: LobbyDeviceGroup[] = Object.values(snapshot.devices).map((device) => ({
    id: device.id,
    label: device.label,
    isLocalDevice: device.id === localDeviceId,
    isConnected: device.isConnected,
    players: sortPlayers(Object.values(device.players)),
  }));

  devices.sort((left, right) => {
    if (left.isLocalDevice !== right.isLocalDevice) {
      return left.isLocalDevice ? -1 : 1;
    }
    if (left.isConnected !== right.isConnected) {
      return left.isConnected ? -1 : 1;
    }
    return left.label.localeCompare(right.label);
  });

  const selectedDeviceId = devices.some((device) => device.id === localDeviceId)
    ? localDeviceId
    : devices[0]?.id || localDeviceId;

  return {
    roomCode: snapshot.roomCode,
    gameId: snapshot.gameId,
    mode: 'remote',
    gameSettings: normalizeLobbyGameSettings(snapshot.gameId, snapshot.settings, totalPlayers),
    devices,
    selectedDeviceId,
    startAt: snapshot.startAt,
  };
};
