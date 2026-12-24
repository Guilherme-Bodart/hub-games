import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FLAG_CATEGORIES, FlagCategoryId } from '@/src/features/games/red-green-flag/content';
import { FlagPlayer } from '@/src/features/games/red-green-flag/hooks/useRedGreenFlagGame';
import { Locale } from '@/src/i18n';
import { getGameAccent, useTheme } from '@/src/theme';
import { AvatarSprite } from '@/src/ui/atoms';

type FlagRoundHeaderProps = {
  locale: Locale;
  isPt: boolean;
  singlePlayer: FlagPlayer;
  category: FlagCategoryId;
  showControls: boolean;
  onSelectCategory: (category: FlagCategoryId) => void;
  onRerollHand: () => void;
};

export function FlagRoundHeader({
  locale,
  isPt,
  singlePlayer,
  category,
  showControls,
  onSelectCategory,
  onRerollHand,
}: FlagRoundHeaderProps) {
  const { theme } = useTheme();
  const accent = getGameAccent('red-green-flag');

  return (
    <View style={styles.root}>
      <View style={styles.singleRow}>
        <View style={styles.singleInfo}>
          <AvatarSprite avatarId={singlePlayer.avatarId} size={34} />
          <Text
            numberOfLines={1}
            style={[
              styles.singleText,
              {
                color: theme.semantic.text.primary,
                fontFamily: theme.semantic.typography.titleFamily,
                fontWeight: theme.semantic.typography.titleWeight,
              },
            ]}>
            {isPt
              ? `Pretendente para ${singlePlayer.name}`
              : `Date for ${singlePlayer.name}`}
          </Text>
        </View>

        {showControls ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isPt ? 'Sortear novas cartas' : 'Shuffle cards'}
            onPress={onRerollHand}
            style={[styles.rerollBtn, { backgroundColor: accent.tint }]}>
            <Ionicons name="shuffle-outline" size={18} color={accent.plinth} />
          </Pressable>
        ) : null}
      </View>

      {showControls ? (
        <View style={styles.categoriesRow}>
          {FLAG_CATEGORIES.map((item) => {
            const active = item.id === category;
            return (
              <Pressable
                key={item.id}
                onPress={() => onSelectCategory(item.id)}
                style={[
                  styles.catPill,
                  {
                    backgroundColor: active ? accent.primary : theme.semantic.bg.surface,
                    borderColor: active ? accent.primary : theme.semantic.border.hairline,
                  },
                ]}>
                <Text
                  style={[
                    styles.catText,
                    {
                      color: active ? '#FFFFFF' : theme.semantic.text.secondary,
                      fontFamily: theme.semantic.typography.bodyFamily,
                      fontWeight: theme.semantic.typography.bodyWeight,
                    },
                  ]}>
                  {item.label[locale]}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: 10,
  },
  singleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  singleInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 0,
  },
  singleText: {
    fontSize: 17,
    lineHeight: 22,
    flexShrink: 1,
  },
  rerollBtn: {
    width: 36,
    height: 36,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoriesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  catPill: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  catText: {
    fontSize: 12,
    lineHeight: 15,
  },
});
