import { Ionicons } from '@expo/vector-icons';
import { ComponentProps, useEffect } from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { useTheme } from '@/src/theme';
import { IconCircleButton } from '@/src/ui/atoms/IconCircleButton';
import { useReducedMotion } from '@/src/ui/motion';

type GameTopBarTone = 'success' | 'warning' | 'error' | 'info' | 'neutral';
type IoniconName = ComponentProps<typeof Ionicons>['name'];

type GameTopBarProps = {
  title: string;
  subtitle?: string;
  showStatus?: boolean;
  statusTone?: GameTopBarTone;
  statusLabel?: string;
  onPressLeft?: () => void;
  leftIcon?: IoniconName;
  leftAccessibilityLabel?: string;
  onPressRight?: () => void;
  rightIcon?: IoniconName;
  rightLabel?: string;
  rightAccessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

export function GameTopBar({
  title,
  subtitle,
  showStatus = true,
  statusTone = 'success',
  statusLabel,
  onPressLeft,
  leftIcon = 'arrow-back',
  leftAccessibilityLabel = 'Voltar',
  onPressRight,
  rightIcon,
  rightLabel = '?',
  rightAccessibilityLabel = 'Abrir opções',
  style,
}: GameTopBarProps) {
  const { theme } = useTheme();
  const reduceMotion = useReducedMotion();
  const pulse = useSharedValue(1);
  const toneColor =
    statusTone === 'neutral' ? theme.semantic.text.muted : theme.semantic.status[statusTone];
  const resolvedRightIcon: IoniconName =
    rightIcon ?? (rightLabel === '?' ? 'help' : 'information-circle-outline');

  useEffect(() => {
    if (reduceMotion) {
      cancelAnimation(pulse);
      pulse.value = 1;
      return;
    }

    pulse.value = 0.65;
    pulse.value = withRepeat(withTiming(1, { duration: 900 }), -1, true);
    return () => cancelAnimation(pulse);
  }, [pulse, reduceMotion]);

  const pulseStyle = useAnimatedStyle(() => ({
    opacity: pulse.value,
    transform: [{ scale: reduceMotion ? 1 : 0.88 + pulse.value * 0.14 }],
  }));

  return (
    <View style={[styles.container, style]}>
      {onPressLeft ? (
        <IconCircleButton
          icon={leftIcon}
          onPress={onPressLeft}
          accessibilityLabel={leftAccessibilityLabel}
        />
      ) : (
        <View style={styles.edgeSpacer} />
      )}

      <View style={styles.titleWrap}>
        <Text
          numberOfLines={1}
          style={[
            styles.title,
            {
              color: theme.semantic.text.primary,
              fontFamily: theme.semantic.typography.titleFamily,
              fontWeight: theme.semantic.typography.titleWeight,
            },
          ]}>
          {title}
        </Text>
        {subtitle || (showStatus && statusLabel) ? (
          <View style={styles.subtitleRow}>
            {subtitle ? (
              <Text
                numberOfLines={1}
                style={[
                  styles.subtitle,
                  {
                    color: theme.semantic.border.accent,
                    fontFamily: theme.semantic.typography.bodyFamily,
                    fontWeight: theme.semantic.typography.bodyWeight,
                  },
                ]}>
                {subtitle}
              </Text>
            ) : null}
            {showStatus && statusLabel ? (
              <View
                style={[
                  styles.statusPill,
                  {
                    backgroundColor: theme.semantic.bg.subtle,
                    borderColor: theme.semantic.border.hairline,
                  },
                ]}>
                <Animated.View
                  style={[styles.statusDot, pulseStyle, { backgroundColor: toneColor }]}
                />
                <Text
                  numberOfLines={1}
                  style={[
                    styles.statusPillLabel,
                    {
                      color: theme.semantic.border.accent,
                      fontFamily: theme.semantic.typography.numberFamily,
                      fontWeight: theme.semantic.typography.numberWeight,
                    },
                  ]}>
                  {statusLabel}
                </Text>
              </View>
            ) : null}
          </View>
        ) : null}
      </View>

      {onPressRight ? (
        <IconCircleButton
          icon={resolvedRightIcon}
          onPress={onPressRight}
          accessibilityLabel={rightAccessibilityLabel}
        />
      ) : (
        <View style={styles.edgeSpacer} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
    gap: 10,
  },
  edgeSpacer: {
    width: 44,
    height: 44,
  },
  titleWrap: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    gap: 1,
  },
  title: {
    fontSize: 20,
    lineHeight: 24,
    letterSpacing: 0.1,
    textAlign: 'center',
  },
  subtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    flexWrap: 'nowrap',
    maxWidth: '100%',
  },
  subtitle: {
    fontSize: 12,
    lineHeight: 15,
    textAlign: 'center',
    flexShrink: 1,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 2,
    flexShrink: 0,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 999,
  },
  statusPillLabel: {
    fontSize: 11,
    lineHeight: 14,
  },
});
