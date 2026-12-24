import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Text, View } from 'react-native';
import Animated, { SharedValue, useAnimatedStyle } from 'react-native-reanimated';

import { RevealCardCompassSvg } from '@/src/features/games/shared/reveal-card/components/RevealCardOrnamentLayer';
import { revealCardStyles as styles } from '@/src/features/games/shared/reveal-card/styles/revealCardStyles';
import {
  RevealCardCopy,
  RevealCardPlayer,
  RevealCardVisualTokens,
} from '@/src/features/games/shared/reveal-card/types/revealCard.types';
import { ThemeTokens } from '@/src/theme/types';
import { AvatarSprite } from '@/src/ui/atoms';

type RevealCardFrontFaceProps = {
  chargeProgress: SharedValue<number>;
  copy: RevealCardCopy;
  isCompact: boolean;
  isPressing: boolean;
  player: RevealCardPlayer | null;
  theme: ThemeTokens;
  visuals: RevealCardVisualTokens;
  waitingLabel: string;
};

export function RevealCardFrontFace({
  chargeProgress,
  copy,
  isCompact,
  isPressing,
  player,
  theme,
  visuals,
  waitingLabel,
}: RevealCardFrontFaceProps) {
  const [trackWidth, setTrackWidth] = useState(180);
  const compassSize = isCompact ? 168 : 206;
  const haloSize = isCompact ? 96 : 118;
  const avatarSize = isCompact ? 76 : 94;

  const avatarHaloStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + chargeProgress.value * 0.08 }],
  }));

  const progressFillStyle = useAnimatedStyle(() => ({
    width: Math.max(0, Math.min(trackWidth, trackWidth * chargeProgress.value)),
    opacity: chargeProgress.value > 0.01 ? 1 : 0,
  }));

  const hintText = isPressing ? copy.chargingLabel : copy.holdHintLabel;

  return (
    <View style={[styles.flipFace, isCompact ? styles.flipFaceCompact : null]}>
      {player ? (
        <>
          <View
            style={[
              styles.frontTopRow,
              { minHeight: copy.passPillLabel || player.isHost ? 28 : 8 },
            ]}>
            {copy.passPillLabel ? (
              <Text
                numberOfLines={1}
                style={[
                  styles.passText,
                  {
                    color: visuals.revealHeaderTintColor,
                    fontFamily: theme.semantic.typography.bodyFamily,
                    fontWeight: theme.semantic.typography.bodyWeight,
                  },
                ]}>
                {copy.passPillLabel}
              </Text>
            ) : (
              <View />
            )}

            {player.isHost ? (
              <View
                style={[
                  styles.hostBadge,
                  { backgroundColor: visuals.hostBadgeBackgroundColor },
                ]}>
                <Ionicons name="star" size={14} color={visuals.hostBadgeTintColor} />
              </View>
            ) : null}
          </View>

          <View style={styles.frontCenter}>
            <View
              style={[
                styles.avatarCompassStage,
                { width: compassSize, height: compassSize },
              ]}>
              <RevealCardCompassSvg
                color={visuals.revealHeaderTintColor}
                size={compassSize}
                opacity={0.14}
              />
              <Animated.View
                style={[
                  styles.avatarHalo,
                  avatarHaloStyle,
                  {
                    width: haloSize,
                    height: haloSize,
                  },
                ]}>
                <AvatarSprite avatarId={player.avatarId} size={avatarSize} />
              </Animated.View>
            </View>

            <Text
              numberOfLines={1}
              style={[
                styles.playerName,
                isCompact ? styles.playerNameCompact : null,
                {
                  color: theme.semantic.text.primary,
                  fontFamily: theme.semantic.typography.titleFamily,
                  fontWeight: theme.semantic.typography.titleWeight,
                },
              ]}>
              {player.name}
            </Text>
          </View>

          <View style={styles.frontBottom}>
            <View style={styles.releaseHintPill}>
              <Ionicons
                name="finger-print-outline"
                size={16}
                color={isPressing ? visuals.revealHeaderTintColor : theme.semantic.text.secondary}
              />
              <Text
                numberOfLines={1}
                style={[
                  styles.frontHintText,
                  {
                    color: isPressing ? visuals.revealHeaderTintColor : theme.semantic.text.secondary,
                    fontFamily: theme.semantic.typography.bodyFamily,
                    fontWeight: theme.semantic.typography.bodyWeight,
                  },
                ]}>
                {hintText}
              </Text>
            </View>

            <View
              onLayout={(event) => {
                const nextWidth = Math.floor(event.nativeEvent.layout.width);
                if (nextWidth > 20) {
                  setTrackWidth(nextWidth);
                }
              }}
              style={[
                styles.holdProgressTrack,
                { backgroundColor: 'rgba(255,255,255,0.68)' },
              ]}>
              <Animated.View
                style={[
                  styles.holdProgressFill,
                  progressFillStyle,
                  { backgroundColor: visuals.holdProgressFillColor },
                ]}
              />
            </View>
          </View>
        </>
      ) : (
        <Text
          style={[
            styles.waitingText,
            {
              color: visuals.waitingTextColor,
              fontFamily: theme.semantic.typography.bodyFamily,
              fontWeight: theme.semantic.typography.bodyWeight,
            },
          ]}>
          {waitingLabel}
        </Text>
      )}
    </View>
  );
}
