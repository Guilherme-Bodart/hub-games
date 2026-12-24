import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useMemo, useRef, useState } from 'react';
import { LayoutChangeEvent, PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { DrawColorPickerModal } from '@/src/features/games/draw-pass/components/DrawColorPickerModal';
import { Point, Stroke } from '@/src/features/games/draw-pass/types/drawPass.types';
import { ELEVATION_STYLES, getGameAccent, useTheme } from '@/src/theme';
import { triggerHaptic } from '@/src/ui/feedback';

const LOGICAL_WIDTH = 360;
const LOGICAL_HEIGHT = 300;
const QUICK_COLORS = ['#181C3A', '#EF4444', '#F59E0B', '#22C55E', '#0EA5E9', '#8B5CF6'];
const BRUSH_SIZES = [3, 6, 12];

/**
 * Converts a list of points into a smooth SVG quadratic Bezier path.
 */
function buildSmoothPath(points: Point[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) {
    const p = points[0];
    return `M ${p.x.toFixed(1)} ${p.y.toFixed(1)} L ${(p.x + 0.1).toFixed(1)} ${(p.y + 0.1).toFixed(1)}`;
  }
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 1; i < points.length - 1; i += 1) {
    const curr = points[i];
    const next = points[i + 1];
    const midX = (curr.x + next.x) / 2;
    const midY = (curr.y + next.y) / 2;
    d += ` Q ${curr.x.toFixed(1)} ${curr.y.toFixed(1)} ${midX.toFixed(1)} ${midY.toFixed(1)}`;
  }
  const last = points[points.length - 1];
  d += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
  return d;
}

type DrawingBoardProps = {
  strokes: Stroke[];
  interactive: boolean;
  compact?: boolean;
  isPt?: boolean;
  onAddStroke?: (stroke: Stroke) => void;
  onUndo?: () => void;
  onClear?: () => void;
};

