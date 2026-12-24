import { LinearGradient } from 'expo-linear-gradient';
import { useMemo, useRef } from 'react';
import { PanResponder, View, useWindowDimensions } from 'react-native';
import Animated from 'react-native-reanimated';

import { RevealCardBackFace } from '@/src/features/games/shared/reveal-card/components/RevealCardBackFace';
import { RevealCardFrontFace } from '@/src/features/games/shared/reveal-card/components/RevealCardFrontFace';
import { RevealCardOrnamentLayer } from '@/src/features/games/shared/reveal-card/components/RevealCardOrnamentLayer';
import { useRevealCardAnimation } from '@/src/features/games/shared/reveal-card/hooks/useRevealCardAnimation';
import { revealCardStyles as styles } from '@/src/features/games/shared/reveal-card/styles/revealCardStyles';
import {
  REVEAL_CARD_DEFAULT_HOLD_MS,
  RevealCardProps,
} from '@/src/features/games/shared/reveal-card/types/revealCard.types';
import { buildRevealCardVisualTokens } from '@/src/features/games/shared/reveal-card/utils/revealCardPalette';
import { ELEVATION_STYLES } from '@/src/theme';

const HOLO_SHEEN_COLORS = [
  'rgba(255,255,255,0.6)',
  'rgba(56,189,248,0.18)',
  'rgba(244,114,182,0.16)',
  'rgba(245,158,11,0.14)',
  'rgba(255,255,255,0.45)',
] as const;

export function RevealCard({
  accessibilityLabel,
  content,
  copy,
  holdDurationMs = REVEAL_CARD_DEFAULT_HOLD_MS,
  isLocalReady,
  isRevealed,
  maxHeight,
  onInteractionChange,
  onPressIn,
  onPressOut,
  player,
  theme,
}: RevealCardProps) {
  const { width: viewportWidth, height: viewportHeight } = useWindowDimensions();
  const stageHeight = Math.max(
    304,
    Math.min(maxHeight ?? 432, Math.round(viewportHeight * 0.5))
  );
  const stageWidth = Math.min(
    Math.round(viewportWidth * 0.84),
    Math.round(stageHeight * 0.72),
    322
  );
  const isCompact = stageHeight < 330;

  const visuals = buildRevealCardVisualTokens(theme, content.mode, {
    isRevealed,
    accentColor: content.accentColor,
  });

  const {
    backFaceStyle,
    chargeGlowStyle,
    chargeProgress,
    foilStyle,
    frontFaceStyle,
    isPressing,
    setPressingState,
    shellStyle,
    updateTiltFromDelta,
  } = useRevealCardAnimation({
    holdDurationMs,
    isLocalReady,
    isRevealed,
    mode: content.mode,
  });

  const isDisabled = !player || isLocalReady;
  const callbacksRef = useRef({
    isDisabled,
    onInteractionChange,
    onPressIn,
    onPressOut,
    setPressingState,
    updateTiltFromDelta,
  });
  callbacksRef.current = {
    isDisabled,
    onInteractionChange,
    onPressIn,
    onPressOut,
    setPressingState,
    updateTiltFromDelta,
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => !callbacksRef.current.isDisabled,
        onMoveShouldSetPanResponder: () => !callbacksRef.current.isDisabled,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => {
          callbacksRef.current.onInteractionChange?.(true);
          callbacksRef.current.setPressingState(true);
          callbacksRef.current.onPressIn();
        },
        onPanResponderMove: (_evt, gestureState) => {
          callbacksRef.current.updateTiltFromDelta(gestureState.dx, gestureState.dy);
        },
        onPanResponderRelease: () => {
          callbacksRef.current.setPressingState(false);
          callbacksRef.current.onPressOut();
          callbacksRef.current.onInteractionChange?.(false);
        },
        onPanResponderTerminate: () => {
          callbacksRef.current.setPressingState(false);
          callbacksRef.current.onPressOut();
          callbacksRef.current.onInteractionChange?.(false);
        },
      }),
    []
  );

  return (
    <View
      accessible
      accessibilityLabel={accessibilityLabel ?? (player ? player.name : copy.waitingLabel)}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}
      style={styles.touchRoot}
      {...panResponder.panHandlers}>
      <Animated.View
        style={[
          styles.cardStage,
          ELEVATION_STYLES.hero,
          { width: stageWidth, height: stageHeight, backgroundColor: '#EFF4FF' },
          shellStyle,
        ]}>
        <Animated.View
          style={[
            styles.cardFaceShell,
            frontFaceStyle,
            {
              backgroundColor: '#EFF4FF',
              borderColor: visuals.shellBorderColor,
            },
          ]}>
          <LinearGradient
            colors={visuals.shellToneColors}
            end={{ x: 1, y: 1 }}
            pointerEvents="none"
            start={{ x: 0, y: 0 }}
            style={styles.cardToneBackground}
          />
          {!visuals.paperEffect.enabled ? (
            <LinearGradient
              colors={HOLO_SHEEN_COLORS}
              end={{ x: 1, y: 1 }}
              pointerEvents="none"
              start={{ x: 0, y: 0 }}
              style={styles.cardToneBackground}
            />
          ) : null}
          <Animated.View
            pointerEvents="none"
            style={[
              styles.chargeGlowBorder,
              chargeGlowStyle,
              { borderColor: visuals.chargeBorderColor },
            ]}
          />
          <RevealCardOrnamentLayer
            color={visuals.revealHeaderTintColor}
            intensity="subtle"
            showCompass={false}
          />
          <RevealCardFrontFace
            chargeProgress={chargeProgress}
            copy={copy}
            isCompact={isCompact}
            isPressing={isPressing}
            player={player}
            theme={theme}
            visuals={visuals}
            waitingLabel={copy.waitingLabel}
          />
        </Animated.View>

        <Animated.View
          style={[
            styles.cardFaceShell,
            backFaceStyle,
            {
              backgroundColor: visuals.shellBackgroundColor,
              borderColor: visuals.shellBorderColor,
            },
          ]}>
          <LinearGradient
            colors={visuals.shellToneColors}
            end={{ x: 1, y: 1 }}
            pointerEvents="none"
            start={{ x: 0, y: 0 }}
            style={styles.cardToneBackground}
          />
          {!visuals.paperEffect.enabled ? (
            <LinearGradient
              colors={HOLO_SHEEN_COLORS}
              end={{ x: 1, y: 1 }}
              pointerEvents="none"
              start={{ x: 0, y: 0 }}
              style={styles.cardToneBackground}
            />
          ) : null}
          <Animated.View pointerEvents="none" style={[styles.foilBandWrap, foilStyle]}>
            <LinearGradient
              colors={visuals.foilColors}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.foilBand}
            />
          </Animated.View>
          <RevealCardOrnamentLayer
            color={visuals.revealHeaderTintColor}
            intensity="luminous"
            showCompass={content.mode !== 'number'}
          />
          <RevealCardBackFace
            content={content}
            copy={copy}
            isCompact={isCompact}
            player={player}
            theme={theme}
            visuals={visuals}
          />
        </Animated.View>
      </Animated.View>
    </View>
  );
}
