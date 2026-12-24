import { Dispatch, MutableRefObject, SetStateAction, useCallback, useEffect, useRef } from 'react';

import {
  createDevicesReadyMap,
  createHiddenRevealMap,
  createSintoniaRound,
  pickSintoniaTheme,
} from '@/src/features/games/sintonia/logic';
import {
  initializeRemoteSintoniaRound,
  remoteSintoniaStateExists,
  subscribeRemoteSintoniaState,
  updateRemoteSintoniaTheme,
} from '@/src/features/games/sintonia/realtime';
import {
  SintoniaPhase,
  SintoniaRevealFeedback,
  SintoniaRound,
  SintoniaRoundResult,
} from '@/src/features/games/sintonia/types';
import { GameRuntimeScreenProps } from '@/src/features/games/types';
import { Locale } from '@/src/i18n/types';
import { triggerGameFeedback } from '@/src/ui/feedback';

type UseSintoniaRoundLifecycleParams = {
  lobby: GameRuntimeScreenProps['lobby'];
  locale: Locale;
  isRemoteRealtime: boolean;
  canControlCriticalActions: boolean;
  roomCode: string;
  localDeviceId: string;
  streak: number;
  clearTimers: () => void;
  latestLobbyRef: MutableRefObject<GameRuntimeScreenProps['lobby']>;
  localOrderLockUntilRef: MutableRefObject<number>;
  isMountedRef: MutableRefObject<boolean>;
  hasBootstrappedRemoteRoundRef: MutableRefObject<boolean>;
  setRound: Dispatch<SetStateAction<SintoniaRound | null>>;
  setPhase: Dispatch<SetStateAction<SintoniaPhase>>;
  setRoundResult: Dispatch<SetStateAction<SintoniaRoundResult>>;
  setOrderedPlayerIds: Dispatch<SetStateAction<string[]>>;
  setRevealedById: Dispatch<SetStateAction<Record<string, SintoniaRevealFeedback>>>;
  setRevealedCount: Dispatch<SetStateAction<number>>;
  setDevicesReadyById: Dispatch<SetStateAction<Record<string, boolean>>>;
  setActiveSecretPlayerId: Dispatch<SetStateAction<string | null>>;
  setRoundError: Dispatch<SetStateAction<boolean>>;
  setStreak: Dispatch<SetStateAction<number>>;
};