export function DrawingBoard({
  strokes,
  interactive,
  compact = false,
  isPt = true,
  onAddStroke,
  onUndo,
  onClear,
}: DrawingBoardProps) {
  const { theme } = useTheme();
  const accent = getGameAccent('draw-pass');

  const [activeColor, setActiveColor] = useState(QUICK_COLORS[0]);
  const [brushSize, setBrushSize] = useState(BRUSH_SIZES[1]);
  const [activePoints, setActivePoints] = useState<Point[]>([]);
  const [pickerVisible, setPickerVisible] = useState(false);
  const canvasSizeRef = useRef({ width: LOGICAL_WIDTH, height: LOGICAL_HEIGHT });

  const activePointsRef = useRef<Point[]>([]);
  const resolvedColor = activeColor;
  const resolvedSize = brushSize;

  const activeColorRef = useRef(resolvedColor);
  const brushSizeRef = useRef(resolvedSize);
  activeColorRef.current = resolvedColor;
  brushSizeRef.current = resolvedSize;

  const toLogicalPoint = (locationX: number, locationY: number): Point => {
    const { width, height } = canvasSizeRef.current;
    return {
      x: Math.max(0, Math.min(LOGICAL_WIDTH, (locationX / Math.max(width, 1)) * LOGICAL_WIDTH)),
      y: Math.max(0, Math.min(LOGICAL_HEIGHT, (locationY / Math.max(height, 1)) * LOGICAL_HEIGHT)),
    };
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => interactive,
        onMoveShouldSetPanResponder: () => interactive,
        onPanResponderGrant: (evt) => {
          if (!interactive) return;
          const pt = toLogicalPoint(evt.nativeEvent.locationX, evt.nativeEvent.locationY);
          activePointsRef.current = [pt];
          setActivePoints([pt]);
        },
        onPanResponderMove: (evt) => {
          if (!interactive) return;
          const pt = toLogicalPoint(evt.nativeEvent.locationX, evt.nativeEvent.locationY);
          const prev = activePointsRef.current[activePointsRef.current.length - 1];
          if (prev && Math.hypot(pt.x - prev.x, pt.y - prev.y) < 1.5) return;
          const next = [...activePointsRef.current, pt];
          activePointsRef.current = next;
          setActivePoints(next);
        },
        onPanResponderRelease: () => {
          if (!interactive || activePointsRef.current.length === 0) return;
          onAddStroke?.({
            color: activeColorRef.current,
            size: brushSizeRef.current,
            points: activePointsRef.current,
          });
          activePointsRef.current = [];
          setActivePoints([]);
        },
      }),
    [interactive, onAddStroke]
  );

  const handleLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    if (width > 10 && height > 10) {
      canvasSizeRef.current = { width, height };
    }
  };

  const allStrokes = useMemo(
    () =>
      activePoints.length > 0
        ? [...strokes, { color: resolvedColor, size: resolvedSize, points: activePoints }]
        : strokes,
    [activePoints, resolvedColor, resolvedSize, strokes]
  );

  const isCustomColor = !QUICK_COLORS.includes(activeColor);

  return (
    <View style={styles.wrapper}>
      <View
        onLayout={handleLayout}
        style={[
          styles.canvas,
          compact && styles.canvasCompact,
          interactive ? ELEVATION_STYLES.card : ELEVATION_STYLES.flat,
          { borderColor: theme.semantic.border.hairline },
        ]}
        {...panResponder.panHandlers}>
        {interactive && allStrokes.length === 0 ? (
          <View pointerEvents="none" style={styles.hint}>
            <Ionicons name="pencil-outline" size={22} color={theme.semantic.text.muted} />
            <Text
              style={[
                styles.hintText,
                {
                  color: theme.semantic.text.muted,
                  fontFamily: theme.semantic.typography.bodyFamily,
                  fontWeight: theme.semantic.typography.bodyWeight,
                },
              ]}>
              {isPt ? 'Desenhe com o dedo aqui' : 'Draw with your finger here'}
            </Text>
          </View>
        ) : null}

        <Svg
          width="100%"
          height="100%"
          viewBox={`0 0 ${LOGICAL_WIDTH} ${LOGICAL_HEIGHT}`}
          preserveAspectRatio="xMidYMid meet"
          pointerEvents="none">
          {allStrokes.map((stroke, idx) => (
            <Path
              key={`stroke-${idx}`}
              d={buildSmoothPath(stroke.points)}
              stroke={stroke.color}
              strokeWidth={stroke.size}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          ))}
        </Svg>
      </View>

      {interactive ? (
        <View style={styles.toolbar}>
          <View style={styles.row}>
            {QUICK_COLORS.map((color) => {
              const selected = activeColor === color;
              return (
                <Pressable
                  key={color}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => {
                    setActiveColor(color);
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
              onPress={() => setPickerVisible(true)}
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
                disabled={strokes.length === 0}
                onPress={onUndo}
                style={[
                  styles.iconChip,
                  {
                    backgroundColor: theme.semantic.bg.surface,
                    borderColor: theme.semantic.border.hairline,
                    opacity: strokes.length === 0 ? 0.4 : 1,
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
              {BRUSH_SIZES.map((size) => {
                const selected = brushSize === size;
                return (
                  <Pressable
                    key={`brush-${size}`}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    onPress={() => {
                      setBrushSize(size);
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
                disabled={strokes.length === 0}
                onPress={onClear}
                style={[
                  styles.clearChip,
                  {
                    backgroundColor: theme.semantic.bg.surface,
                    borderColor: theme.semantic.border.hairline,
                    opacity: strokes.length === 0 ? 0.4 : 1,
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
      ) : null}

      <DrawColorPickerModal
        visible={pickerVisible}
        currentColor={activeColor}
        isPt={isPt}
        onSelect={(hex) => {
          setActiveColor(hex);
          triggerHaptic('selection');
        }}
        onClose={() => setPickerVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 12,
  },
  canvas: {
    width: '100%',
    aspectRatio: LOGICAL_WIDTH / LOGICAL_HEIGHT,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  canvasCompact: {
    height: 184,
    aspectRatio: undefined,
    borderRadius: 18,
  },
  hint: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  hintText: {
    fontSize: 13,
    lineHeight: 18,
  },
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
