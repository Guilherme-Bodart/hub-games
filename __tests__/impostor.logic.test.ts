import {
  getPromptDeckSize,
  pickImpostorPromptEntry,
} from '@/src/features/games/impostor/content';
import {
  createImpostorRound,
  submitImpostorGuess,
  submitPlayerVoting,
  submitRoundClue,
  submitRoundDecisionVote,
  toggleVotingSelectionForPlayer,
} from '@/src/features/games/impostor/logic';
import { ImpostorRound } from '@/src/features/games/impostor/types';
import { HybridLobbyState } from '@/src/features/lobby';

const createSequenceRandom = (sequence: number[]): (() => number) => {
  let index = 0;

  return () => {
    const value = sequence[index % sequence.length];
    index += 1;
    return value;
  };
};

const buildLobby = (mode: 'words' | 'questions' = 'words'): HybridLobbyState => ({
  roomCode: 'ZX123',
  gameId: 'impostor-neon',
  mode: 'remote',
  gameSettings: {
    sessionActionAuthorityMode: 'host-only',
    impostorContentMode: mode,
    impostorTargetPlayers: 8,
    impostorCount: mode === 'questions' ? 1 : 2,
  },
  selectedDeviceId: 'device-local',
  startAt: null,
  devices: [
    {
      id: 'device-local',
      label: 'Local',
      isLocalDevice: true,
      isConnected: true,
      players: [
        { id: 'p-1', name: 'Lia', avatarId: 1, isReady: true, isHost: true, deviceId: 'device-local' },
        { id: 'p-2', name: 'Jo', avatarId: 2, isReady: true, isHost: false, deviceId: 'device-local' },
        { id: 'p-3', name: 'Noa', avatarId: 3, isReady: true, isHost: false, deviceId: 'device-local' },
        { id: 'p-4', name: 'Mia', avatarId: 4, isReady: true, isHost: false, deviceId: 'device-local' },
      ],
    },
    {
      id: 'device-remote',
      label: 'Remote',
      isLocalDevice: false,
      isConnected: true,
      players: [
        { id: 'p-5', name: 'Ben', avatarId: 5, isReady: true, isHost: false, deviceId: 'device-remote' },
        { id: 'p-6', name: 'Kai', avatarId: 6, isReady: true, isHost: false, deviceId: 'device-remote' },
        { id: 'p-7', name: 'Zed', avatarId: 7, isReady: true, isHost: false, deviceId: 'device-remote' },
        { id: 'p-8', name: 'Ana', avatarId: 8, isReady: true, isHost: false, deviceId: 'device-remote' },
      ],
    },
  ],
});

