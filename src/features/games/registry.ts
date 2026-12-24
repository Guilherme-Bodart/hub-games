import { drawPassPlugin } from '@/src/features/games/draw-pass/plugin';
import { forbiddenWordPlugin } from '@/src/features/games/forbidden-word/plugin';
import { historinhasPlugin } from '@/src/features/games/historinhas/plugin';
import { impostorGamePlugin } from '@/src/features/games/impostor/plugin';
import { redGreenFlagPlugin } from '@/src/features/games/red-green-flag/plugin';
import { sintoniaGamePlugin } from '@/src/features/games/sintonia/plugin';
import { GamePlugin } from '@/src/features/games/types';

const installedGamePlugins: GamePlugin[] = [
  sintoniaGamePlugin,
  impostorGamePlugin,
  redGreenFlagPlugin,
  drawPassPlugin,
  forbiddenWordPlugin,
  historinhasPlugin,
];

const pluginMap = new Map(installedGamePlugins.map((plugin) => [plugin.manifest.id, plugin]));

export const implementedCatalogGames = installedGamePlugins.map((plugin) => plugin.manifest);

export const getGamePlugin = (gameId: string): GamePlugin | undefined => pluginMap.get(gameId);

export const hasGamePlugin = (gameId: string): boolean => pluginMap.has(gameId);