export function useSintoniaRoundLifecycle({
  lobby,
  locale,
  isRemoteRealtime,
  canControlCriticalActions,
  roomCode,
  localDeviceId,
  streak,
  clearTimers,
  latestLobbyRef,
  localOrderLockUntilRef,
  isMountedRef,
  hasBootstrappedRemoteRoundRef,
  setRound,
  setPhase,
  setRoundResult,
  setOrderedPlayerIds,
  setRevealedById,
  setRevealedCount,
  setDevicesReadyById,
  setActiveSecretPlayerId,
  setRoundError,
  setStreak,
}: UseSintoniaRoundLifecycleParams) {
  const usedThemesRef = useRef<string[]>([]);
  const streakRef = useRef(streak);
  const didInitLocalRef = useRef(false);

  useEffect(() => {
    streakRef.current = streak;
  }, [streak]);

  useEffect(() => {
    latestLobbyRef.current = lobby;
  }, [latestLobbyRef, lobby]);

  const recordUsedTheme = useCallback((prompt: string) => {
    if (!usedThemesRef.current.includes(prompt)) {
      usedThemesRef.current = [...usedThemesRef.current, prompt];
    }
  }, []);

  const initializeRound = useCallback(() => {
    clearTimers();
    try {
      const nextRound = createSintoniaRound({
        lobby: latestLobbyRef.current,
        locale,
        excludeThemes: usedThemesRef.current,
      });
      recordUsedTheme(nextRound.theme);
      setRound(nextRound);
      setOrderedPlayerIds(nextRound.initialOrder);
      setRevealedById(createHiddenRevealMap(nextRound.players));
      setPhase('secrets');
      setRoundResult('pending');
      setRevealedCount(0);
      setDevicesReadyById(createDevicesReadyMap(nextRound.players));
      setActiveSecretPlayerId(null);
      setRoundError(false);
    } catch {
      setRound(null);
      setRoundError(true);
    }
  }, [
    clearTimers,
    latestLobbyRef,
    locale,
    recordUsedTheme,
    setActiveSecretPlayerId,
    setDevicesReadyById,
    setOrderedPlayerIds,
    setPhase,
    setRevealedById,
    setRevealedCount,
    setRound,
    setRoundError,
    setRoundResult,
  ]);

  useEffect(() => {
    isMountedRef.current = true;
    if (!isRemoteRealtime && !didInitLocalRef.current) {
      didInitLocalRef.current = true;
      initializeRound();
      hasBootstrappedRemoteRoundRef.current = false;
    }
    return () => {
      isMountedRef.current = false;
      didInitLocalRef.current = false;
      clearTimers();
    };
  }, [clearTimers, hasBootstrappedRemoteRoundRef, initializeRound, isMountedRef, isRemoteRealtime]);

  const initializeRemoteRoundIfNeeded = useCallback(async () => {
    if (!isRemoteRealtime || !canControlCriticalActions || hasBootstrappedRemoteRoundRef.current) {
      return;
    }

    hasBootstrappedRemoteRoundRef.current = true;
    try {
      const alreadyExists = await remoteSintoniaStateExists(roomCode);
      if (alreadyExists) {
        return;
      }

      const nextRound = createSintoniaRound({
        lobby: latestLobbyRef.current,
        locale,
        excludeThemes: usedThemesRef.current,
      });
      recordUsedTheme(nextRound.theme);
      await initializeRemoteSintoniaRound(roomCode, nextRound, localDeviceId, streakRef.current);
    } catch {
      hasBootstrappedRemoteRoundRef.current = false;
    }
  }, [
    canControlCriticalActions,
    hasBootstrappedRemoteRoundRef,
    isRemoteRealtime,
    latestLobbyRef,
    locale,
    localDeviceId,
    recordUsedTheme,
    roomCode,
  ]);

  useEffect(() => {
    if (!isRemoteRealtime) {
      return;
    }

    return subscribeRemoteSintoniaState({
      roomCode,
      localDeviceId,
      onState: (remoteState) => {
        if (!remoteState) {
          void initializeRemoteRoundIfNeeded();
          return;
        }
        recordUsedTheme(remoteState.round.theme);
        setRound((prev) =>
          prev &&
          prev.id === remoteState.round.id &&
          prev.theme === remoteState.round.theme &&
          prev.themeScaleLow === remoteState.round.themeScaleLow &&
          prev.themeScaleHigh === remoteState.round.themeScaleHigh
            ? prev
            : remoteState.round
        );
        setPhase(remoteState.phase);
        setRoundResult(remoteState.roundResult);
        const isLockedSelfEcho =
          remoteState.phase === 'ordering' &&
          remoteState.updatedByDeviceId === localDeviceId &&
          Date.now() < localOrderLockUntilRef.current;
        if (!isLockedSelfEcho) {
          setOrderedPlayerIds((prev) =>
            prev.length === remoteState.orderedPlayerIds.length &&
            prev.every((id, i) => id === remoteState.orderedPlayerIds[i])
              ? prev
              : remoteState.orderedPlayerIds
          );
        }
        setRevealedById(remoteState.revealedById);
        setRevealedCount(remoteState.revealedCount);
        setDevicesReadyById(remoteState.devicesReadyById);
        setStreak(remoteState.streak);
        setRoundError(false);
      },
      onError: () => undefined,
    });
  }, [
    initializeRemoteRoundIfNeeded,
    isRemoteRealtime,
    localDeviceId,
    localOrderLockUntilRef,
    recordUsedTheme,
    roomCode,
    setDevicesReadyById,
    setOrderedPlayerIds,
    setPhase,
    setRevealedById,
    setRevealedCount,
    setRound,
    setRoundError,
    setRoundResult,
    setStreak,
  ]);

  const startNewRound = useCallback(async () => {
    if (!isRemoteRealtime) {
      initializeRound();
      return;
    }
    if (!canControlCriticalActions) {
      return;
    }

    try {
      const nextRound = createSintoniaRound({
        lobby: latestLobbyRef.current,
        locale,
        excludeThemes: usedThemesRef.current,
      });
      recordUsedTheme(nextRound.theme);
      await initializeRemoteSintoniaRound(roomCode, nextRound, localDeviceId, streakRef.current);
    } catch {
      // Keep current state intact if remote creation fails.
    }
  }, [
    canControlCriticalActions,
    initializeRound,
    isRemoteRealtime,
    latestLobbyRef,
    locale,
    localDeviceId,
    recordUsedTheme,
    roomCode,
  ]);

  const rerollTheme = useCallback(async () => {
    if (isRemoteRealtime && !canControlCriticalActions) {
      return;
    }
    const nextTheme = pickSintoniaTheme(locale, usedThemesRef.current);
    recordUsedTheme(nextTheme.prompt);
    triggerGameFeedback('confirm');

    setRound((current) =>
      current
        ? {
            ...current,
            theme: nextTheme.prompt,
            themeScaleLow: nextTheme.lowLabel,
            themeScaleHigh: nextTheme.highLabel,
          }
        : current
    );

    if (isRemoteRealtime) {
      try {
        await updateRemoteSintoniaTheme(
          roomCode,
          nextTheme.prompt,
          nextTheme.lowLabel,
          nextTheme.highLabel,
          localDeviceId
        );
      } catch {
        // Subscription will restore authoritative state if needed.
      }
    }
  }, [canControlCriticalActions, isRemoteRealtime, locale, localDeviceId, recordUsedTheme, roomCode, setRound]);

  return {
    initializeRound,
    startNewRound,
    rerollTheme,
  };
}
