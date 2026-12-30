import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  DRAW_BRUSH_SIZES,
  DRAW_QUICK_COLORS,
} from '@/src/features/games/draw-pass/utils/drawingBoard.utils';
import { getGameAccent, useTheme } from '@/src/theme';
import { triggerHaptic } from '@/src/ui/feedback';

type DrawingBoardToolbarProps = {
  activeColor: string;
  brushSize: number;
  hasStrokes: boolean;
  isPt: boolean;
  onSelectColor: (color: string) => void;
  onSelectBrushSize: (size: number) => void;
  onOpenColorPicker: () => void;
  onUndo?: () => void;
  onClear?: () => void;
};

export function DrawingBoardToolbar({
  activeColor,
  brushSize,
  hasStrokes,
  isPt,
  onSelectColor,
  onSelectBrushSize,
  onOpenColorPicker,
  onUndo,
  onClear,
}: DrawingBoardToolbarProps) {
  const { theme } = useTheme();
  const accent = getGameAccent('draw-pass');
  const isCustomColor = !DRAW_QUICK_COLORS.includes(activeColor);

  return (
    <View style={styles.toolbar}>
      <View style={styles.row}>
        {DRAW_QUICK_COLORS.map((color) => {
          const selected = activeColor === color;
          return (
            <Pressable
              key={color}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => {
                onSelectColor(color);
                triggerHaptic('selection');
              }}
              style={[
                styles.dotOuter,
                {
                  borderColor: selected ? accent.primary : 'transparent',
                  backgroundColor: selected ? '#FFFFFF' : 'transparent',
                },
              ]}>
              <View style={[styles.dotInner, { backgroundColor: color }]} />
            </Pressable>
          );
        })}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isPt ? 'Mais cores' : 'More colors'}
          onPress={onOpenColorPicker}
          style={[
            styles.dotOuter,
            { borderColor: isCustomColor ? accent.primary : 'transparent' },
          ]}>
          {isCustomColor ? (
            <View style={[styles.dotInner, { backgroundColor: activeColor }]} />
          ) : (
            <LinearGradient
              colors={['#EF4444', '#F59E0B', '#22C55E', '#0EA5E9', '#A855F7']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.rainbowInner}>
              <Ionicons name="add" size={14} color="#FFFFFF" />
            </LinearGradient>
          )}
        </Pressable>

        {onUndo ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isPt ? 'Desfazer' : 'Undo'}
            disabled={!hasStrokes}
            onPress={onUndo}
            style={[
              styles.iconChip,
              {
                backgroundColor: theme.semantic.bg.surface,
                borderColor: theme.semantic.border.hairline,
                opacity: !hasStrokes ? 0.4 : 1,
              },
            ]}>
            <Ionicons
              name="arrow-undo-outline"
              size={16}
              color={theme.semantic.text.secondary}
            />
          </Pressable>
        ) : null}
      </View>

      <View style={styles.rowBetween}>
        <View style={styles.row}>
          {DRAW_BRUSH_SIZES.map((size) => {
            const selected = brushSize === size;
            return (
              <Pressable
                key={`brush-${size}`}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => {
                  onSelectBrushSize(size);
                  triggerHaptic('selection');
                }}
                style={[
                  styles.brushChip,
                  {
                    backgroundColor: selected ? accent.tint : theme.semantic.bg.surface,
                    borderColor: selected ? accent.primary : theme.semantic.border.hairline,
                  },
                ]}>
                <View
                  style={{
                    width: size + 4,
                    height: size + 4,
                    borderRadius: 999,
                    backgroundColor: activeColor,
                  }}
                />
              </Pressable>
            );
          })}
        </View>

        {onClear ? (
          <Pressable
            accessibilityRole="button"
            disabled={!hasStrokes}
            onPress={onClear}
            style={[
              styles.clearChip,
              {
                backgroundColor: theme.semantic.bg.surface,
                borderColor: theme.semantic.border.hairline,
                opacity: !hasStrokes ? 0.4 : 1,
              },
            ]}>
            <Ionicons name="trash-outline" size={15} color={theme.semantic.text.secondary} />
            <Text
              style={[
                styles.clearText,
                {
                  color: theme.semantic.text.secondary,
                  fontFamily: theme.semantic.typography.bodyFamily,
                  fontWeight: theme.semantic.typography.bodyWeight,
                },
              ]}>
              {isPt ? 'Limpar' : 'Clear'}
            </Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  toolbar: {
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  dotOuter: {
    width: 32,
    height: 32,
    borderRadius: 999,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotInner: {
    width: 22,
    height: 22,
    borderRadius: 999,
  },
  rainbowInner: {
    width: 24,
    height: 24,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconChip: {
    width: 32,
    height: 32,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brushChip: {
    width: 36,
    height: 34,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    minHeight: 34,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
  },
  clearText: {
    fontSize: 12,
    lineHeight: 16,
  },
});
