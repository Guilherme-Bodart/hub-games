import { Ionicons } from '@expo/vector-icons';
import { ComponentProps } from 'react';
import { Pressable, StyleProp, StyleSheet, ViewStyle } from 'react-native';

import { ELEVATION_STYLES, useTheme } from '@/src/theme';
import { type IconButtonTone, resolveIconButtonTone } from '@/src/ui/atoms/tactile';

type IconName = ComponentProps<typeof Ionicons>['name'];

type IconCircleButtonProps = {
  icon: IconName;
  onPress: () => void;
  accessibilityLabel: string;
  tone?: IconButtonTone;
  size?: number;
  iconSize?: number;
  color?: string;
  plinthColor?: string;
  iconColor?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function IconCircleButton({
  icon,
  onPress,
  accessibilityLabel,
  tone = 'neutral',
  size = 44,
  iconSize = 20,
  color,
  iconColor,
  disabled = false,
  style,
}: IconCircleButtonProps) {
  const { theme } = useTheme();
  const resolvedSize = Math.max(44, size);
  const resolvedTone = resolveIconButtonTone(theme, tone);
  const isGhost = tone === 'ghost';
  const hasBorder = tone === 'neutral' || tone === 'secondary';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        !disabled && !isGhost ? ELEVATION_STYLES.card : ELEVATION_STYLES.flat,
        {
          width: resolvedSize,
          height: resolvedSize,
          backgroundColor: color ?? resolvedTone.backgroundColor,
          borderWidth: hasBorder && !color ? 1 : 0,
          borderColor: hasBorder && !color ? resolvedTone.borderColor : 'transparent',
          opacity: disabled ? theme.semantic.motion.feedback.disabledOpacity : pressed ? 0.85 : 1,
          transform: [{ scale: pressed && !disabled ? 0.94 : 1 }],
        },
        style,
      ]}>
      <Ionicons name={icon} size={iconSize} color={iconColor ?? resolvedTone.iconColor} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
});
