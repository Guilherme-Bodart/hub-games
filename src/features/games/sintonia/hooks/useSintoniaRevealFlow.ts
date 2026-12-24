import { Dispatch, MutableRefObject, SetStateAction, useCallback } from 'react';

import {
  createHiddenRevealMap,
  createPlayersMap,
  evaluateRevealStep,
} from '@/src/features/games/sintonia/logic';
import {
  applyRemoteSintoniaRevealStep,
  finishRemoteSintoniaRound,
  startRemoteSintoniaReveal,
} from '@/src/features/games/sintonia/realtime';
import {
  SintoniaPhase,
  SintoniaRevealFeedback,
  SintoniaRound,
  SintoniaRoundResult,
} from '@/src/features/games/sintonia/types';
import { triggerGameFeedback, triggerHaptic } from '@/src/ui/feedback';

const REVEAL_INTERVAL_MS = 500;
const POST_FAILURE_INTERVAL_MS = 450;
const FAILURE_DRAMATIC_PAUSE_MS = 650;

const waitWithTrackedTimer = (
  timersRef: MutableRefObject<Array<ReturnType<typeof setTimeout>>>,
  durationMs: number
): Promise<void> =>
  new Promise((resolve) => {
    const timeoutId = setTimeout(resolve, durationMs);
    timersRef.current.push(timeoutId);
  });

type UseSintoniaRevealFlowParams = {
  round: SintoniaRound | null;
  phase: SintoniaPhase;
  orderedPlayerIds: string[];
  streak: number;
  isRemoteRealtime: boolean;
  canControlCriticalActions: boolean;
  roomCode: string;
  localDeviceId: string;
  timersRef: MutableRefObject<Array<ReturnType<typeof setTimeout>>>;
  isMountedRef: MutableRefObject<boolean>;
  clearTimers: () => void;
  setPhase: Dispatch<SetStateAction<SintoniaPhase>>;
  setRoundResult: Dispatch<SetStateAction<SintoniaRoundResult>>;
  setRevealedById: Dispatch<SetStateAction<Record<string, SintoniaRevealFeedback>>>;
  setRevealedCount: Dispatch<SetStateAction<number>>;
  setActiveSecretPlayerId: Dispatch<SetStateAction<string | null>>;
  setRoundError: Dispatch<SetStateAction<boolean>>;
  setStreak: Dispatch<SetStateAction<number>>;
};

export function useSintoniaRevealFlow({
  round,
  phase,
  orderedPlayerIds,
  streak,
  isRemoteRealtime,
  canControlCriticalActions,
  roomCode,
  localDeviceId,
  timersRef,
  isMountedRef,
  clearTimers,
  setPhase,
  setRoundResult,
  setRevealedById,
  setRevealedCount,
  setActiveSecretPlayerId,
  setRoundError,
  setStreak,
}: UseSintoniaRevealFlowParams) {
  const revealOrder = useCallback(async () => {
    if (!round || phase !== 'ordering') {
      return;
    }

    try {
      const playersById = createPlayersMap(round.players);
      const hiddenMap = createHiddenRevealMap(round.players);
      clearTimers();

      if (!isRemoteRealtime) {
        setPhase('revealing');
        setRoundResult('pending');
        setRevealedById(hiddenMap);
        setRevealedCount(0);
        setActiveSecretPlayerId(null);
      } else {
        if (!canControlCriticalActions) {
          return;
        }
        await startRemoteSintoniaReveal(roomCode, hiddenMap, localDeviceId);
      }

      let previousNumber: number | null = null;
      let hasFailure = false;

      for (let index = 0; index < orderedPlayerIds.length; index += 1) {
        const delayMs = hasFailure ? POST_FAILURE_INTERVAL_MS : REVEAL_INTERVAL_MS;
        await waitWithTrackedTimer(timersRef, delayMs);

        if (!isMountedRef.current) {
          return;
        }

        const player = playersById[orderedPlayerIds[index]];
        if (!player) {
          continue;
        }

        const { isCorrect, nextPrevious } = evaluateRevealStep(previousNumber, player.secretNumber);
        previousNumber = nextPrevious;
        const isFirstFailure = !isCorrect && !hasFailure;

        if (!isCorrect) {
          hasFailure = true;
        }

        const feedback: SintoniaRevealFeedback = isCorrect ? 'correct' : 'incorrect';

        if (!isRemoteRealtime) {
          setRevealedCount(index + 1);
          setRevealedById((currentState) => ({ ...currentState, [player.id]: feedback }));
        } else {
          await applyRemoteSintoniaRevealStep(
            roomCode,
            player.id,
            feedback,
            index + 1,
            localDeviceId
          );
        }

        if (isCorrect) {
          triggerGameFeedback('confirm');
        } else {
          triggerGameFeedback('warning', { haptics: false });
          triggerHaptic('impactHeavy');
          if (isFirstFailure && index < orderedPlayerIds.length - 1) {
            await waitWithTrackedTimer(timersRef, FAILURE_DRAMATIC_PAUSE_MS);
          }
        }
      }

      const nextStreak = hasFailure ? 0 : streak + 1;

      if (!isRemoteRealtime) {
        setStreak(nextStreak);
        setRoundResult(hasFailure ? 'failure' : 'success');
        setPhase('finished');
      } else {
        await finishRemoteSintoniaRound(
          roomCode,
          hasFailure ? 'failure' : 'success',
          localDeviceId,
          nextStreak
        );
      }

      triggerGameFeedback(hasFailure ? 'error' : 'result');
    } catch {
      if (!isRemoteRealtime) {
        setRoundError(true);
      }
    }
  }, [
    canControlCriticalActions,
    clearTimers,
    isMountedRef,
    isRemoteRealtime,
    localDeviceId,
    orderedPlayerIds,
    phase,
    roomCode,
    round,
    setActiveSecretPlayerId,
    setPhase,
    setRevealedById,
    setRevealedCount,
    setRoundError,
    setRoundResult,
    setStreak,
    streak,
    timersRef,
  ]);

  return { revealOrder };
}
