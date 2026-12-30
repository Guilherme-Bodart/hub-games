import { FlagCategoryId } from '@/src/features/games/red-green-flag/content';
import {
  FlagPlayer,
  RedGreenFlagRemoteState,
} from '@/src/features/games/red-green-flag/types/redGreenFlag.types';
import { GameRuntimeScreenProps } from '@/src/features/games/types';

export const shuffleFlagItems = <T,>(items: T[]): T[] => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

export const createInitialFlagState = (
  players: FlagPlayer[],
  category: FlagCategoryId = 'all',
  singleIndex = 0
): RedGreenFlagRemoteState => ({
  roundId: `rgf-${Date.now()}`,
  category,
  players,
  singleIndex,
  phase: 'building',
  submissions: [],
  winningCupidId: null,
  updatedAt: Date.now(),
});

export const extractFlagPlayers = (
  lobby: GameRuntimeScreenProps['lobby'],
  isRemote: boolean
): FlagPlayer[] =>
  (isRemote ? lobby.devices.filter((d) => d.isConnected) : lobby.devices).flatMap((device) =>
    device.players.map((p) => ({
      id: p.id,
      name: p.name,
      avatarId: p.avatarId,
      deviceId: device.id,
      isHost: p.isHost,
    }))
  );
