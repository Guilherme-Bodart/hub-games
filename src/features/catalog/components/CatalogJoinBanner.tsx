import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { styles } from '@/src/features/catalog/styles/catalogStyles';
import type { Locale } from '@/src/i18n';
import { ELEVATION_STYLES, useTheme } from '@/src/theme';

type CatalogJoinBannerProps = {
  locale: Locale;
  accessibilityLabel: string;
  onPress: () => void;
};

export function CatalogJoinBanner({
  locale,
  accessibilityLabel,
  onPress,
}: CatalogJoinBannerProps) {
  const { theme } = useTheme();
  const title = locale === 'pt' ? 'Entrar com código' : 'Join with code';

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [
        styles.joinCapsuleOuter,
        ELEVATION_STYLES.card,
        {
          opacity: pressed ? 0.92 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
      ]}>
      <View style={styles.joinCapsuleInner}>
        <LinearGradient
          pointerEvents="none"
          colors={['#4338CA', '#2A14B4']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={StyleSheet.absoluteFill}
        />

        <View style={styles.joinCapsuleLeft}>
          <View style={styles.joinCapsuleIconCircle}>
            <Ionicons name="qr-code-outline" size={18} color="#FFFFFF" />
          </View>
          <Text
            numberOfLines={1}
            style={[
              styles.joinCapsuleTitle,
              {
                fontFamily: theme.semantic.typography.titleFamily,
                fontWeight: theme.semantic.typography.titleWeight,
              },
            ]}>
            {title}
          </Text>
        </View>

        <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
      </View>
    </Pressable>
  );
}
