import {
  ForbiddenPlayer,
  ForbiddenTeam,
} from '@/src/features/games/forbidden-word/types/forbiddenWord.types';

export const TEAM_COLORS = [
  '#F97316',
  '#0EA5E9',
  '#10B981',
  '#8B5CF6',
  '#F43F5E',
  '#EAB308',
];

export const buildBalancedTeams = (
  players: ForbiddenPlayer[],
  requestedTeamCount: number,
  isPt = true
): ForbiddenTeam[] => {
  const maxTeams = Math.max(2, Math.min(6, players.length));
  const teamCount = Math.max(2, Math.min(requestedTeamCount, maxTeams));

  const teams: ForbiddenTeam[] = Array.from({ length: teamCount }, (_, index) => ({
    id: `team-${index + 1}`,
    name: isPt ? `Time ${index + 1}` : `Team ${index + 1}`,
    color: TEAM_COLORS[index % TEAM_COLORS.length],
    playerIds: [],
    score: 0,
  }));

  players.forEach((player, index) => {
    const bucket = index % teamCount;
    teams[bucket].playerIds.push(player.id);
  });

  return teams;
};

export const movePlayerToTeam = (
  teams: ForbiddenTeam[],
  playerId: string,
  targetTeamId: string
): ForbiddenTeam[] =>
  teams.map((team) => {
    const without = team.playerIds.filter((id) => id !== playerId);
    if (team.id === targetTeamId) {
      return { ...team, playerIds: [...without, playerId] };
    }
    return { ...team, playerIds: without };
  });

export const getRefereeTeamIndex = (activeTeamIndex: number, teamCount: number): number => {
  if (teamCount <= 1) return 0;
  return (activeTeamIndex + 1) % teamCount;
};

export const getActiveSpeakerForTeam = (
  team: ForbiddenTeam | undefined,
  players: ForbiddenPlayer[],
  currentRound: number
): ForbiddenPlayer | null => {
  if (!team || team.playerIds.length === 0) return null;
  const speakerId = team.playerIds[(Math.max(1, currentRound) - 1) % team.playerIds.length];
  return players.find((p) => p.id === speakerId) ?? players.find((p) => p.id === team.playerIds[0]) ?? null;
};
