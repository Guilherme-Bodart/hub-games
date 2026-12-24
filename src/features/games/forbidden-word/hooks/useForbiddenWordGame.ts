import { useCallback, useEffect, useMemo, useState } from 'react';

import {
  ForbiddenCategoryId,
  forbiddenCardsCatalog,
  getForbiddenDeck,
} from '@/src/features/games/forbidden-word/content';
import {
  buildBalancedTeams,
  getActiveSpeakerForTeam,
  getRefereeTeamIndex,
  movePlayerToTeam,
} from '@/src/features/games/forbidden-word/logic/teams';
import {
  mutateRemoteForbiddenStateTx,
  resetRemoteForbiddenState,
  saveRemoteForbiddenState,
  subscribeRemoteForbiddenState,
} from '@/src/features/games/forbidden-word/realtime';
import {
  ForbiddenGameState,
  ForbiddenPlayer,
  ForbiddenRoundCount,
  ForbiddenTurnDuration,
} from '@/src/features/games/forbidden-word/types/forbiddenWord.types';
import { GameRuntimeScreenProps } from '@/src/features/games/types';
import { Locale } from '@/src/i18n';
import { triggerGameFeedback, triggerHaptic } from '@/src/ui/feedback';

const createInitialState = (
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

const advanceDeckState = (state: ForbiddenGameState): Pick<ForbiddenGameState, 'cardIndex' | 'deckIds'> => {
  const nextIndex = state.cardIndex + 1;
  if (nextIndex >= state.deckIds.length) {
    return {
      cardIndex: 0,
      deckIds: getForbiddenDeck(state.category, true).map((c) => c.id),
    };
  }
  return { cardIndex: nextIndex, deckIds: state.deckIds };
};

export function useForbiddenWordGame(lobby: GameRuntimeScreenProps['lobby'], locale: Locale) {
  const isPt = locale === 'pt';
  const isRemote = lobby.mode === 'remote';
  const roomCode = lobby.roomCode;
  const localDeviceId = lobby.selectedDeviceId;

  const players = useMemo<ForbiddenPlayer[]>(
    () =>
      (isRemote ? lobby.devices.filter((d) => d.isConnected) : lobby.devices).flatMap((device) =>
        device.players.map((p) => ({
          id: p.id,
          name: p.name,
          avatarId: p.avatarId,
          deviceId: device.id,
          isHost: p.isHost,
        }))
      ),
    [isRemote, lobby.devices]
  );

  const localPlayerIds = useMemo(() => {
    const dev = lobby.devices.find((d) => d.id === localDeviceId);
    return new Set(dev?.players.map((p) => p.id) ?? []);
  }, [lobby.devices, localDeviceId]);

  const isHost = useMemo(() => {
    if (!isRemote) return true;
    const dev = lobby.devices.find((d) => d.id === localDeviceId);
    return Boolean(dev?.players.some((p) => p.isHost));
  }, [isRemote, lobby.devices, localDeviceId]);

  const [state, setState] = useState<ForbiddenGameState>(() => createInitialState(players, isPt));
  const [error, setError] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(45);
  const [rulesVisible, setRulesVisible] = useState(false);

  useEffect(() => {
    if (!isRemote) return;
    return subscribeRemoteForbiddenState(
      roomCode,
      (remote) => {
        if (remote) {
          setState(remote);
          setError(null);
        }
      },
      (msg) => setError(msg)
    );
  }, [isRemote, roomCode]);

  useEffect(() => {
    if (!isRemote || !isHost || players.length < 2) return;
    void saveRemoteForbiddenState(roomCode, state, localDeviceId).catch(() => undefined);
    // Initial seed only when host opens room
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRemote, isHost, roomCode]);

  const applyUpdate = useCallback(
    (updater: (curr: ForbiddenGameState) => ForbiddenGameState) => {
      if (isRemote) {
        void mutateRemoteForbiddenStateTx(roomCode, updater, localDeviceId).catch((err) => {
          setError(err instanceof Error ? err.message : 'Erro ao sincronizar.');
        });
      } else {
        setState((curr) => updater(curr));
      }
    },
    [isRemote, localDeviceId, roomCode]
  );

  useEffect(() => {
    if (state.phase !== 'playing') {
      setTimeLeft(state.turnDuration);
      return;
    }

    const tick = () => {
      const elapsed = Math.floor((Date.now() - state.turnStartedAt) / 1000);
      const remaining = Math.max(0, state.turnDuration - elapsed);
      setTimeLeft(remaining);
      if (remaining === 0 && isHost) {
        triggerGameFeedback('result');
        applyUpdate((curr) => (curr.phase === 'playing' ? { ...curr, phase: 'turnOver' } : curr));
      }
    };

    tick();
    const interval = setInterval(tick, 250);
    return () => clearInterval(interval);
  }, [applyUpdate, isHost, state.phase, state.turnDuration, state.turnStartedAt]);

  const activeTeam = state.teams[state.activeTeamIndex] ?? state.teams[0];
  const refereeTeamIndex = getRefereeTeamIndex(state.activeTeamIndex, state.teams.length);
  const refereeTeam = state.teams[refereeTeamIndex];
  const activeSpeaker = getActiveSpeakerForTeam(activeTeam, state.players, state.currentRound);

  const currentCardId = state.deckIds[state.cardIndex % Math.max(state.deckIds.length, 1)];
  const currentCard =
    forbiddenCardsCatalog.find((c) => c.id === currentCardId) ?? forbiddenCardsCatalog[0];

  const isLocalSpeaker = !isRemote || Boolean(activeSpeaker && localPlayerIds.has(activeSpeaker.id));
  const isLocalReferee =
    !isRemote || Boolean(refereeTeam?.playerIds.some((id) => localPlayerIds.has(id)));
  const isLocalActiveTeam =
    !isRemote || Boolean(activeTeam?.playerIds.some((id) => localPlayerIds.has(id)));

  const handleChangeTeamCount = useCallback(
    (count: number) => {
      triggerHaptic('selection');
      applyUpdate((curr) => ({
        ...curr,
        teams: buildBalancedTeams(curr.players, count, isPt),
      }));
    },
    [applyUpdate, isPt]
  );

  const handleChangeRounds = useCallback(
    (totalRounds: ForbiddenRoundCount) => {
      triggerHaptic('selection');
      applyUpdate((curr) => ({ ...curr, totalRounds }));
    },
    [applyUpdate]
  );

  const handleChangeDuration = useCallback(
    (turnDuration: ForbiddenTurnDuration) => {
      triggerHaptic('selection');
      applyUpdate((curr) => ({ ...curr, turnDuration }));
    },
    [applyUpdate]
  );

  const handleChangeCategory = useCallback(
    (category: ForbiddenCategoryId) => {
      triggerHaptic('selection');
      applyUpdate((curr) => ({
        ...curr,
        category,
        cardIndex: 0,
        deckIds: getForbiddenDeck(category, true).map((c) => c.id),
      }));
    },
    [applyUpdate]
  );

  const handleMovePlayer = useCallback(
    (playerId: string, targetTeamId: string) => {
      triggerHaptic('selection');
      applyUpdate((curr) => ({
        ...curr,
        teams: movePlayerToTeam(curr.teams, playerId, targetTeamId),
      }));
    },
    [applyUpdate]
  );

  const handleConfirmSetup = useCallback(() => {
    triggerGameFeedback('confirm');
    applyUpdate((curr) => ({
      ...curr,
      phase: 'preTurn',
      currentRound: 1,
      activeTeamIndex: 0,
      teams: curr.teams.map((t) => ({ ...t, score: 0 })),
    }));
  }, [applyUpdate]);

  const handleStartTurn = useCallback(() => {
    triggerGameFeedback('confirm');
    applyUpdate((curr) => ({
      ...curr,
      phase: 'playing',
      turnStartedAt: Date.now(),
      turnHits: 0,
      turnBuzzes: 0,
    }));
  }, [applyUpdate]);

  const handleHit = useCallback(() => {
    triggerHaptic('success');
    applyUpdate((curr) => {
      if (curr.phase !== 'playing') return curr;
      const nextDeck = advanceDeckState(curr);
      const nextTeams = curr.teams.map((team, idx) =>
        idx === curr.activeTeamIndex ? { ...team, score: team.score + 1 } : team
      );
      return {
        ...curr,
        ...nextDeck,
        teams: nextTeams,
        turnHits: curr.turnHits + 1,
      };
    });
  }, [applyUpdate]);

  const handleSkip = useCallback(() => {
    triggerHaptic('selection');
    applyUpdate((curr) => {
      if (curr.phase !== 'playing') return curr;
      return { ...curr, ...advanceDeckState(curr) };
    });
  }, [applyUpdate]);

  const handleBuzz = useCallback(() => {
    triggerGameFeedback('error');
    applyUpdate((curr) => {
      if (curr.phase !== 'playing') return curr;
      return {
        ...curr,
        ...advanceDeckState(curr),
        turnBuzzes: curr.turnBuzzes + 1,
      };
    });
  }, [applyUpdate]);

  const handleNextTurn = useCallback(() => {
    triggerGameFeedback('confirm');
    applyUpdate((curr) => {
      const nextTeamIndex = (curr.activeTeamIndex + 1) % curr.teams.length;
      const wrapped = nextTeamIndex === 0;
      const nextRound = wrapped ? curr.currentRound + 1 : curr.currentRound;
      const finished = wrapped && nextRound > curr.totalRounds;
      return {
        ...curr,
        ...advanceDeckState(curr),
        phase: finished ? 'finished' : 'preTurn',
        activeTeamIndex: nextTeamIndex,
        currentRound: finished ? curr.totalRounds : nextRound,
        turnHits: 0,
        turnBuzzes: 0,
      };
    });
  }, [applyUpdate]);

  const handleNewGame = useCallback(() => {
    triggerGameFeedback('confirm');
    applyUpdate((curr) =>
      createInitialState(
        curr.players,
        isPt,
        curr.category,
        curr.teams.length,
        curr.totalRounds,
        curr.turnDuration
      )
    );
  }, [applyUpdate, isPt]);

  const handleExit = useCallback(
    async (onExitLobby: () => void) => {
      if (isRemote && isHost) {
        try {
          await resetRemoteForbiddenState(roomCode);
        } catch {
          // Ignore cleanup errors
        }
      }
      onExitLobby();
    },
    [isHost, isRemote, roomCode]
  );

  return {
    isPt,
    isRemote,
    isHost,
    error,
    state,
    timeLeft,
    activeTeam,
    refereeTeam,
    activeSpeaker,
    currentCard,
    isLocalSpeaker,
    isLocalReferee,
    isLocalActiveTeam,
    rulesVisible,
    setRulesVisible,
    handleChangeTeamCount,
    handleChangeRounds,
    handleChangeDuration,
    handleChangeCategory,
    handleMovePlayer,
    handleConfirmSetup,
    handleStartTurn,
    handleHit,
    handleSkip,
    handleBuzz,
    handleNextTurn,
    handleNewGame,
    handleExit,
  };
}
