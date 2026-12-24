import { useCallback, useEffect, useMemo, useRef } from 'react';
import { LayoutChangeEvent, PanResponder } from 'react-native';
import {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { SintoniaRevealFeedback } from '@/src/features/games/sintonia/types';

const TAP_DISTANCE_THRESHOLD = 6;

type UseOrderingCardDragParams = {
  playerId: string;
  revealFeedback: SintoniaRevealFeedback;
  isDragEnabled: boolean;
  onTap: (playerId: string) => void;
  onDragPreview: (playerId: string, dragY: number) => void;
  onDrop: (playerId: string, dragY: number) => boolean;
  onDragStateChange?: (dragging: boolean) => void;
  onMeasure?: (layout: { width: number; height: number }) => void;
};

export function useOrderingCardDrag({
  playerId,
  revealFeedback,
  isDragEnabled,
  onTap,
  onDragPreview,
  onDrop,
  onDragStateChange,
  onMeasure,
}: UseOrderingCardDragParams) {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const scale = useSharedValue(1);
  const isDragging = useSharedValue(0);
  const flipProgress = useSharedValue(revealFeedback === 'hidden' ? 0 : 1);
  const prevFeedbackRef = useRef<SintoniaRevealFeedback>(revealFeedback);

  const callbacksRef = useRef({
    isDragEnabled,
    onTap,
    onDragPreview,
    onDrop,
    onDragStateChange,
    playerId,
  });
  callbacksRef.current = {
    isDragEnabled,
    onTap,
    onDragPreview,
    onDrop,
    onDragStateChange,
    playerId,
  };

  useEffect(() => {
    const prev = prevFeedbackRef.current;
    prevFeedbackRef.current = revealFeedback;

    flipProgress.value = withTiming(revealFeedback === 'hidden' ? 0 : 1, {
      duration: 300,
      easing: Easing.out(Easing.cubic),
    });

    if (prev === 'hidden' && revealFeedback === 'correct') {
      scale.value = withSequence(
        withTiming(1.04, { duration: 120, easing: Easing.out(Easing.quad) }),
        withTiming(1, { duration: 150, easing: Easing.out(Easing.cubic) })
      );
    }

    if (prev === 'hidden' && revealFeedback === 'incorrect') {
      translateX.value = withSequence(
        withTiming(-8, { duration: 48 }),
        withTiming(8, { duration: 50 }),
        withTiming(-6, { duration: 48 }),
        withTiming(6, { duration: 48 }),
        withTiming(-3, { duration: 45 }),
        withTiming(0, { duration: 45 })
      );
    }
  }, [flipProgress, revealFeedback, scale, translateX]);

  const dragStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
    zIndex: isDragging.value > 0 ? 40 : 0,
  }));

  const frontFaceStyle = useAnimatedStyle(() => ({
    transform: [
      { perspective: 900 },
      { rotateX: `${interpolate(flipProgress.value, [0, 1], [0, 180])}deg` },
    ],
    opacity: interpolate(flipProgress.value, [0, 0.48, 0.5, 1], [1, 1, 0, 0]),
  }));

  const backFaceStyle = useAnimatedStyle(() => ({
    transform: [
      { perspective: 900 },
      { rotateX: `${interpolate(flipProgress.value, [0, 1], [-180, 0])}deg` },
    ],
    opacity: interpolate(flipProgress.value, [0, 0.5, 0.52, 1], [0, 0, 1, 1]),
  }));

  const handleLayout = useCallback(
    (event: LayoutChangeEvent) => {
      if (!onMeasure) {
        return;
      }
      const { width, height } = event.nativeEvent.layout;
      if (width > 0 && height > 0) {
        onMeasure({ width, height });
      }
    },
    [onMeasure]
  );

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => callbacksRef.current.isDragEnabled,
        onMoveShouldSetPanResponder: (_, gestureState) =>
          callbacksRef.current.isDragEnabled && Math.abs(gestureState.dy) > TAP_DISTANCE_THRESHOLD,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => {
          if (!callbacksRef.current.isDragEnabled) {
            return;
          }
          scale.value = withTiming(1.025, { duration: 100 });
        },
        onPanResponderMove: (_, gestureState) => {
          if (!callbacksRef.current.isDragEnabled) {
            return;
          }
          if (Math.abs(gestureState.dy) >= TAP_DISTANCE_THRESHOLD) {
            if (isDragging.value === 0) {
              isDragging.value = 1;
              callbacksRef.current.onDragStateChange?.(true);
            }
            translateY.value = gestureState.dy;
            callbacksRef.current.onDragPreview(callbacksRef.current.playerId, gestureState.dy);
          }
        },
        onPanResponderRelease: (_, gestureState) => {
          const wasDragging = isDragging.value > 0;
          isDragging.value = 0;
          callbacksRef.current.onDragStateChange?.(false);

          if (!callbacksRef.current.isDragEnabled) {
            translateY.value = withTiming(0, { duration: 150, easing: Easing.out(Easing.cubic) });
            scale.value = withTiming(1, { duration: 120 });
            return;
          }

          if (!wasDragging && Math.abs(gestureState.dy) < TAP_DISTANCE_THRESHOLD) {
            scale.value = withTiming(1, { duration: 100 });
            callbacksRef.current.onTap(callbacksRef.current.playerId);
            return;
          }

          const moved = callbacksRef.current.onDrop(callbacksRef.current.playerId, gestureState.dy);
          if (moved) {
            translateY.value = 0;
            scale.value = withTiming(1, { duration: 120, easing: Easing.out(Easing.cubic) });
            return;
          }

          translateY.value = withTiming(0, { duration: 150, easing: Easing.out(Easing.cubic) });
          scale.value = withTiming(1, { duration: 120, easing: Easing.out(Easing.cubic) });
        },
        onPanResponderTerminate: () => {
          isDragging.value = 0;
          callbacksRef.current.onDragStateChange?.(false);
          translateY.value = withTiming(0, { duration: 150, easing: Easing.out(Easing.cubic) });
          scale.value = withTiming(1, { duration: 100 });
        },
      }),
    [isDragging, scale, translateY]
  );

  return {
    panHandlers: panResponder.panHandlers,
    handleLayout,
    dragStyle,
    frontFaceStyle,
    backFaceStyle,
  };
}
