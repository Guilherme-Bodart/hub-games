import { Dispatch, MutableRefObject, SetStateAction, useCallback, useEffect } from 'react';

import { ImpostorRound } from '@/src/features/games/impostor/types';

type UseImpostorPhaseTimersParams = {
  round: ImpostorRound | null;
  clueTurnSeconds: number;
  currentClueTurnKey: string | null;
  pendingClueTurnKeyRef: MutableRefObject<string | null>;
  latestClueInputRef: MutableRefObject<string>;
  canSubmitClue: boolean;
  isClueCycleComplete: boolean;
  handleAutoSubmitClue: (draft: string) => void;
  localRevealPlayersCount: number;
  currentRevealPlayerId: string | null;
  setHeldRevealId: Dispatch<SetStateAction<string | null>>;
  setRevealPlayerIndex: Dispatch<SetStateAction<number>>;
  setClueTurnRemainingSeconds: Dispatch<SetStateAction<number>>;
};

export function useImpostorPhaseTimers({
  round,
  clueTurnSeconds,
  currentClueTurnKey,
  pendingClueTurnKeyRef,
  latestClueInputRef,
  canSubmitClue,
  isClueCycleComplete,
  handleAutoSubmitClue,
  localRevealPlayersCount,
  currentRevealPlayerId,
  setHeldRevealId,
  setRevealPlayerIndex,
  setClueTurnRemainingSeconds,
}: UseImpostorPhaseTimersParams) {
  useEffect(() => {
    if (pendingClueTurnKeyRef.current && pendingClueTurnKeyRef.current !== currentClueTurnKey) {
      pendingClueTurnKeyRef.current = null;
    }
  }, [currentClueTurnKey, pendingClueTurnKeyRef]);

  useEffect(() => {
    setRevealPlayerIndex(0);
  }, [round?.id, setRevealPlayerIndex]);

  useEffect(() => {
    if (round?.phase !== 'reveal') {
      setRevealPlayerIndex(0);
      return;
    }
    setRevealPlayerIndex((current) => Math.max(0, Math.min(current, localRevealPlayersCount - 1)));
  }, [localRevealPlayersCount, round?.phase, setRevealPlayerIndex]);

  useEffect(() => {
    setHeldRevealId(null);
  }, [currentRevealPlayerId, setHeldRevealId]);

  const handleAdvanceRevealPlayer = useCallback(() => {
    setHeldRevealId(null);
    setRevealPlayerIndex((current) => Math.min(current + 1, Math.max(localRevealPlayersCount - 1, 0)));
  }, [localRevealPlayersCount, setHeldRevealId, setRevealPlayerIndex]);

  useEffect(() => {
    if (round?.phase !== 'clues') {
      setClueTurnRemainingSeconds(clueTurnSeconds);
      return;
    }

    const tick = () => {
      const deadline = round.activeTurnStartedAt + clueTurnSeconds * 1000;
      const remainingMs = Math.max(0, deadline - Date.now());
      setClueTurnRemainingSeconds(Math.max(0, Math.ceil(remainingMs / 1000)));
    };

    tick();
    const intervalId = setInterval(tick, 250);
    return () => clearInterval(intervalId);
  }, [clueTurnSeconds, round?.activeTurnStartedAt, round?.phase, setClueTurnRemainingSeconds]);

  useEffect(() => {
    if (
      !round ||
      round.phase !== 'clues' ||
      !canSubmitClue ||
      isClueCycleComplete ||
      pendingClueTurnKeyRef.current === currentClueTurnKey
    ) {
      return;
    }

    const deadline = round.activeTurnStartedAt + clueTurnSeconds * 1000;
    const timeoutMs = Math.max(0, deadline - Date.now());
    const timeoutId = setTimeout(() => {
      handleAutoSubmitClue(latestClueInputRef.current);
    }, timeoutMs);

    return () => clearTimeout(timeoutId);
  }, [
    canSubmitClue,
    clueTurnSeconds,
    currentClueTurnKey,
    handleAutoSubmitClue,
    isClueCycleComplete,
    latestClueInputRef,
    pendingClueTurnKeyRef,
    round,
  ]);

  return { handleAdvanceRevealPlayer };
}
