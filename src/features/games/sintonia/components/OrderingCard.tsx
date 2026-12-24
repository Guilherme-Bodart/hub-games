import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { Text, View } from 'react-native';
import Animated, { Easing, Layout } from 'react-native-reanimated';

import { useOrderingCardDrag } from '@/src/features/games/sintonia/hooks/useOrderingCardDrag';
import { styles } from '@/src/features/games/sintonia/styles/sintoniaStyles';
import { SintoniaPlayer, SintoniaRevealFeedback } from '@/src/features/games/sintonia/types';
import { ELEVATION_STYLES, getGameAccent, useTheme } from '@/src/theme';
import { withAlpha } from '@/src/theme/utils';
import { AvatarSprite } from '@/src/ui/atoms';

type OrderingCardProps = {
  index: number;
  player: SintoniaPlayer;
  revealFeedback: SintoniaRevealFeedback;
  isDragEnabled: boolean;
  isSelected: boolean;
  isDropTarget: boolean;
  hiddenNumberLabel: string;
  selectedForSwapLabel: string;
  onTap: (playerId: string) => void;
  onDragPreview: (playerId: string, dragY: number) => void;
  onDrop: (playerId: string, dragY: number) => boolean;
  onDragStateChange?: (dragging: boolean) => void;
  onMeasure?: (layout: { width: number; height: number }) => void;
};

export const OrderingCard = memo(
  function OrderingCard({
    player,
    revealFeedback,
    isDragEnabled,
    isSelected,
    isDropTarget,
    hiddenNumberLabel,
    selectedForSwapLabel,
    onTap,
    onDragPreview,
    onDrop,
    onDragStateChange,
    onMeasure,
  }: OrderingCardProps) {
    const { theme } = useTheme();
    const accent = getGameAccent('sintonia');
    const { panHandlers, handleLayout, dragStyle, frontFaceStyle, backFaceStyle } =
      useOrderingCardDrag({
        playerId: player.id,
        revealFeedback,
        isDragEnabled,
        onTap,
        onDragPreview,
        onDrop,
        onDragStateChange,
        onMeasure,
      });

    const isCorrect = revealFeedback === 'correct';
    const isIncorrect = revealFeedback === 'incorrect';
    const isRevealed = isCorrect || isIncorrect;

    const borderColor = isCorrect
      ? withAlpha(theme.semantic.status.success, 0.42)
      : isIncorrect
        ? withAlpha(theme.semantic.status.error, 0.38)
        : isSelected || isDropTarget
          ? accent.primary
          : theme.semantic.border.hairline;

    const cardBg = isCorrect
      ? theme.semantic.badge.successBg
      : isIncorrect
        ? theme.semantic.badge.errorBg
        : isSelected
          ? accent.tint
          : theme.semantic.bg.surface;

    const avatarBorderColor = isCorrect
      ? withAlpha(theme.semantic.status.success, 0.6)
      : isIncorrect
        ? withAlpha(theme.semantic.status.error, 0.55)
        : theme.semantic.border.hairline;

    const nameColor = isCorrect
      ? theme.semantic.badge.successText
      : isIncorrect
        ? theme.semantic.badge.errorText
        : theme.semantic.text.primary;

    const statusAccent = isCorrect ? theme.semantic.status.success : theme.semantic.status.error;

    const renderRow = (showNumber: boolean) => (
      <View style={styles.cardMainRow}>
        <View style={[styles.orderingAvatarRing, { borderColor: avatarBorderColor }]}>
          <AvatarSprite avatarId={player.avatarId} size={34} />
        </View>

        <View style={styles.cardMeta}>
          <Text
            numberOfLines={1}
            ellipsizeMode="tail"
            style={[
              styles.playerName,
              {
                color: nameColor,
                fontFamily: theme.semantic.typography.titleFamily,
                fontWeight: theme.semantic.typography.titleWeight,
              },
            ]}>
            {player.name}
          </Text>
          {!showNumber && isSelected ? (
            <Text
              numberOfLines={1}
              style={[
                styles.playerHint,
                {
                  color: accent.primary,
                  fontFamily: theme.semantic.typography.bodyFamily,
                },
              ]}>
              {selectedForSwapLabel}
            </Text>
          ) : !showNumber && hiddenNumberLabel ? (
            <Text
              numberOfLines={1}
              style={[
                styles.playerHint,
                {
                  color: theme.semantic.text.muted,
                  fontFamily: theme.semantic.typography.bodyFamily,
                },
              ]}>
              {hiddenNumberLabel}
            </Text>
          ) : null}
        </View>

        {showNumber ? (
          <View style={styles.revealedRightRow}>
            <Text
              style={[
                styles.revealedNumber,
                {
                  color: statusAccent,
                  fontFamily: theme.semantic.typography.numberFamily,
                },
              ]}>
              {player.secretNumber}
            </Text>
            <View style={[styles.revealedStatusCircle, { backgroundColor: statusAccent }]}>
              <Ionicons
                name={isCorrect ? 'checkmark' : 'close'}
                size={15}
                color="#FFFFFF"
              />
            </View>
          </View>
        ) : isDragEnabled ? (
          <Ionicons name="reorder-two-outline" size={22} color={theme.semantic.text.muted} />
        ) : null}
      </View>
    );

    return (
      <Animated.View
        layout={Layout.duration(190).easing(Easing.out(Easing.cubic))}
        onLayout={handleLayout}
        style={[
          styles.orderingCard,
          ELEVATION_STYLES.card,
          { borderColor, backgroundColor: cardBg },
          dragStyle,
        ]}
        {...panHandlers}>
        <Animated.View style={[styles.flipFace, frontFaceStyle]}>
          {renderRow(false)}
        </Animated.View>
        {isRevealed ? (
          <Animated.View style={[styles.flipFace, styles.flipBackFace, backFaceStyle]}>
            {renderRow(true)}
          </Animated.View>
        ) : null}
      </Animated.View>
    );
  },
  (prev, next) =>
    prev.index === next.index &&
    prev.player.id === next.player.id &&
    prev.player.name === next.player.name &&
    prev.player.avatarId === next.player.avatarId &&
    prev.player.secretNumber === next.player.secretNumber &&
    prev.revealFeedback === next.revealFeedback &&
    prev.isDragEnabled === next.isDragEnabled &&
    prev.isSelected === next.isSelected &&
    prev.isDropTarget === next.isDropTarget &&
    prev.hiddenNumberLabel === next.hiddenNumberLabel &&
    prev.selectedForSwapLabel === next.selectedForSwapLabel
);
