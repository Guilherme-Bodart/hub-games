import { Database } from 'firebase/database';

import {
  getDefaultLobbyGameSettings,
  normalizeLobbyGameSettings,
  resolveImpostorRoundTargetPlayers,
} from '@/src/features/lobby/gameSettings';
import { mapRealtimeMessage } from '@/src/features/lobby/lobbyErrorMap';
import { getLobbyGamePlayerLimits } from '@/src/features/lobby/lobbyGameMeta';
import type { RemoteLobbySnapshot } from '@/src/features/lobby/realtime/lobbyRealtimeSchema';
import type { LobbyGameSettings } from '@/src/features/lobby/types';
import { getFirebaseServices } from '@/src/integrations/firebase';
import { AVATAR_ASSET_TOTAL, normalizeAvatarId } from '@/src/shared/avatars';

export const MAX_ROOM_CODE_ATTEMPTS = 28;
export const MAX_DEVICE_PLAYERS = 12;
const ROOM_IDLE_TTL_MS = 30 * 60 * 1000;

export const getDatabaseOrThrow = (): Database => {
  const services = getFirebaseServices();
  if (!services.database || services.error) {
    throw new Error(
      services.error || 'Realtime Database unavailable. Check EXPO_PUBLIC_FIREBASE_DATABASE_URL.'
    );
  }
  return services.database;
};

export const isPermissionDeniedError = (error: unknown): boolean => {
  if (typeof error !== 'object' || !error || !('code' in error)) {
    return false;
  }
  const code = String((error as { code?: string }).code);
  return code === 'PERMISSION_DENIED' || code === 'database/permission-denied';
};

export const toFirebaseError = (fallbackMessage: string, error: unknown): Error => {
  const rawMessage = error instanceof Error && error.message ? error.message : fallbackMessage;
  return new Error(mapRealtimeMessage(rawMessage, fallbackMessage));
};

export const createId = (prefix: string): string =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;

export const getRoomIdleCutoff = (): number => Date.now() - ROOM_IDLE_TTL_MS;

export const collectUsedAvatarIds = (lobby: RemoteLobbySnapshot): Set<number> => {
  const used = new Set<number>();
  Object.values(lobby.devices).forEach((device) => {
    Object.values(device.players).forEach((player) => {
      used.add(player.avatarId);
    });
  });
  return used;
};

export const pickRemoteAvatarId = (
  usedAvatarIds: Set<number>,
  preferredAvatarId?: number,
  random: () => number = Math.random
): number => {
  if (typeof preferredAvatarId === 'number' && Number.isFinite(preferredAvatarId)) {
    const normalized = normalizeAvatarId(preferredAvatarId);
    if (!usedAvatarIds.has(normalized)) {
      return normalized;
    }
  }

  const available: number[] = [];
  for (let avatarId = 0; avatarId < AVATAR_ASSET_TOTAL; avatarId += 1) {
    if (!usedAvatarIds.has(avatarId)) {
      available.push(avatarId);
    }
  }

  if (available.length === 0) {
    return Math.floor(random() * AVATAR_ASSET_TOTAL);
  }

  return available[Math.floor(random() * available.length)];
};

export const countLobbyPlayers = (lobby: RemoteLobbySnapshot): number =>
  Object.values(lobby.devices).reduce(
    (total, device) => total + Object.keys(device.players).length,
    0
  );

export const getLobbyMaxPlayers = (lobby: RemoteLobbySnapshot): number => {
  const gameMax = getLobbyGamePlayerLimits(lobby.gameId).max;
  if (lobby.gameId !== 'impostor-neon') {
    return gameMax;
  }
  const configured = resolveImpostorRoundTargetPlayers(
    normalizeLobbyGameSettings(lobby.gameId, lobby.settings, countLobbyPlayers(lobby))
  );
  return Math.min(gameMax, configured);
};

export const resolveInitialRoomSettings = (gameId: string): LobbyGameSettings =>
  normalizeLobbyGameSettings(gameId, getDefaultLobbyGameSettings(gameId, 1), 1);
