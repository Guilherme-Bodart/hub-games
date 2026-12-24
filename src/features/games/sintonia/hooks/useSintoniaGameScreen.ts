import { useEffect, useMemo, useState } from 'react';

import {
  SintoniaPhase,
  SintoniaRound,
  SintoniaRoundResult,
} from '@/src/features/games/sintonia/types';
import { TranslationKey } from '@/src/i18n/types';

type TranslateFn = (key: TranslationKey, params?: Record<string, number | string>) => string;

type UseSintoniaGameScreenParams = {
  phase: SintoniaPhase;
  roundResult: SintoniaRoundResult;
  isRemoteRealtime: boolean;
  canControlCriticalActions: boolean;
  realtimeStatus: string;
  round: SintoniaRound | null;
  roundError: boolean;
  isSecretWaitingOthers: boolean;
  setShellPhase?: (phase: string) => void;
  t: TranslateFn;
};

export function useSintoniaGameScreen({
  phase,
  roundResult,
  isRemoteRealtime,
  canControlCriticalActions,
  realtimeStatus,
  round,
  roundError,
  isSecretWaitingOthers,
  setShellPhase,
  t,
}: UseSintoniaGameScreenParams) {
  const [rulesVisible, setRulesVisible] = useState(false);

  const phaseBadgeLabel = useMemo(
    () =>
      phase === 'secrets'
        ? t('sintonia.secretPhaseTitle')
        : phase === 'ordering'
          ? t('sintonia.orderingPhaseTitle')
          : phase === 'revealing'
            ? t('sintonia.revealingPhaseTitle')
            : roundResult === 'success'
              ? t('sintonia.successTitle')
              : t('sintonia.failureTitle'),
    [phase, roundResult, t]
  );

  const phaseHeaderLabel = useMemo(
    () =>
      phase === 'secrets'
        ? t('sintonia.phaseLabelReveal')
        : phase === 'ordering'
          ? t('sintonia.phaseLabelOrdering')
          : phase === 'revealing'
            ? t('sintonia.phaseLabelChecking')
            : t('sintonia.phaseLabelResult'),
    [phase, t]
  );

  const dockHelperText =
    phase === 'secrets'
      ? isSecretWaitingOthers
        ? t('sintonia.secretWaitingOthers')
        : t('sintonia.secretPhaseHint')
      : phase === 'ordering'
        ? t('sintonia.tapToSwapHint')
        : phase === 'revealing'
          ? t('sintonia.revealingWait')
          : undefined;

  const canAdvancePhase = !isRemoteRealtime || canControlCriticalActions;

  const topBarStatusTone: 'error' | 'warning' | 'success' =
    realtimeStatus === 'error'
      ? 'error'
      : realtimeStatus === 'connecting' ||
          realtimeStatus === 'reconnecting' ||
          realtimeStatus === 'idle'
        ? 'warning'
        : 'success';

  useEffect(() => {
    if (!round && !roundError) {
      return;
    }

    if (roundError) {
      setShellPhase?.(t('game.unavailableTitle'));
      return;
    }

    setShellPhase?.(phaseBadgeLabel);
  }, [phaseBadgeLabel, round, roundError, setShellPhase, t]);

  return {
    rulesVisible,
    setRulesVisible,
    phaseBadgeLabel,
    phaseHeaderLabel,
    playersSectionLabel: t('common.players'),
    dockHelperText,
    canAdvancePhase,
    topBarStatusTone,
  };
}
