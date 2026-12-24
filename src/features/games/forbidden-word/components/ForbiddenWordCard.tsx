import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  FORBIDDEN_CATEGORIES,
  ForbiddenCardItem,
} from '@/src/features/games/forbidden-word/content';
import { Locale } from '@/src/i18n';
import { ELEVATION_STYLES, getGameAccent, useTheme } from '@/src/theme';

type ForbiddenWordCardProps = {
  card: ForbiddenCardItem;
  locale: Locale;
  timeLeft: number;
  onBuzz: () => void;
};

export function ForbiddenWordCard({
  card,
  locale,
  timeLeft,
  onBuzz,
}: ForbiddenWordCardProps) {
  const { theme } = useTheme();
  const accent = getGameAccent('forbidden-word');
  const isPt = locale === 'pt';
  const mainCategory = card.categories[0];
  const categoryLabel =
    FORBIDDEN_CATEGORIES.find((cat) => cat.id === mainCategory)?.label[locale] ?? '';
  const isUrgent = timeLeft <= 10;

  return (
    <View style={styles.root}>
      <View
        style={[
          styles.card,
          ELEVATION_STYLES.hero,
          {
            backgroundColor: theme.semantic.bg.surface,
            borderColor: isUrgent ? '#EF4444' : theme.semantic.border.hairline,
          },
        ]}>
        {categoryLabel ? (
          <View style={[styles.categoryPill, { backgroundColor: accent.tint }]}>
            <Text
              style={[
                styles.categoryText,
                {
                  color: accent.plinth,
                  fontFamily: theme.semantic.typography.numberFamily,
                  fontWeight: theme.semantic.typography.numberWeight,
                },
              ]}>
              {categoryLabel}
            </Text>
          </View>
        ) : null}

        <Text
          adjustsFontSizeToFit
          minimumFontScale={0.68}
          numberOfLines={2}
          style={[
            styles.mainWord,
            {
              color: theme.semantic.text.primary,
              fontFamily: theme.semantic.typography.titleFamily,
              fontWeight: theme.semantic.typography.titleWeight,
            },
          ]}>
          {card.word[locale]}
        </Text>

        <View style={[styles.divider, { backgroundColor: 'rgba(15, 23, 42, 0.08)' }]} />

        <Text
          style={[
            styles.dontSayLabel,
            {
              fontFamily: theme.semantic.typography.numberFamily,
              fontWeight: theme.semantic.typography.numberWeight,
            },
          ]}>
          {isPt ? 'NÃO DIGA' : "DON'T SAY"}
        </Text>

        <View style={styles.forbiddenList}>
          {card.forbidden[locale].map((word, idx) => (
            <View key={`${card.id}-f-${idx}`} style={styles.forbiddenRow}>
              <Ionicons name="close-circle" size={18} color="#EF4444" />
              <Text
                style={[
                  styles.forbiddenWord,
                  {
                    color: theme.semantic.text.primary,
                    fontFamily: theme.semantic.typography.titleFamily,
                    fontWeight: theme.semantic.typography.titleWeight,
                  },
                ]}>
                {word}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={onBuzz}
        style={({ pressed }) => [
          styles.buzzButton,
          { opacity: pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.96 : 1 }] },
        ]}>
        <Ionicons name="megaphone-outline" size={20} color="#EF4444" />
        <Text
          style={[
            styles.buzzText,
            {
              fontFamily: theme.semantic.typography.titleFamily,
              fontWeight: theme.semantic.typography.titleWeight,
            },
          ]}>
          {isPt ? 'BUZINA' : 'BUZZER'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
    paddingHorizontal: 2,
  },
  card: {
    width: '100%',
    borderRadius: 28,
    borderWidth: 1,
    paddingHorizontal: 24,
    paddingVertical: 26,
    alignItems: 'center',
    gap: 14,
  },
  categoryPill: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  categoryText: {
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  mainWord: {
    fontSize: 34,
    lineHeight: 40,
    textAlign: 'center',
    width: '100%',
  },
  divider: {
    width: '100%',
    height: 1,
    marginVertical: 2,
  },
  dontSayLabel: {
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 1.2,
    color: '#EF4444',
  },
  forbiddenList: {
    width: '100%',
    gap: 10,
    alignItems: 'center',
  },
  forbiddenRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  forbiddenWord: {
    fontSize: 19,
    lineHeight: 24,
  },
  buzzButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 48,
    paddingHorizontal: 28,
    borderRadius: 999,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  buzzText: {
    fontSize: 15,
    lineHeight: 19,
    letterSpacing: 0.8,
    color: '#EF4444',
  },
});
