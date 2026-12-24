import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { ComponentProps } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';

import { ELEVATION_STYLES, useTheme } from '@/src/theme';
import { shiftHexColor } from '@/src/theme/utils';

type ButtonVariant = 'primary' | 'secondary' | 'accent' | 'ghost' | 'destructive';
type ButtonSize = 'sm' | 'md' | 'lg';
type IconName = ComponentProps<typeof Ionicons>['name'];

type ButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: IconName;
  rightIcon?: IconName;
  testID?: string;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  color?: string;
  plinthColor?: string;
  textColor?: string;
};

export function Button({
  label,
  onPress,
  disabled = false,
  loading = false,
  variant = 'primary',
  size = 'md',
  leftIcon,
  rightIcon,
  testID,
  accessibilityLabel,
  style,
  color,
  textColor,
}: ButtonProps) {
  const { theme } = useTheme();
  const palette = theme.semantic.button[variant];
  const isDisabled = disabled || loading;
  const isGhost = variant === 'ghost';

  const backgroundColor = isGhost ? 'transparent' : (color ?? palette.bg);
  const resolvedText = textColor ?? palette.text;
  const hasBorder = variant === 'secondary';
  const minHeight = size === 'sm' ? 44 : size === 'lg' ? 54 : 48;
  const fontSize = size === 'sm' ? 15 : size === 'lg' ? 17 : 16;
  const lineHeight = size === 'sm' ? 20 : size === 'lg' ? 22 : 21;
  const paddingHorizontal = size === 'sm' ? 18 : size === 'lg' ? 24 : 22;
  const iconSize = size === 'sm' ? 16 : 19;

  const gradientColors: [string, string] | null =
    isGhost || isDisabled
      ? null
      : variant === 'primary'
        ? [color ?? '#4338CA', color ? shiftHexColor(color, -0.18) : '#2A14B4']
        : variant === 'secondary'
          ? ['#FFFFFF', '#EFF4FF']
          : [backgroundColor, shiftHexColor(backgroundColor, -0.14)];

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: isDisabled, busy: loading || undefined }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.outer,
        !isDisabled && !isGhost ? ELEVATION_STYLES.card : ELEVATION_STYLES.flat,
        {
          backgroundColor: isGhost ? 'transparent' : backgroundColor,
          borderWidth: hasBorder ? 1 : 0,
          borderColor: hasBorder ? theme.semantic.border.hairline : 'transparent',
          opacity: isDisabled ? theme.semantic.motion.feedback.disabledOpacity : pressed ? 0.92 : 1,
          transform: [{ scale: pressed && !isDisabled ? 0.97 : 1 }],
        },
        style,
      ]}>
      <View
        style={[
          styles.inner,
          {
            minHeight,
            paddingHorizontal,
          },
        ]}>
        {gradientColors ? (
          <LinearGradient
            pointerEvents="none"
            colors={gradientColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
        ) : null}
        {loading ? (
          <ActivityIndicator size="small" color={resolvedText} style={styles.leading} />
        ) : leftIcon ? (
          <Ionicons name={leftIcon} size={iconSize} color={resolvedText} style={styles.leading} />
        ) : null}
        <Text
          numberOfLines={1}
          style={[
            styles.label,
            {
              color: resolvedText,
              fontFamily: theme.semantic.typography.titleFamily,
              fontWeight: theme.semantic.typography.titleWeight,
              fontSize,
              lineHeight,
            },
          ]}>
          {label}
        </Text>
        {rightIcon && !loading ? (
          <Ionicons name={rightIcon} size={iconSize} color={resolvedText} style={styles.trailing} />
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  outer: {
    borderRadius: 999,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
    overflow: 'hidden',
    paddingVertical: 10,
  },
  label: {
    letterSpacing: 0.2,
    textAlign: 'center',
  },
  leading: {
    marginRight: 8,
  },
  trailing: {
    marginLeft: 8,
  },
});
