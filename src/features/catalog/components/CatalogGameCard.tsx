import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import type { GameCatalogItem } from '@/src/features/catalog/games';
import { styles } from '@/src/features/catalog/styles/catalogStyles';
import type { Locale } from '@/src/i18n';
import { ELEVATION_STYLES, getGameAccent, useTheme } from '@/src/theme';

type CatalogGameCardProps = {
  game: GameCatalogItem;
  locale: Locale;
  accessibilityLabel: string;
  isBusy: boolean;
  onPress: (game: GameCatalogItem) => void;
};

const resolveGameTag = (game: GameCatalogItem, locale: Locale): string =>
  game.mode === 'local'
    ? 'Local'
    : game.mode === 'remote'
      ? 'Online'
      : locale === 'pt'
        ? 'Festa'
        : 'Party';

export function CatalogGameCard({
  game,
  locale,
  accessibilityLabel,
  isBusy,
  onPress,
}: CatalogGameCardProps) {
  const { theme } = useTheme();
  const accent = getGameAccent(game.id);
  const title = game.title[locale];
  const playersRange = `${game.players.min}-${game.players.max}`;
  const tagLabel = resolveGameTag(game, locale);
  const tagBg = game.mode === 'local' ? '#006591' : '#4338CA';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={() => onPress(game)}
      disabled={isBusy}
      style={({ pressed }) => [
        styles.cardPressable,
        ELEVATION_STYLES.card,
        {
          borderRadius: theme.semantic.card.radius,
          backgroundColor: theme.semantic.bg.surface,
          opacity: isBusy
            ? theme.semantic.motion.feedback.disabledOpacity
            : pressed
              ? theme.semantic.motion.feedback.pressedOpacity
              : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
      ]}>
      <View
        style={[
          styles.gridCard,
          {
            backgroundColor: theme.semantic.bg.surface,
            borderColor: theme.semantic.border.hairline,
          },
        ]}>
        <View style={[styles.gridCoverWrap, { backgroundColor: accent.tint }]}>
          {game.coverImage ? (
            <Image source={game.coverImage} resizeMode="cover" style={styles.gridCoverImage} />
          ) : (
            <View style={styles.gridCoverPlaceholder}>
              <Text style={styles.gridCoverGlyph}>{game.coverGlyph}</Text>
            </View>
          )}

          <View style={[styles.gridAccentPillOverlay, { backgroundColor: tagBg }]}>
            <Text
              style={[
                styles.gridAccentPillText,
                {
                  color: '#FFFFFF',
                  fontFamily: theme.semantic.typography.numberFamily,
                },
              ]}>
              {tagLabel}
            </Text>
          </View>
        </View>

        <View style={styles.gridCardFooter}>
          <LinearGradient
            pointerEvents="none"
            colors={['#FFFFFF', '#F3F0FF']}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <Text
            numberOfLines={2}
            style={[
              styles.gridCardTitle,
              {
                color: theme.semantic.text.primary,
                fontFamily: theme.semantic.typography.titleFamily,
                fontWeight: theme.semantic.typography.titleWeight,
              },
            ]}>
            {title}
          </Text>

          <View style={styles.gridCardMetaRow}>
            <View style={[styles.playersPill, { backgroundColor: accent.tint }]}>
              <Ionicons name="people-outline" size={13} color={accent.primary} />
              <Text
                style={[
                  styles.playersPillText,
                  {
                    color: accent.primary,
                    fontFamily: theme.semantic.typography.numberFamily,
                  },
                ]}>
                {playersRange}
              </Text>
            </View>

            {game.requiresVoice ? (
              <View style={[styles.voiceChip, { backgroundColor: theme.semantic.badge.warningBg }]}>
                <Ionicons name="mic" size={13} color={theme.semantic.badge.warningText} />
              </View>
            ) : null}
          </View>
        </View>
      </View>
    </Pressable>
  );
}
