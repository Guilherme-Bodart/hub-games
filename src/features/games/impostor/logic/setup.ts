import { pickImpostorPromptEntry } from '@/src/features/games/impostor/content';
import { clamp, hasSameOrder, shuffle } from '@/src/features/games/impostor/logic/utils';
import { ImpostorRound, ImpostorRoundPlayer } from '@/src/features/games/impostor/types';
import { HybridLobbyState } from '@/src/features/lobby';
import {
  resolveImpostorClueTurnSeconds,
  resolveImpostorContentMode,
  resolveImpostorCount,
  resolveImpostorRoundTargetPlayers,
} from '@/src/features/lobby/gameSettings';
import { Locale } from '@/src/i18n';

export type CreateImpostorRoundParams = {
  lobby: HybridLobbyState;
  locale: Locale;
  previousTurnOrder?: string[];
  excludePromptIds?: string[];
  random?: () => number;
};

const collectEligiblePlayers = (lobby: HybridLobbyState): ImpostorRoundPlayer[] => {
  const sourceDevices =
    lobby.mode === 'local'
      ? lobby.devices.filter((device) => device.isLocalDevice)
      : lobby.devices.filter((device) => device.isConnected);

  return sourceDevices
    .flatMap((device) =>
      device.players
        .filter((player) => player.isReady)
        .map((player) => ({
          id: player.id,
          name: player.name,
          avatarId: player.avatarId,
          isHost: player.isHost,
          isLocalDevice: device.isLocalDevice,
          deviceId: device.id,
          isImpostor: false,
        }))
    )
    .sort((left, right) => {
      if (left.isHost !== right.isHost) {
        return left.isHost ? -1 : 1;
      }

      return left.name.localeCompare(right.name);
    });
};

const applyImpostors = (
  players: ImpostorRoundPlayer[],
  impostorCount: number,
  random: () => number
): ImpostorRoundPlayer[] => {
  const shuffledIds = shuffle(
    players.map((player) => player.id),
    random
  ).slice(0, impostorCount);
  const impostorIdSet = new Set(shuffledIds);

  return players.map((player) => ({
    ...player,
    isImpostor: impostorIdSet.has(player.id),
  }));
};

export const createImpostorRound = ({
  lobby,
  locale,
  previousTurnOrder,
  excludePromptIds,
  random = Math.random,
}: CreateImpostorRoundParams): ImpostorRound => {
  const eligiblePlayers = collectEligiblePlayers(lobby);
  const configuredMaxPlayers = clamp(resolveImpostorRoundTargetPlayers(lobby.gameSettings), 4, 12);
  const impostorCount = eligiblePlayers.length >= 7 ? resolveImpostorCount(lobby.gameSettings) : 1;
  const mode = resolveImpostorContentMode(lobby.gameSettings);
  const clueTurnSeconds = resolveImpostorClueTurnSeconds(lobby.gameSettings);

  if (eligiblePlayers.length < 4) {
    throw new Error('Not enough ready players for Impostor round.');
  }

  if (eligiblePlayers.length > configuredMaxPlayers) {
    throw new Error('Lobby player count exceeds configured max.');
  }

  let selectedPlayers = shuffle(eligiblePlayers, random);

  if (
    previousTurnOrder &&
    previousTurnOrder.length === selectedPlayers.length &&
    hasSameOrder(
      selectedPlayers.map((player) => player.id),
      previousTurnOrder
    )
  ) {
    selectedPlayers = [...selectedPlayers.slice(1), selectedPlayers[0]];
  }

  const players = applyImpostors(selectedPlayers, impostorCount, random);
  const prompt = pickImpostorPromptEntry(mode, locale, random, excludePromptIds);

  return {
    id: `impostor-${Date.now()}`,
    promptId: prompt.id,
    mode,
    theme: prompt.theme,
    civilPrompt: prompt.civilPrompt,
    impostorPrompt: prompt.impostorPrompt,
    players,
    impostorCount,
    clueTurnSeconds,
    phase: 'reveal',
    activeTurnIndex: 0,
    activeTurnStartedAt: Date.now(),
    clues: {},
    submittedCluePlayerIds: [],
    clueHistoryByPlayer: {},
    usedClueTokens: [],
    clueCycle: 1,
    decisionVotes: {},
    votingSelectionsByPlayer: {},
    votingSubmittedPlayerIds: [],
    votingTallies: {},
    selectedSuspectIds: [],
    caughtImpostorIds: [],
    impostorGuesses: {},
    result: null,
  };
};

export const getRoundPlayersById = (round: ImpostorRound): Record<string, ImpostorRoundPlayer> =>
  round.players.reduce<Record<string, ImpostorRoundPlayer>>((accumulator, player) => {
    accumulator[player.id] = player;
    return accumulator;
  }, {});

export const getTurnOrder = (round: ImpostorRound): string[] => round.players.map((player) => player.id);

export const getActiveTurnPlayer = (round: ImpostorRound): ImpostorRoundPlayer | null => {
  const turnOrder = getTurnOrder(round);
  const activePlayerId = turnOrder[round.activeTurnIndex];
  return round.players.find((player) => player.id === activePlayerId) ?? null;
};
