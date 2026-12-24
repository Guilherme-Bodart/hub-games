import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { DRAW_CATEGORIES, DrawCategoryId } from '@/src/features/games/draw-pass/content';
import { ELEVATION_STYLES, getGameAccent, useTheme } from '@/src/theme';

type DrawPassPromptComposerProps = {
  isPt: boolean;
  locale: 'pt' | 'en';
  category: DrawCategoryId;
  value: string;
  onChangeText: (text: string) => void;
  onSelectCategory: (category: DrawCategoryId) => void;
  onReroll: () => void;
  onSubmit: () => void;
};

export function DrawPassPromptComposer({
  isPt,
  locale,
  category,
  value,
  onChangeText,
  onSelectCategory,
  onReroll,
  onSubmit,
}: DrawPassPromptComposerProps) {
  const { theme } = useTheme();
  const accent = getGameAccent('draw-pass');

  return (
    <View style={styles.root}>
      <Text
        style={[
          styles.title,
          {
            color: theme.semantic.text.primary,
            fontFamily: theme.semantic.typography.titleFamily,
            fontWeight: theme.semantic.typography.titleWeight,
          },
        ]}>
        {isPt ? 'Invente uma frase maluca' : 'Write a funny prompt'}
      </Text>
      <Text
        style={[
          styles.subtitle,
          {
            color: theme.semantic.text.secondary,
            fontFamily: theme.semantic.typography.bodyFamily,
            fontWeight: theme.semantic.typography.bodyWeight,
          },
        ]}>
        {isPt
          ? 'Alguém da mesa vai tentar desenhar o que você escrever.'
          : 'Someone at the table will try to draw what you write.'}
      </Text>

      <View style={styles.categories}>
        {DRAW_CATEGORIES.map((item) => {
          const active = item.id === category;
          return (
            <Pressable
              key={item.id}
              onPress={() => onSelectCategory(item.id)}
              style={[
                styles.categoryPill,
                {
                  backgroundColor: active ? accent.primary : theme.semantic.bg.surface,
                  borderColor: active ? accent.primary : theme.semantic.border.hairline,
                },
              ]}>
              <Text
                style={[
                  styles.categoryText,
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

      <View
        style={[
          styles.inputShell,
          ELEVATION_STYLES.card,
          {
            backgroundColor: theme.semantic.bg.surface,
            borderColor: 'rgba(15, 23, 42, 0.06)',
          },
        ]}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={
            isPt
              ? 'Ex.: Um pinguim andando de skate...'
              : 'E.g., A penguin on a skateboard...'
          }
          placeholderTextColor={theme.semantic.input.placeholder}
          multiline
          maxLength={90}
          returnKeyType="send"
          onSubmitEditing={value.trim() ? onSubmit : undefined}
          style={[
            styles.input,
            {
              color: theme.semantic.text.primary,
              fontFamily: theme.semantic.typography.titleFamily,
              fontWeight: theme.semantic.typography.titleWeight,
            },
          ]}
        />
      </View>

      <Pressable onPress={onReroll} style={[styles.shuffleBtn, { backgroundColor: accent.tint }]}>
        <Ionicons name="shuffle-outline" size={16} color={accent.plinth} />
        <Text
          style={[
            styles.shuffleText,
            {
              color: accent.plinth,
              fontFamily: theme.semantic.typography.titleFamily,
              fontWeight: theme.semantic.typography.titleWeight,
            },
          ]}>
          {isPt ? 'Sortear ideia pronta' : 'Pick a random idea'}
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
    paddingVertical: 20,
    gap: 14,
  },
  title: {
    fontSize: 26,
    lineHeight: 32,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    maxWidth: 290,
  },
  categories: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
  },
  categoryPill: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  categoryText: {
    fontSize: 13,
    lineHeight: 16,
  },
  inputShell: {
    width: '100%',
    borderWidth: 1,
    borderRadius: 22,
    minHeight: 88,
    paddingHorizontal: 18,
    paddingVertical: 14,
    justifyContent: 'center',
    marginTop: 4,
  },
  input: {
    fontSize: 18,
    lineHeight: 24,
    textAlign: 'center',
  },
  shuffleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 9,
  },
  shuffleText: {
    fontSize: 13,
    lineHeight: 17,
  },
});
