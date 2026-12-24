import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';

import { ELEVATION_STYLES, useTheme } from '@/src/theme';

export type SegmentedPillOption = {
  key: string;
  label: string;
  shortLabel?: string;
  selected: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
};

type SegmentedPillControlProps = {
  options: SegmentedPillOption[];
  onSelect: (key: string) => void;
  accentColor?: string;
  accentTextColor?: string;
  layout?: 'row' | 'stack';
  style?: StyleProp<ViewStyle>;
};

export function SegmentedPillControl({
  options,
  onSelect,
  accentColor,
  accentTextColor,
  layout = 'row',
  style,
}: SegmentedPillControlProps) {
  const { theme } = useTheme();
  const isStack = layout === 'stack';
  const activeBg = accentColor ?? theme.semantic.button.primary.bg;
  const activeText = accentTextColor ?? theme.semantic.button.primary.text;

  return (
    <View
      style={[
        styles.track,
        isStack ? styles.trackStack : styles.trackRow,
        {
          backgroundColor: theme.semantic.bg.subtle,
          borderColor: theme.semantic.border.hairline,
          borderRadius: isStack ? 24 : 999,
        },
        style,
      ]}>
      {options.map((option) => {
        const isDisabled = Boolean(option.disabled);
        return (
          <Pressable
            key={option.key}
            accessibilityRole="button"
            accessibilityLabel={option.accessibilityLabel ?? option.label}
            accessibilityState={{
              selected: option.selected,
              disabled: isDisabled,
            }}
            disabled={isDisabled}
            onPress={() => onSelect(option.key)}
            style={({ pressed }) => [
              styles.option,
              isStack ? styles.optionStack : styles.optionRow,
              option.selected ? ELEVATION_STYLES.card : ELEVATION_STYLES.flat,
              {
                backgroundColor: option.selected ? activeBg : 'transparent',
                borderColor: option.selected ? activeBg : 'transparent',
                opacity: isDisabled ? 0.45 : pressed ? 0.86 : 1,
                transform: [{ scale: pressed && !isDisabled ? 0.97 : 1 }],
              },
            ]}>
            {option.shortLabel ? (
              <Text
                style={[
                  styles.shortLabel,
                  {
                    color: option.selected ? activeText : theme.semantic.text.muted,
                    fontFamily: theme.semantic.typography.numberFamily,
                    fontWeight: theme.semantic.typography.numberWeight,
                  },
                ]}>
                {option.shortLabel}
              </Text>
            ) : null}
            <Text
              numberOfLines={1}
              style={[
                styles.label,
                {
                  color: option.selected ? activeText : theme.semantic.text.primary,
                  fontFamily: theme.semantic.typography.titleFamily,
                  fontWeight: theme.semantic.typography.titleWeight,
                },
              ]}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    borderWidth: 1,
    padding: 4,
    gap: 6,
  },
  trackRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  trackStack: {
    flexDirection: 'column',
  },
  option: {
    minHeight: 44,
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  optionRow: {
    flex: 1,
    minWidth: 0,
  },
  optionStack: {
    width: '100%',
  },
  shortLabel: {
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.4,
  },
  label: {
    fontSize: 14,
    lineHeight: 18,
    textAlign: 'center',
    flexShrink: 1,
  },
});
