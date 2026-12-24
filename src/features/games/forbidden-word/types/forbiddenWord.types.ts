import { ForbiddenCategoryId } from '@/src/features/games/forbidden-word/content';

export const TEAM_COUNT_OPTIONS = [2, 3, 4, 5, 6] as const;
export const ROUND_COUNT_OPTIONS = [2, 3, 4] as const;
export const TURN_DURATION_OPTIONS = [30, 45, 60] as const;

export type ForbiddenTurnDuration = (typeof TURN_DURATION_OPTIONS)[number];
export type ForbiddenRoundCount = (typeof ROUND_COUNT_OPTIONS)[number];

export type ForbiddenPlayer = {
  id: string;
  name: string;
  avatarId: number;
  deviceId?: string;
  isHost?: boolean;
};

export type ForbiddenTeam = {
  id: string;
  name: string;
  color: string;
  playerIds: string[];
  score: number;
};

export type ForbiddenGamePhase = 'setup' | 'preTurn' | 'playing' | 'turnOver' | 'finished';

export type ForbiddenGameState = {
  roundId: string;
  phase: ForbiddenGamePhase;
  category: ForbiddenCategoryId;
  turnDuration: ForbiddenTurnDuration;
  totalRounds: ForbiddenRoundCount;
  currentRound: number;
  players: ForbiddenPlayer[];
  teams: ForbiddenTeam[];
  activeTeamIndex: number;
  cardIndex: number;
  deckIds: string[];
  turnStartedAt: number;
  turnHits: number;
  turnBuzzes: number;
  updatedAt: number;
};
