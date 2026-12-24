import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { DrawingBoard } from '@/src/features/games/draw-pass/components/DrawingBoard';
import { DRAW_CATEGORIES, DrawCategoryId } from '@/src/features/games/draw-pass/content';
import {
  ChainEntry,
  DrawPassPlayer,
  Stroke,
} from '@/src/features/games/draw-pass/types/drawPass.types';
import { Locale } from '@/src/i18n';
import { ELEVATION_STYLES, getGameAccent, useTheme } from '@/src/theme';
import { AvatarSprite } from '@/src/ui/atoms';

type DrawPassTurnCardProps = {
  locale: Locale;
  isPt: boolean;
  turnIndex: number;
  category: DrawCategoryId;
  activePlayer: DrawPassPlayer;
  isDrawingTurn: boolean;
  promptToDraw: string;
  currentStrokes: Stroke[];
  currentGuess: string;
  previousEntry?: ChainEntry;
  showCategoryControls?: boolean;
  onSelectCategory?: (category: DrawCategoryId) => void;
  onRerollPrompt?: () => void;
  onAddStroke: (stroke: Stroke) => void;
  onUndoStroke?: () => void;
  onClearCanvas: () => void;
  onChangeGuess: (text: string) => void;
  onSubmitStep: () => void;
};

export function DrawPassTurnCard({
  locale,
  isPt,
  turnIndex,
  category,
  activePlayer,
  isDrawingTurn,
  promptToDraw,
  currentStrokes,
  currentGuess,
  previousEntry,
  showCategoryControls = turnIndex === 0,
  onSelectCategory,
  onRerollPrompt,
  onAddStroke,
  onUndoStroke,
  onClearCanvas,
  onChangeGuess,
  onSubmitStep,
}: DrawPassTurnCardProps) {
  const { theme } = useTheme();
  const accent = getGameAccent('draw-pass');

  return (
    <View style={styles.root}>
      {isDrawingTurn ? (
        <>
          <View style={styles.promptBand}>
            <View style={styles.promptHeader}>
              <View style={[styles.tagPill, { backgroundColor: accent.tint }]}>
                <Text
                  style={[
                    styles.tagText,
                    {
                      color: accent.plinth,
                      fontFamily: theme.semantic.typography.numberFamily,
                      fontWeight: theme.semantic.typography.numberWeight,
                    },
                  ]}>
                  {isPt ? 'Desenhe' : 'Draw'}
                </Text>
              </View>
              {showCategoryControls && onRerollPrompt ? (
                <Pressable
                  onPress={onRerollPrompt}
                  style={[styles.rerollBtn, { backgroundColor: theme.semantic.bg.surface }]}>
                  <Ionicons name="shuffle-outline" size={16} color={accent.plinth} />
                </Pressable>
              ) : null}
            </View>
            <Text
              style={[
                styles.promptText,
                {
                  color: theme.semantic.text.primary,
                  fontFamily: theme.semantic.typography.titleFamily,
                  fontWeight: theme.semantic.typography.titleWeight,
                },
              ]}>
              “{promptToDraw}”
            </Text>
            {showCategoryControls && onSelectCategory ? (
              <View style={styles.categoriesRow}>
                {DRAW_CATEGORIES.map((item) => {
                  const active = item.id === category;
                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => onSelectCategory(item.id)}
                      style={[
                        styles.catChip,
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

          <DrawingBoard
            strokes={currentStrokes}
            interactive
            isPt={isPt}
            onAddStroke={onAddStroke}
            onUndo={onUndoStroke}
            onClear={onClearCanvas}
          />
        </>
      ) : (
        <>
          <View style={styles.guessHeader}>
            {previousEntry?.type === 'drawing' ? (
              <AvatarSprite avatarId={previousEntry.authorAvatarId} size={28} />
            ) : (
              <AvatarSprite avatarId={activePlayer.avatarId} size={28} />
            )}
            <Text
              style={[
                styles.guessTitle,
                {
                  color: theme.semantic.text.primary,
                  fontFamily: theme.semantic.typography.titleFamily,
                  fontWeight: theme.semantic.typography.titleWeight,
                },
              ]}>
              {previousEntry?.type === 'drawing'
                ? isPt
                  ? `O que ${previousEntry.authorName} desenhou?`
                  : `What did ${previousEntry.authorName} draw?`
                : isPt
                  ? 'O que você acha que é?'
                  : 'What do you think it is?'}
            </Text>
          </View>

          {previousEntry?.type === 'drawing' ? (
            <DrawingBoard strokes={previousEntry.strokes} interactive={false} isPt={isPt} />
          ) : null}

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
              value={currentGuess}
              onChangeText={onChangeGuess}
              placeholder={
                isPt ? 'Escreva o que você acha que é...' : 'Type what you think it is...'
              }
              placeholderTextColor={theme.semantic.input.placeholder}
              returnKeyType="send"
              autoCorrect={false}
              onSubmitEditing={currentGuess.trim() ? onSubmitStep : undefined}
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
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: 14,
  },
  promptBand: {
    gap: 8,
  },
  promptHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tagPill: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  tagText: {
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.7,
    textTransform: 'uppercase',
  },
  rerollBtn: {
    width: 32,
    height: 32,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  promptText: {
    fontSize: 20,
    lineHeight: 26,
  },
  categoriesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  catChip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 5,
  },
  catText: {
    fontSize: 12,
    lineHeight: 15,
  },
  guessHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  guessTitle: {
    fontSize: 18,
    lineHeight: 23,
    flex: 1,
  },
  inputShell: {
    borderWidth: 1,
    borderRadius: 999,
    minHeight: 54,
    paddingHorizontal: 20,
    justifyContent: 'center',
  },
  input: {
    fontSize: 16,
    lineHeight: 21,
    textAlign: 'center',
    paddingVertical: 10,
  },
});
