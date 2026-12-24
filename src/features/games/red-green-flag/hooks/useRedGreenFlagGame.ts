import { useCallback, useEffect, useMemo, useState } from 'react';

import {
  FlagCategoryId,
  getFilteredFlags,
  greenFlagsCatalog,
  redFlagsCatalog,
} from '@/src/features/games/red-green-flag/content';
import {
  mutateRemoteFlagStateTx,
  resetRemoteFlagState,
  saveRemoteFlagState,
  submitRemoteCandidateTx,
  subscribeRemoteFlagState,
} from '@/src/features/games/red-green-flag/realtime';
import {
  CandidateSubmission,
  FlagPlayer,
  RedGreenFlagPhase,
  RedGreenFlagRemoteState,
} from '@/src/features/games/red-green-flag/types/redGreenFlag.types';
import { GameRuntimeScreenProps } from '@/src/features/games/types';
import { Locale } from '@/src/i18n';
import { triggerGameFeedback, triggerHaptic } from '@/src/ui/feedback';

export type { CandidateSubmission, FlagPlayer, RedGreenFlagPhase };

const shuffleArray = <T,>(items: T[]): T[] => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const createInitialState = (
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

export function useRedGreenFlagGame(lobby: GameRuntimeScreenProps['lobby'], locale: Locale) {
  const isPt = locale === 'pt';
  const isRemote = lobby.mode === 'remote';
  const roomCode = lobby.roomCode;
  const localDeviceId = lobby.selectedDeviceId;

  const players = useMemo<FlagPlayer[]>(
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

  const localPlayers = useMemo(() => {
    if (!isRemote) return players;
    const dev = lobby.devices.find((d) => d.id === localDeviceId);
    return (
      dev?.players.map((p) => ({
        id: p.id,
        name: p.name,
        avatarId: p.avatarId,
        deviceId: localDeviceId,
        isHost: p.isHost,
      })) ?? []
    );
  }, [isRemote, lobby.devices, localDeviceId, players]);

  const localPlayerIds = useMemo(() => new Set(localPlayers.map((p) => p.id)), [localPlayers]);
  const isHost = useMemo(
    () => (!isRemote ? true : localPlayers.some((p) => p.isHost)),
    [isRemote, localPlayers]
  );

  const [state, setState] = useState<RedGreenFlagRemoteState>(() => createInitialState(players));
  const [activeCupidTurn, setActiveCupidTurn] = useState(0);
  const [isCupidHandoff, setIsCupidHandoff] = useState(false);
  const [selectedGreen, setSelectedGreen] = useState<string | null>(null);
  const [selectedRed, setSelectedRed] = useState<string | null>(null);
  const [handSeed, setHandSeed] = useState(0);
  const [rulesVisible, setRulesVisible] = useState(false);

  useEffect(() => {
    if (!isRemote) return;
    return subscribeRemoteFlagState(
      roomCode,
      (remote) => {
        if (remote) setState(remote);
      },
      () => undefined
    );
  }, [isRemote, roomCode]);

  useEffect(() => {
    if (!isRemote || !isHost || players.length < 2) return;
    void saveRemoteFlagState(roomCode, state, localDeviceId).catch(() => undefined);
    // Initial seed when host opens room
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRemote, isHost, roomCode]);

  const singlePlayer = state.players[state.singleIndex % Math.max(state.players.length, 1)];
  const cupids = useMemo(
    () => state.players.filter((player) => player.id !== singlePlayer?.id),
    [state.players, singlePlayer?.id]
  );

  const submittedIds = useMemo(
    () => new Set(state.submissions.map((s) => s.cupidId)),
    [state.submissions]
  );

  const isLocalSingle = Boolean(singlePlayer && localPlayerIds.has(singlePlayer.id));
  const pendingLocalCupid = useMemo(
    () => cupids.find((c) => localPlayerIds.has(c.id) && !submittedIds.has(c.id)) ?? null,
    [cupids, localPlayerIds, submittedIds]
  );
  const currentCupid = isRemote ? pendingLocalCupid : cupids[activeCupidTurn] ?? null;
  const isWaitingForOthers = isRemote && state.phase === 'building' && !currentCupid;

  const usedGreens = useMemo(
    () => new Set(state.submissions.map((s) => s.greenFlag)),
    [state.submissions]
  );
  const usedReds = useMemo(
    () => new Set(state.submissions.map((s) => s.redFlag)),
    [state.submissions]
  );

  const currentHand = useMemo(() => {
    const allGreens = getFilteredFlags(greenFlagsCatalog, locale, state.category);
    const freshGreens = allGreens.filter((t) => !usedGreens.has(t));
    const greensPool = freshGreens.length >= 3 ? freshGreens : allGreens;

    const allReds = getFilteredFlags(redFlagsCatalog, locale, state.category);
    const freshReds = allReds.filter((t) => !usedReds.has(t));
    const redsPool = freshReds.length >= 3 ? freshReds : allReds;

    return {
      greens: shuffleArray(greensPool).slice(0, 3),
      reds: shuffleArray(redsPool).slice(0, 3),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.category, state.roundId, locale, activeCupidTurn, currentCupid?.id, handSeed]);

  const handleSelectCategory = useCallback(
    (nextCategory: FlagCategoryId) => {
      setSelectedGreen(null);
      setSelectedRed(null);
      triggerHaptic('selection');
      if (isRemote) {
        void mutateRemoteFlagStateTx(
          roomCode,
          (curr) => ({ ...curr, category: nextCategory }),
          localDeviceId
        );
      } else {
        setState((curr) => ({ ...curr, category: nextCategory }));
      }
    },
    [isRemote, localDeviceId, roomCode]
  );

  const handleRerollHand = useCallback(() => {
    setSelectedGreen(null);
    setSelectedRed(null);
    setHandSeed((prev) => prev + 1);
    triggerHaptic('selection');
  }, []);

  const handleSelectGreen = useCallback((flagText: string) => {
    setSelectedGreen(flagText);
    triggerHaptic('selection');
  }, []);

  const handleSelectRed = useCallback((flagText: string) => {
    setSelectedRed(flagText);
    triggerHaptic('selection');
  }, []);

  const handleAcceptCupidHandoff = useCallback(() => {
    setIsCupidHandoff(false);
    triggerGameFeedback('reveal');
  }, []);

  const handleConfirmCandidate = useCallback(() => {
    if (!currentCupid || !selectedGreen || !selectedRed) return;

    const submission: CandidateSubmission = {
      cupidId: currentCupid.id,
      cupidName: currentCupid.name,
      cupidAvatarId: currentCupid.avatarId,
      greenFlag: selectedGreen,
      redFlag: selectedRed,
    };

    setSelectedGreen(null);
    setSelectedRed(null);
    triggerGameFeedback('submit');

    if (isRemote) {
      void submitRemoteCandidateTx(roomCode, submission, localDeviceId);
      return;
    }

    const nextSubmissions = [...state.submissions, submission];
    const done = activeCupidTurn + 1 >= cupids.length;
    setState((curr) => ({
      ...curr,
      submissions: nextSubmissions,
      phase: done ? 'pitching' : 'building',
    }));

    if (done) {
      setIsCupidHandoff(false);
    } else {
      setActiveCupidTurn((prev) => prev + 1);
      setIsCupidHandoff(true);
    }
  }, [activeCupidTurn, cupids.length, currentCupid, isRemote, localDeviceId, roomCode, selectedGreen, selectedRed, state.submissions]);

  const handleSelectWinner = useCallback(
    (cupidId: string) => {
      if (isRemote && !isLocalSingle) return;
      triggerHaptic('selection');
      if (isRemote) {
        void mutateRemoteFlagStateTx(
          roomCode,
          (curr) => ({ ...curr, winningCupidId: cupidId }),
          localDeviceId
        );
      } else {
        setState((curr) => ({ ...curr, winningCupidId: cupidId }));
      }
    },
    [isLocalSingle, isRemote, localDeviceId, roomCode]
  );

  const handleConfirmMatch = useCallback(() => {
    if (!state.winningCupidId) return;
    triggerGameFeedback('result');
    if (isRemote) {
      void mutateRemoteFlagStateTx(
        roomCode,
        (curr) => ({ ...curr, phase: 'result' }),
        localDeviceId
      );
    } else {
      setState((curr) => ({ ...curr, phase: 'result' }));
    }
  }, [isRemote, localDeviceId, roomCode, state.winningCupidId]);

  const handleStartNextRound = useCallback(() => {
    const nextSingleIndex = (state.singleIndex + 1) % Math.max(state.players.length, 1);
    const fresh = createInitialState(state.players, state.category, nextSingleIndex);
    setActiveCupidTurn(0);
    setIsCupidHandoff(false);
    setSelectedGreen(null);
    setSelectedRed(null);
    setHandSeed((prev) => prev + 1);
    triggerGameFeedback('confirm');
    if (isRemote) {
      void saveRemoteFlagState(roomCode, fresh, localDeviceId);
    } else {
      setState(fresh);
    }
  }, [isRemote, localDeviceId, roomCode, state.category, state.players, state.singleIndex]);

  const handleExit = useCallback(
    async (onExitLobby: () => void) => {
      if (isRemote && isHost) {
        try {
          await resetRemoteFlagState(roomCode);
        } catch {
          // Ignore cleanup errors
        }
      }
      onExitLobby();
    },
    [isHost, isRemote, roomCode]
  );

  const winningSubmission = state.submissions.find((item) => item.cupidId === state.winningCupidId);

  return {
    isPt,
    isRemote,
    isHost,
    isLocalSingle,
    isWaitingForOthers,
    players: state.players,
    category: state.category,
    phase: state.phase,
    singlePlayer,
    cupids,
    activeCupidTurn,
    currentCupid,
    isCupidHandoff: isRemote ? false : isCupidHandoff,
    currentHand,
    selectedGreen,
    selectedRed,
    submissions: state.submissions,
    winningCupidId: state.winningCupidId,
    winningSubmission,
    rulesVisible,
    setRulesVisible,
    handleSelectCategory,
    handleRerollHand,
    handleSelectGreen,
    handleSelectRed,
    handleAcceptCupidHandoff,
    handleConfirmCandidate,
    handleSelectWinner,
    handleConfirmMatch,
    handleStartNextRound,
    handleExit,
  };
}
