import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { useI18n } from '@/src/i18n';
import { ELEVATION_STYLES, useTheme } from '@/src/theme';

export function AppStartupLoadingScreen() {
  const { theme } = useTheme();
  const { locale } = useI18n();
  const subtitle = locale === 'pt' ? 'Carregando jogos...' : 'Loading games...';

  return (
    <View style={[styles.root, { backgroundColor: theme.semantic.bg.app }]}>
      <View
        style={[
          styles.card,
          ELEVATION_STYLES.card,
          {
            backgroundColor: theme.semantic.bg.surface,
            borderColor: theme.semantic.border.hairline,
          },
        ]}>
        <Text
          style={[
            styles.title,
            {
              color: theme.semantic.text.primary,
              fontFamily: theme.semantic.typography.titleFamily,
              fontWeight: theme.semantic.typography.titleWeight,
            },
          ]}>
          FESTA HUB
        </Text>
        <ActivityIndicator size="small" color={theme.semantic.button.primary.bg} />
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
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  card: {
    width: '100%',
    maxWidth: 340,
    borderRadius: 28,
    borderWidth: 1,
    paddingHorizontal: 24,
    paddingVertical: 24,
    alignItems: 'center',
    gap: 12,
  },
  title: {
    fontSize: 36,
    lineHeight: 40,
    letterSpacing: 0.8,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 18,
  },
});
