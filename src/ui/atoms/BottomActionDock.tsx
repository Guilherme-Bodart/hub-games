import { Ionicons } from '@expo/vector-icons';
import { ComponentProps } from 'react';
import { LayoutChangeEvent, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/src/theme';
import { Button } from '@/src/ui/atoms/Button';
import { useReportFooterHeight } from '@/src/ui/atoms/GameScreenShell';

type IconName = ComponentProps<typeof Ionicons>['name'];

type DockAction = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'primary' | 'secondary' | 'accent' | 'ghost' | 'destructive';
  leftIcon?: IconName;
  rightIcon?: IconName;
  color?: string;
  plinthColor?: string;
  textColor?: string;
  style?: StyleProp<ViewStyle>;
};

type BottomActionDockProps = {
  primaryAction: DockAction;
  secondaryAction?: DockAction;
  helperText?: string;
  layout?: 'stacked' | 'row';
  style?: StyleProp<ViewStyle>;
};

export function BottomActionDock({
  primaryAction,
  secondaryAction,
  helperText,
  layout = 'stacked',
  style,
}: BottomActionDockProps) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const reportFooterHeight = useReportFooterHeight();
  const isRow = layout === 'row' && Boolean(secondaryAction);

  const handleLayout = reportFooterHeight
    ? (event: LayoutChangeEvent) => {
        reportFooterHeight(event.nativeEvent.layout.height);
      }
    : undefined;

  return (
    <View
      onLayout={handleLayout}
      style={[
        styles.root,
        {
          backgroundColor: theme.semantic.bg.app,
          paddingHorizontal: theme.semantic.layout.spacing.md,
          paddingTop: 10,
          paddingBottom: Math.max(16, insets.bottom + 8),
        },
        style,
      ]}>
      <View style={styles.inner}>
        {helperText ? (
          <Text
            style={[
              styles.helperText,
              {
                color: theme.semantic.text.secondary,
                fontFamily: theme.semantic.typography.bodyFamily,
                fontWeight: theme.semantic.typography.bodyWeight,
              },
            ]}>
            {helperText}
          </Text>
        ) : null}
        <View style={isRow ? styles.actionsRow : styles.actionsStacked}>
          {isRow && secondaryAction ? (
            <Button
              label={secondaryAction.label}
              onPress={secondaryAction.onPress}
              disabled={secondaryAction.disabled}
              loading={secondaryAction.loading}
              variant={secondaryAction.variant ?? 'secondary'}
              leftIcon={secondaryAction.leftIcon}
              rightIcon={secondaryAction.rightIcon}
              color={secondaryAction.color}
              plinthColor={secondaryAction.plinthColor}
              textColor={secondaryAction.textColor}
              size="lg"
              style={[styles.rowButton, secondaryAction.style]}
            />
          ) : null}
          <Button
            label={primaryAction.label}
            onPress={primaryAction.onPress}
            disabled={primaryAction.disabled}
            loading={primaryAction.loading}
            variant={primaryAction.variant}
            leftIcon={primaryAction.leftIcon}
            rightIcon={primaryAction.rightIcon}
            color={primaryAction.color}
            plinthColor={primaryAction.plinthColor}
            textColor={primaryAction.textColor}
            size="lg"
            style={[isRow ? styles.rowButton : styles.fullButton, primaryAction.style]}
          />
          {!isRow && secondaryAction ? (
            <Button
              label={secondaryAction.label}
              onPress={secondaryAction.onPress}
              disabled={secondaryAction.disabled}
              loading={secondaryAction.loading}
              variant={secondaryAction.variant ?? 'ghost'}
              leftIcon={secondaryAction.leftIcon}
              rightIcon={secondaryAction.rightIcon}
              color={secondaryAction.color}
              plinthColor={secondaryAction.plinthColor}
              textColor={secondaryAction.textColor}
              size="md"
              style={[styles.fullButton, secondaryAction.style]}
            />
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
  inner: {
    width: '100%',
    maxWidth: 620,
    alignSelf: 'center',
    gap: 12,
  },
  actionsStacked: {
    gap: 12,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  fullButton: {
    width: '100%',
  },
  rowButton: {
    flex: 1,
  },
  helperText: {
    fontSize: 12,
    lineHeight: 16,
    textAlign: 'center',
  },
});
