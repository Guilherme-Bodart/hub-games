import { PropsWithChildren, ReactNode, createContext, useCallback, useContext, useState } from 'react';
import {
  KeyboardAvoidingView,
  LayoutChangeEvent,
  Platform,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';

import { useTheme } from '@/src/theme';
import { withAlpha } from '@/src/theme/utils';

const FooterHeightContext = createContext<((height: number) => void) | null>(null);

export const useReportFooterHeight = () => useContext(FooterHeightContext);

type GameScreenShellProps = PropsWithChildren<{
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  footer?: ReactNode;
  showBackdrop?: boolean;
  accentColor?: string;
  footerInset?: number;
  keyboardAvoiding?: boolean;
}>;

export function GameScreenShell({
  children,
  style,
  contentStyle,
  footer,
  showBackdrop = true,
  accentColor,
  footerInset = 112,
  keyboardAvoiding = false,
}: GameScreenShellProps) {
  const { theme } = useTheme();
  const [measuredFooterHeight, setMeasuredFooterHeight] = useState<number | null>(null);
  const topTint = accentColor
    ? withAlpha(accentColor, 0.08)
    : withAlpha(theme.semantic.button.primary.bg, 0.05);

  const reportFooterHeight = useCallback((nextHeight: number) => {
    const rounded = Math.ceil(nextHeight);
    if (rounded <= 0) {
      return;
    }
    setMeasuredFooterHeight((prev) =>
      prev !== null && Math.abs(prev - rounded) <= 1 ? prev : rounded
    );
  }, []);

  const handleFooterLayout = useCallback(
    (event: LayoutChangeEvent) => {
      reportFooterHeight(event.nativeEvent.layout.height);
    },
    [reportFooterHeight]
  );

  const resolvedPaddingBottom = footer
    ? (measuredFooterHeight ?? footerInset) + 8
    : theme.semantic.layout.spacing.md;

  const innerContent = (
    <View
      style={[
        styles.content,
        {
          paddingHorizontal: theme.semantic.layout.spacing.md,
          paddingTop: 12,
          paddingBottom: resolvedPaddingBottom,
          gap: 12,
        },
        contentStyle,
      ]}>
      {children}
    </View>
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.semantic.bg.app }, style]}>
      {showBackdrop ? (
        <LinearGradient
          pointerEvents="none"
          colors={[topTint, theme.semantic.bg.app, theme.semantic.bg.app]}
          locations={[0, 0.34, 1]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={styles.backdrop}
        />
      ) : null}
      {keyboardAvoiding ? (
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          {innerContent}
        </KeyboardAvoidingView>
      ) : (
        innerContent
      )}
      {footer ? (
        <FooterHeightContext.Provider value={reportFooterHeight}>
          <View pointerEvents="box-none" style={styles.footerMeasure} onLayout={handleFooterLayout}>
            {footer}
          </View>
        </FooterHeightContext.Provider>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
  },
  content: {
    flex: 1,
    width: '100%',
    maxWidth: 620,
    alignSelf: 'center',
  },
  footerMeasure: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
});
