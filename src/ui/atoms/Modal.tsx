import { PropsWithChildren } from 'react';
import {
  Modal as RNModal,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useI18n } from '@/src/i18n';
import { ELEVATION_STYLES, useTheme } from '@/src/theme';
import { IconCircleButton } from '@/src/ui/atoms/IconCircleButton';

type ModalProps = PropsWithChildren<{
  visible: boolean;
  title?: string;
  subtitle?: string;
  onClose: () => void;
  variant?: 'alert' | 'fullscreen';
  closeStyle?: 'solid' | 'ghost';
  style?: StyleProp<ViewStyle>;
}>;

export function Modal({
  visible,
  title,
  subtitle,
  onClose,
  variant = 'alert',
  closeStyle = 'solid',
  children,
  style,
}: ModalProps) {
  const { theme } = useTheme();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const isFullscreen = variant === 'fullscreen';
  const spacing = theme.semantic.layout.spacing;

  return (
    <RNModal animationType="fade" transparent visible={visible} onRequestClose={onClose}>
      <View
        style={[
          styles.overlay,
          {
            backgroundColor: theme.semantic.bg.scrim,
            paddingHorizontal: isFullscreen ? 0 : spacing.md,
            paddingTop: isFullscreen ? 0 : Math.max(spacing.md, insets.top + 8),
            paddingBottom: isFullscreen ? 0 : Math.max(spacing.md, insets.bottom + 8),
          },
        ]}>
        <View
          style={[
            styles.content,
            isFullscreen ? ELEVATION_STYLES.flat : ELEVATION_STYLES.hero,
            {
              backgroundColor: theme.semantic.bg.surface,
              borderColor: theme.semantic.border.hairline,
              borderRadius: isFullscreen ? 0 : theme.semantic.layout.radius.xl,
              borderWidth: isFullscreen ? 0 : 1,
              padding: spacing.lg,
              paddingTop: isFullscreen ? Math.max(spacing.lg, insets.top + 12) : spacing.lg,
              gap: 12,
              flex: isFullscreen ? 1 : undefined,
              maxHeight: isFullscreen ? undefined : '88%',
              maxWidth: isFullscreen ? undefined : 520,
            },
            style,
          ]}>
          <View
            style={[
              styles.closeArea,
              {
                top: isFullscreen ? Math.max(14, insets.top + 8) : 14,
              },
            ]}>
            <IconCircleButton
              icon="close"
              onPress={onClose}
              accessibilityLabel={t('settings.close')}
              tone={closeStyle === 'ghost' ? 'ghost' : 'neutral'}
              size={44}
              iconSize={20}
            />
          </View>
          {title ? (
            <Text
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
          ) : null}
          {subtitle ? (
            <Text
              style={[
                styles.subtitle,
                {
                  color: theme.semantic.text.secondary,
                  fontFamily: theme.semantic.typography.bodyFamily,
                  fontWeight: theme.semantic.typography.bodyWeight,
                },
              ]}>
              {subtitle}
            </Text>
          ) : null}
          {children}
        </View>
      </View>
    </RNModal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
  },
  content: {
    position: 'relative',
    width: '100%',
    alignSelf: 'center',
    overflow: 'visible',
  },
  closeArea: {
    position: 'absolute',
    right: 14,
    zIndex: 2,
  },
  title: {
    fontSize: 21,
    lineHeight: 26,
    letterSpacing: 0.2,
    paddingRight: 52,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    paddingRight: 52,
  },
});
