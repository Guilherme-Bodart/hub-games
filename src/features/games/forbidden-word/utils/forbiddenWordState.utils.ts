import {
  ForbiddenCategoryId,
  getForbiddenDeck,
} from '@/src/features/games/forbidden-word/content';
import { buildBalancedTeams } from '@/src/features/games/forbidden-word/logic/teams';
import {
  ForbiddenGameState,
  ForbiddenPlayer,
  ForbiddenRoundCount,
  ForbiddenTurnDuration,
} from '@/src/features/games/forbidden-word/types/forbiddenWord.types';
import { GameRuntimeScreenProps } from '@/src/features/games/types';

export const createInitialForbiddenState = (
  players: ForbiddenPlayer[],
  isPt: boolean,
  category: ForbiddenCategoryId = 'all',
  teamCount = 2,
  totalRounds: ForbiddenRoundCount = 3,
  turnDuration: ForbiddenTurnDuration = 45
): ForbiddenGameState => ({
  roundId: `fw-${Date.now()}`,
  phase: 'setup',
  category,
  turnDuration,
  totalRounds,
  currentRound: 1,
  players,
  teams: buildBalancedTeams(players, teamCount, isPt),
  activeTeamIndex: 0,
  cardIndex: 0,
  deckIds: getForbiddenDeck(category, true).map((c) => c.id),
  turnStartedAt: 0,
  turnHits: 0,
  turnBuzzes: 0,
  updatedAt: Date.now(),
});

export const advanceForbiddenDeckState = (
  state: ForbiddenGameState
): Pick<ForbiddenGameState, 'cardIndex' | 'deckIds'> => {
  const nextIndex = state.cardIndex + 1;
  if (nextIndex >= state.deckIds.length) {
    return {
      cardIndex: 0,
      deckIds: getForbiddenDeck(state.category, true).map((c) => c.id),
    };
  }
  return { cardIndex: nextIndex, deckIds: state.deckIds };
};

export const extractForbiddenPlayers = (
  lobby: GameRuntimeScreenProps['lobby'],
  isRemote: boolean
): ForbiddenPlayer[] =>
  (isRemote ? lobby.devices.filter((d) => d.isConnected) : lobby.devices).flatMap((device) =>
    device.players.map((p) => ({
      id: p.id,
      name: p.name,
      avatarId: p.avatarId,
      deviceId: device.id,
      isHost: p.isHost,
    }))
  );
