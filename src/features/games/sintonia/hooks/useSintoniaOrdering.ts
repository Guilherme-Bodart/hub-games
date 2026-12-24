import { Dispatch, MutableRefObject, SetStateAction, useCallback, useRef, useState } from 'react';

import { movePlayerId, swapPlayerIds } from '@/src/features/games/sintonia/logic';
import { setRemoteSintoniaOrder } from '@/src/features/games/sintonia/realtime';
import { SintoniaPhase } from '@/src/features/games/sintonia/types';
import { triggerHaptic } from '@/src/ui/feedback';

export const SPECTRUM_ROW_GAP = 8;
const FALLBACK_ROW_HEIGHT = 64;
const ORDER_SYNC_DEBOUNCE_MS = 260;

type UseSintoniaOrderingParams = {
  phase: SintoniaPhase;
  canEditOrder: boolean;
  isRemoteRealtime: boolean;
  roomCode: string;
  localDeviceId: string;
  orderSyncTimerRef: MutableRefObject<ReturnType<typeof setTimeout> | null>;
  localOrderLockUntilRef: MutableRefObject<number>;
  setOrderedPlayerIds: Dispatch<SetStateAction<string[]>>;
};

export function useSintoniaOrdering({
  phase,
  canEditOrder,
  isRemoteRealtime,
  roomCode,
  localDeviceId,
  orderSyncTimerRef,
  localOrderLockUntilRef,
  setOrderedPlayerIds,
}: UseSintoniaOrderingParams) {
  const [rowHeight, setRowHeight] = useState(FALLBACK_ROW_HEIGHT);
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);
  const [dragTargetIndex, setDragTargetIndex] = useState<number | null>(null);
  const lastPreviewIndexRef = useRef<number | null>(null);
  const selectedPlayerIdRef = useRef<string | null>(null);
  const rowHeightRef = useRef(rowHeight);
  rowHeightRef.current = rowHeight;
  const orderingGuardRef = useRef({ phase, canEditOrder });
  orderingGuardRef.current = { phase, canEditOrder };

  const setSelectedPlayer = useCallback((nextId: string | null) => {
    selectedPlayerIdRef.current = nextId;
    setSelectedPlayerId(nextId);
  }, []);

  const scheduleRemoteSync = useCallback(
    (nextOrder: string[]) => {
      if (!isRemoteRealtime) {
        return;
      }
      localOrderLockUntilRef.current = Date.now() + 1400;
      if (orderSyncTimerRef.current) {
        clearTimeout(orderSyncTimerRef.current);
      }
      orderSyncTimerRef.current = setTimeout(() => {
        localOrderLockUntilRef.current = Date.now() + 1000;
        void setRemoteSintoniaOrder(roomCode, nextOrder, localDeviceId).catch(() => undefined);
      }, ORDER_SYNC_DEBOUNCE_MS);
    },
    [isRemoteRealtime, localDeviceId, localOrderLockUntilRef, orderSyncTimerRef, roomCode]
  );

  const handleOrderingCardMeasure = useCallback((layout: { width: number; height: number }) => {
    if (layout.height <= 0) {
      return;
    }
    setRowHeight((current) => (Math.abs(current - layout.height) < 1 ? current : layout.height));
  }, []);

  const onDragPreview = useCallback(
    (playerId: string, dragY: number) => {
      if (orderingGuardRef.current.phase !== 'ordering' || !orderingGuardRef.current.canEditOrder) {
        return;
      }
      const rowStep = rowHeightRef.current + SPECTRUM_ROW_GAP;
      setOrderedPlayerIds((currentOrder) => {
        const fromIndex = currentOrder.indexOf(playerId);
        if (fromIndex < 0) {
          return currentOrder;
        }
        const deltaRows = Math.round(dragY / rowStep);
        const nextIndex = Math.max(0, Math.min(currentOrder.length - 1, fromIndex + deltaRows));

        if (lastPreviewIndexRef.current !== nextIndex) {
          lastPreviewIndexRef.current = nextIndex;
          setDragTargetIndex(nextIndex);
          triggerHaptic('selection');
        }
        return currentOrder;
      });
    },
    [setOrderedPlayerIds]
  );

  const onDropPlayer = useCallback(
    (playerId: string, dragY: number): boolean => {
      lastPreviewIndexRef.current = null;
      setDragTargetIndex(null);

      if (orderingGuardRef.current.phase !== 'ordering' || !orderingGuardRef.current.canEditOrder) {
        return false;
      }

      let moved = false;
      const rowStep = rowHeightRef.current + SPECTRUM_ROW_GAP;

      setOrderedPlayerIds((currentOrder) => {
        const fromIndex = currentOrder.indexOf(playerId);
        if (fromIndex < 0) {
          return currentOrder;
        }
        const deltaRows = Math.round(dragY / rowStep);
        const toIndex = Math.max(0, Math.min(currentOrder.length - 1, fromIndex + deltaRows));
        if (toIndex === fromIndex) {
          return currentOrder;
        }
        const nextOrder = movePlayerId(currentOrder, fromIndex, toIndex);
        moved = true;
        setSelectedPlayer(null);
        scheduleRemoteSync(nextOrder);
        triggerHaptic('impactLight');
        return nextOrder;
      });

      return moved;
    },
    [scheduleRemoteSync, setOrderedPlayerIds, setSelectedPlayer]
  );

  const onTapPlayer = useCallback(
    (playerId: string) => {
      if (orderingGuardRef.current.phase !== 'ordering' || !orderingGuardRef.current.canEditOrder) {
        return;
      }

      const currentSelected = selectedPlayerIdRef.current;

      if (!currentSelected) {
        setSelectedPlayer(playerId);
        triggerHaptic('selection');
        return;
      }

      if (currentSelected === playerId) {
        setSelectedPlayer(null);
        triggerHaptic('selection');
        return;
      }

      setSelectedPlayer(null);
      setOrderedPlayerIds((currentOrder) => {
        const indexA = currentOrder.indexOf(currentSelected);
        const indexB = currentOrder.indexOf(playerId);
        if (indexA < 0 || indexB < 0 || indexA === indexB) {
          return currentOrder;
        }
        const nextOrder = swapPlayerIds(currentOrder, indexA, indexB);
        scheduleRemoteSync(nextOrder);
        triggerHaptic('impactLight');
        return nextOrder;
      });
    },
    [scheduleRemoteSync, setOrderedPlayerIds, setSelectedPlayer]
  );

  return {
    selectedPlayerId,
    dragTargetIndex,
    handleOrderingCardMeasure,
    onDragPreview,
    onDropPlayer,
    onTapPlayer,
  };
}
