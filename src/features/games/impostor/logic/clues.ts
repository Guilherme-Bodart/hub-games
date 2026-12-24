import { getActiveTurnPlayer, getTurnOrder } from '@/src/features/games/impostor/logic/setup';
import {
  resolveRoundDecision,
  rotatePlayersForNextCycle,
  toClueToken,
} from '@/src/features/games/impostor/logic/utils';
import { ImpostorRound, ImpostorRoundDecision } from '@/src/features/games/impostor/types';

export const submitRoundClue = (
  round: ImpostorRound,
  playerId: string,
  clue: string,
  options?: { allowPartial?: boolean }
): { round: ImpostorRound; error?: string } => {
  if (round.phase !== 'clues') {
    return { round, error: 'Round is not in clue phase.' };
  }

  const activePlayer = getActiveTurnPlayer(round);
  if (!activePlayer || activePlayer.id !== playerId) {
    return { round, error: 'This is not your turn.' };
  }

  if (round.submittedCluePlayerIds.includes(playerId)) {
    return { round, error: 'This player already submitted a clue in this cycle.' };
  }

  const rawClue = clue.trim().replace(/\s+/g, ' ');
  const maxLen = round.mode === 'questions' ? 28 : 20;
  const autoClueCandidate =
    options?.allowPartial && rawClue
      ? round.mode === 'questions'
        ? rawClue.split(' ').slice(0, 3).join(' ').slice(0, maxLen)
        : rawClue.split(' ')[0]?.slice(0, maxLen) ?? ''
      : rawClue;

  const clueCandidate = options?.allowPartial ? autoClueCandidate : rawClue;
  const clueToken = clueCandidate ? toClueToken(clueCandidate, round.mode) : null;

  if (!options?.allowPartial && !clueToken) {
    return {
      round,
      error: round.mode === 'questions' ? 'Use up to 3 short words.' : 'Use one short word only.',
    };
  }

  if (clueToken && round.usedClueTokens.includes(clueToken) && !options?.allowPartial) {
    return { round, error: 'This clue was already used in this round.' };
  }

  const nextActiveTurnIndex = round.activeTurnIndex + 1;
  const turnOrder = getTurnOrder(round);
  const isLastTurn = nextActiveTurnIndex >= turnOrder.length;
  const storedClue = clueToken ? clueCandidate.trim() : '';

  return {
    round: {
      ...round,
      clues: {
        ...round.clues,
        ...(storedClue ? { [playerId]: storedClue } : {}),
      },
      submittedCluePlayerIds: [...round.submittedCluePlayerIds, playerId],
      clueHistoryByPlayer: {
        ...round.clueHistoryByPlayer,
        ...(storedClue
          ? {
              [playerId]: [...(round.clueHistoryByPlayer[playerId] ?? []), storedClue],
            }
          : {}),
      },
      usedClueTokens: clueToken
        ? round.usedClueTokens.includes(clueToken)
          ? round.usedClueTokens
          : [...round.usedClueTokens, clueToken]
        : round.usedClueTokens,
      activeTurnIndex: isLastTurn ? turnOrder.length : nextActiveTurnIndex,
      activeTurnStartedAt: Date.now(),
      phase: isLastTurn ? 'roundDecision' : 'clues',
      decisionVotes: isLastTurn ? {} : round.decisionVotes,
    },
  };
};

export const proceedToRoundDecision = (
  round: ImpostorRound
): { round: ImpostorRound; error?: string } => {
  if (round.phase !== 'clues') {
    return { round, error: 'Round is not in clue phase.' };
  }

  if (round.submittedCluePlayerIds.length < round.players.length) {
    return { round, error: 'Wait for all clues before continuing.' };
  }

  return {
    round: {
      ...round,
      phase: 'roundDecision',
      decisionVotes: {},
    },
  };
};

export const submitRoundDecisionVote = (
  round: ImpostorRound,
  playerId: string,
  vote: ImpostorRoundDecision
): { round: ImpostorRound; error?: string } => {
  if (round.phase !== 'roundDecision') {
    return { round, error: 'Round is not in decision phase.' };
  }

  if (!round.players.some((player) => player.id === playerId)) {
    return { round, error: 'Player not found in this round.' };
  }

  const nextDecisionVotes = {
    ...round.decisionVotes,
    [playerId]: vote,
  };
  const allPlayersVoted = round.players.every((player) => nextDecisionVotes[player.id]);

  if (!allPlayersVoted) {
    return {
      round: {
        ...round,
        decisionVotes: nextDecisionVotes,
      },
    };
  }

  const decision = resolveRoundDecision(nextDecisionVotes);

  if (decision === 'continue-clues') {
    const nextClueCycle = round.clueCycle + 1;

    return {
      round: {
        ...round,
        players: rotatePlayersForNextCycle(round.players, nextClueCycle),
        phase: 'clues',
        activeTurnIndex: 0,
        activeTurnStartedAt: Date.now(),
        clues: {},
        submittedCluePlayerIds: [],
        usedClueTokens: [],
        clueCycle: nextClueCycle,
        decisionVotes: {},
      },
    };
  }

  return {
    round: {
      ...round,
      phase: 'voting',
      votingSelectionsByPlayer: {},
      votingSubmittedPlayerIds: [],
      votingTallies: {},
      selectedSuspectIds: [],
      decisionVotes: {},
    },
  };
};
