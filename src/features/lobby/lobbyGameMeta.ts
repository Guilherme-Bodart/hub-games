import { getGamePlugin } from '@/src/features/games/registry';
import type { Locale } from '@/src/i18n';

export type LobbyGameMeta = {
  title: Record<Locale, string>;
  players: {
    min: number;
    max: number;
  };
  supportsOnlineSync: boolean;
};

const DEFAULT_PLAYER_LIMITS = {
  min: 2,
  max: 12,
} as const;

export const getLobbyGameMeta = (gameId: string): LobbyGameMeta | undefined => {
  const plugin = getGamePlugin(gameId);
  if (!plugin) {
    return undefined;
  }

  return {
    title: plugin.manifest.title,
    players: plugin.manifest.players,
    supportsOnlineSync: plugin.manifest.mode !== 'local',
  };
};

export const getLobbyGamePlayerLimits = (gameId: string) =>
  getLobbyGameMeta(gameId)?.players ?? DEFAULT_PLAYER_LIMITS;

export const getLobbyGameTitle = (gameId: string, locale: Locale): string | undefined =>
  getLobbyGameMeta(gameId)?.title[locale];

export const doesLobbyGameSupportOnlineSync = (gameId: string): boolean =>
  getLobbyGameMeta(gameId)?.supportsOnlineSync ?? false;
