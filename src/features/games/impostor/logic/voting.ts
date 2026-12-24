import { isGuessCloseMatch } from '@/src/features/games/impostor/logic/utils';
import { ImpostorRound, ImpostorRoundPlayer } from '@/src/features/games/impostor/types';

const countVotesBySuspect = (
  players: ImpostorRoundPlayer[],
  votesByPlayer: Record<string, string[]>
): Record<string, number> => {
  const tallies = players.reduce<Record<string, number>>((accumulator, player) => {
    accumulator[player.id] = 0;
    return accumulator;
  }, {});

  Object.values(votesByPlayer).forEach((suspectIds) => {
    suspectIds.forEach((suspectId) => {
      if (typeof tallies[suspectId] === 'number') {
        tallies[suspectId] += 1;
      }
    });
  });

  return tallies;
};

const resolveMostVotedSuspects = (round: ImpostorRound, tallies: Record<string, number>): string[] =>
  round.players
    .map((player, index) => ({
      id: player.id,
      voteCount: tallies[player.id] || 0,
      orderIndex: index,
    }))
    .sort((left, right) => {
      if (right.voteCount !== left.voteCount) {
        return right.voteCount - left.voteCount;
      }

      return left.orderIndex - right.orderIndex;
    })
    .slice(0, round.impostorCount)
    .map((entry) => entry.id);

export const toggleVotingSelectionForPlayer = (
  round: ImpostorRound,
  voterId: string,
  suspectId: string
): { round: ImpostorRound; error?: string } => {
  if (round.phase !== 'voting') {
    return { round, error: 'Round is not in voting phase.' };
  }

  if (voterId === suspectId) {
    return { round, error: 'You cannot vote for yourself.' };
  }

  if (!round.players.some((player) => player.id === voterId)) {
    return { round, error: 'Voter not found in this round.' };
  }

  if (!round.players.some((player) => player.id === suspectId)) {
    return { round, error: 'Suspect not found in this round.' };
  }

  if (round.votingSubmittedPlayerIds.includes(voterId)) {
    return { round, error: 'This vote is already locked.' };
  }

  const currentSelection = round.votingSelectionsByPlayer[voterId] ?? [];
  const selected = currentSelection.includes(suspectId);
  const nextSelected = selected
    ? currentSelection.filter((id) => id !== suspectId)
    : [...currentSelection, suspectId].slice(-round.impostorCount);

  return {
    round: {
      ...round,
      votingSelectionsByPlayer: {
        ...round.votingSelectionsByPlayer,
        [voterId]: nextSelected,
      },
    },
  };
};

export const submitPlayerVoting = (
  round: ImpostorRound,
  voterId: string
): { round: ImpostorRound; error?: string } => {
  if (round.phase !== 'voting') {
    return { round, error: 'Round is not in voting phase.' };
  }

  if (!round.players.some((player) => player.id === voterId)) {
    return { round, error: 'Voter not found in this round.' };
  }

  if (round.votingSubmittedPlayerIds.includes(voterId)) {
    return { round, error: 'This vote is already locked.' };
  }

  const voterSelection = round.votingSelectionsByPlayer[voterId] ?? [];
  if (voterSelection.includes(voterId)) {
    return { round, error: 'You cannot vote for yourself.' };
  }

  if (voterSelection.length !== round.impostorCount) {
    return { round, error: 'Select all suspects before confirming this vote.' };
  }

  const nextSubmittedIds = [...round.votingSubmittedPlayerIds, voterId];
  const allPlayersVoted = round.players.every((player) => nextSubmittedIds.includes(player.id));

  if (!allPlayersVoted) {
    return {
      round: {
        ...round,
        votingSubmittedPlayerIds: nextSubmittedIds,
      },
    };
  }

  const tallies = countVotesBySuspect(round.players, round.votingSelectionsByPlayer);
  const selectedSuspectIds = resolveMostVotedSuspects(round, tallies);
  const impostorIds = round.players.filter((player) => player.isImpostor).map((player) => player.id);
  const selectedSet = new Set(selectedSuspectIds);
  const allCaught =
    selectedSet.size === impostorIds.length && impostorIds.every((impostorId) => selectedSet.has(impostorId));

  if (!allCaught) {
    return {
      round: {
        ...round,
        votingSubmittedPlayerIds: nextSubmittedIds,
        selectedSuspectIds,
        votingTallies: tallies,
        phase: 'result',
        result: {
          winner: 'impostors',
          reason: 'Vocês não conseguiram descobrir o impostor.',
        },
      },
    };
  }

  if (round.mode === 'questions') {
    return {
      round: {
        ...round,
        votingSubmittedPlayerIds: nextSubmittedIds,
        selectedSuspectIds,
        votingTallies: tallies,
        caughtImpostorIds: selectedSuspectIds,
        impostorGuesses: {},
        phase: 'result',
        result: {
          winner: 'civilians',
          reason: 'O grupo descobriu o impostor.',
        },
      },
    };
  }

  return {
    round: {
      ...round,
      votingSubmittedPlayerIds: nextSubmittedIds,
      selectedSuspectIds,
      votingTallies: tallies,
      phase: 'guessing',
      caughtImpostorIds: selectedSuspectIds,
      impostorGuesses: {},
    },
  };
};

export const submitImpostorGuess = (
  round: ImpostorRound,
  playerId: string,
  guess: string
): { round: ImpostorRound; error?: string } => {
  if (round.phase !== 'guessing') {
    return { round, error: 'Round is not in guess phase.' };
  }

  if (!round.caughtImpostorIds.includes(playerId)) {
    return { round, error: 'Only caught impostors can guess.' };
  }

  const trimmedGuess = guess.trim();
  if (!trimmedGuess) {
    return { round, error: 'Enter a guess before confirming.' };
  }

  const nextGuesses = {
    ...round.impostorGuesses,
    [playerId]: trimmedGuess,
  };

  const allGuessed = round.caughtImpostorIds.every((impostorId) => nextGuesses[impostorId]?.trim());
  if (!allGuessed) {
    return {
      round: {
        ...round,
        impostorGuesses: nextGuesses,
      },
    };
  }

  const guessedCorrectly = round.caughtImpostorIds.some((impostorId) =>
    isGuessCloseMatch(nextGuesses[impostorId], round.civilPrompt)
  );

  return {
    round: {
      ...round,
      impostorGuesses: nextGuesses,
      phase: 'result',
      result: guessedCorrectly
        ? {
            winner: 'impostors',
            reason: 'Pelo menos um impostor acertou a palavra dos civis.',
          }
        : {
            winner: 'civilians',
            reason: 'Nenhum impostor acertou a palavra dos civis.',
          },
    },
  };
};