describe('Impostor logic', () => {
  it('ships expanded decks with 144 words and 100 questions', () => {
    expect(getPromptDeckSize('words')).toBe(144);
    expect(getPromptDeckSize('questions')).toBe(100);
  });

  it('blocks self-voting in voting phase', () => {
    const round = createImpostorRound({
      lobby: buildLobby(),
      locale: 'pt',
      random: createSequenceRandom([0.2, 0.7, 0.4, 0.9]),
    });
    const votingRound: ImpostorRound = { ...round, phase: 'voting' };
    const selfVote = toggleVotingSelectionForPlayer(
      votingRound,
      votingRound.players[0].id,
      votingRound.players[0].id
    );
    expect(selfVote.error).toBeDefined();
  });

  it('with 2 impostors, right suspects move to guess phase and one correct guess wins for impostors', () => {
    const round = createImpostorRound({
      lobby: buildLobby(),
      locale: 'pt',
      random: createSequenceRandom([0.2, 0.7, 0.4, 0.9, 0.6, 0.1]),
    });
    expect(round.impostorPrompt).not.toBe('IMPOSTOR');
    expect(round.impostorPrompt).not.toBe(round.civilPrompt);
    const impostorIds = round.players.filter((player) => player.isImpostor).map((player) => player.id);
    const civilianIds = round.players.filter((player) => !player.isImpostor).map((player) => player.id);
    let votingRound: ImpostorRound = {
      ...round,
      phase: 'voting',
      votingSelectionsByPlayer: {},
      votingSubmittedPlayerIds: [],
      votingTallies: {},
      selectedSuspectIds: [],
    };

    round.players.forEach((voter) => {
      const picks = voter.isImpostor
        ? [...impostorIds.filter((id) => id !== voter.id), civilianIds[0]]
        : impostorIds;

      picks.forEach((suspectId) => {
        votingRound = toggleVotingSelectionForPlayer(votingRound, voter.id, suspectId).round;
      });
      votingRound = submitPlayerVoting(votingRound, voter.id).round;
    });

    expect(votingRound.phase).toBe('guessing');

    const firstGuess = submitImpostorGuess(votingRound, impostorIds[0], 'errado');
    expect(firstGuess.round.phase).toBe('guessing');

    const secondGuess = submitImpostorGuess(firstGuess.round, impostorIds[1], votingRound.civilPrompt);
    expect(secondGuess.round.phase).toBe('result');
    expect(secondGuess.round.result?.winner).toBe('impostors');
  });

  it('with 2 impostors, one wrong suspect immediately gives impostor victory', () => {
    const round = createImpostorRound({
      lobby: buildLobby(),
      locale: 'pt',
      random: createSequenceRandom([0.2, 0.7, 0.4, 0.9, 0.6, 0.1]),
    });
    const impostorIds = round.players.filter((player) => player.isImpostor).map((player) => player.id);
    const civilianIds = round.players.filter((player) => !player.isImpostor).map((player) => player.id);
    let votingRound: ImpostorRound = {
      ...round,
      phase: 'voting',
      votingSelectionsByPlayer: {},
      votingSubmittedPlayerIds: [],
      votingTallies: {},
      selectedSuspectIds: [],
    };

    round.players.forEach((voter) => {
      const firstPick = voter.id === impostorIds[0] ? impostorIds[1] : impostorIds[0];
      const secondPick = voter.id === civilianIds[0] ? civilianIds[1] : civilianIds[0];
      votingRound = toggleVotingSelectionForPlayer(votingRound, voter.id, firstPick).round;
      votingRound = toggleVotingSelectionForPlayer(votingRound, voter.id, secondPick).round;
      votingRound = submitPlayerVoting(votingRound, voter.id).round;
    });

    expect(votingRound.phase).toBe('result');
    expect(votingRound.result?.winner).toBe('impostors');
  });

  it('in questions mode, allows short multi-word clues and skips guessing when impostor is caught', () => {
    const round = createImpostorRound({
      lobby: buildLobby('questions'),
      locale: 'pt',
      random: createSequenceRandom([0.2, 0.7, 0.4, 0.9]),
    });
    const clueAttempt = submitRoundClue(
      { ...round, phase: 'clues', activeTurnIndex: 0 },
      round.players[0].id,
      '8 horas seguidas'
    );
    expect(clueAttempt.error).toBeUndefined();

    const impostorId = round.players.find((p) => p.isImpostor)!.id;
    const backupCivilId = round.players.find((p) => !p.isImpostor)!.id;
    let votingRound: ImpostorRound = { ...round, phase: 'voting' };

    round.players.forEach((voter) => {
      const target = voter.id === impostorId ? backupCivilId : impostorId;
      votingRound = toggleVotingSelectionForPlayer(votingRound, voter.id, target).round;
      votingRound = submitPlayerVoting(votingRound, voter.id).round;
    });

    expect(votingRound.phase).toBe('result');
    expect(votingRound.result?.winner).toBe('civilians');
  });

  it('rejects repeated clue in the same round', () => {
    const round = createImpostorRound({
      lobby: buildLobby(),
      locale: 'pt',
      random: createSequenceRandom([0.1, 0.5, 0.3, 0.8, 0.2]),
    });
    const cluesRound = { ...round, phase: 'clues' as const, activeTurnIndex: 0 };
    const firstClue = submitRoundClue(cluesRound, cluesRound.players[0].id, 'neon');
    expect(firstClue.error).toBeUndefined();

    const secondClue = submitRoundClue(firstClue.round, cluesRound.players[1].id, 'Neon');
    expect(secondClue.error).toBeDefined();
  });

  it('gives impostors a broad hint instead of the exact civil word in words mode', () => {
    const entry = pickImpostorPromptEntry('words', 'pt', () => 0);
    expect(entry.civilPrompt).toBe('Hambúrguer');
    expect(entry.impostorPrompt).toBe('Comida');
    expect(entry.impostorPrompt).not.toBe(entry.civilPrompt);
  });

  it('opens integrated round decision on last clue while keeping clues visible', () => {
    const round = createImpostorRound({
      lobby: buildLobby(),
      locale: 'pt',
      random: createSequenceRandom([0.3, 0.2, 0.6, 0.8]),
    });
    let cluesRound: ImpostorRound = { ...round, phase: 'clues', activeTurnIndex: 0 };

    round.players.forEach((player, index) => {
      cluesRound = submitRoundClue(cluesRound, player.id, `pista${index}`).round;
    });

    expect(cluesRound.phase).toBe('roundDecision');
    expect(Object.keys(cluesRound.clues)).toHaveLength(round.players.length);

    let decisionRound = cluesRound;
    round.players.forEach((player) => {
      decisionRound = submitRoundDecisionVote(decisionRound, player.id, 'continue-clues').round;
    });

    expect(decisionRound.phase).toBe('clues');
    expect(decisionRound.clueCycle).toBe(2);
    expect(Object.keys(decisionRound.clues)).toHaveLength(0);
    expect(decisionRound.players.map((player) => player.id)).not.toEqual(
      round.players.map((player) => player.id)
    );
    expect(
      decisionRound.players.every((player) => (decisionRound.clueHistoryByPlayer[player.id] ?? []).length >= 1)
    ).toBe(true);
  });

  it('in round decision tie, defaults to continue clues', () => {
    const round = createImpostorRound({
      lobby: buildLobby(),
      locale: 'pt',
      random: createSequenceRandom([0.32, 0.14, 0.76, 0.48]),
    });
    const decisionRoundBase: ImpostorRound = { ...round, phase: 'roundDecision', decisionVotes: {} };
    const half = Math.floor(decisionRoundBase.players.length / 2);
    let decisionRound = decisionRoundBase;

    decisionRoundBase.players.forEach((player, index) => {
      const vote = index < half ? 'continue-clues' : 'vote-suspect';
      decisionRound = submitRoundDecisionVote(decisionRound, player.id, vote).round;
    });

    expect(decisionRound.phase).toBe('clues');
    expect(decisionRound.decisionVotes).toEqual({});
    expect(decisionRound.clueCycle).toBe(decisionRoundBase.clueCycle + 1);
  });

  it('avoids repeating exactly the same turn order between rounds when previous order is provided', () => {
    const random = createSequenceRandom([0.18, 0.41, 0.73, 0.27, 0.63, 0.9, 0.35]);
    const firstRound = createImpostorRound({ lobby: buildLobby(), locale: 'pt', random });
    const previousTurnOrder = firstRound.players.map((player) => player.id);
    const secondRound = createImpostorRound({
      lobby: buildLobby(),
      locale: 'pt',
      random: createSequenceRandom([0.18, 0.41, 0.73, 0.27, 0.63, 0.9, 0.35]),
      previousTurnOrder,
    });

    expect(secondRound.players.map((player) => player.id)).not.toEqual(previousTurnOrder);
  });
});
