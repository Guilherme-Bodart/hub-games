import { Ionicons } from '@expo/vector-icons';
import { useMemo, useRef, useState } from 'react';
import { LayoutChangeEvent, PanResponder, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { DrawColorPickerModal } from '@/src/features/games/draw-pass/components/DrawColorPickerModal';
import { DrawingBoardToolbar } from '@/src/features/games/draw-pass/components/DrawingBoardToolbar';
import { Point, Stroke } from '@/src/features/games/draw-pass/types/drawPass.types';
import {
  buildSmoothPath,
  DRAW_BRUSH_SIZES,
  DRAW_LOGICAL_HEIGHT,
  DRAW_LOGICAL_WIDTH,
  DRAW_QUICK_COLORS,
} from '@/src/features/games/draw-pass/utils/drawingBoard.utils';
import { ELEVATION_STYLES, useTheme } from '@/src/theme';
import { triggerHaptic } from '@/src/ui/feedback';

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

  const [activeColor, setActiveColor] = useState(DRAW_QUICK_COLORS[0]);
  const [brushSize, setBrushSize] = useState(DRAW_BRUSH_SIZES[1]);
  const [activePoints, setActivePoints] = useState<Point[]>([]);
  const [pickerVisible, setPickerVisible] = useState(false);
  const canvasSizeRef = useRef({ width: DRAW_LOGICAL_WIDTH, height: DRAW_LOGICAL_HEIGHT });

  const activePointsRef = useRef<Point[]>([]);
  const activeColorRef = useRef(activeColor);
  const brushSizeRef = useRef(brushSize);
  activeColorRef.current = activeColor;
  brushSizeRef.current = brushSize;

  const toLogicalPoint = (locationX: number, locationY: number): Point => {
    const { width, height } = canvasSizeRef.current;
    return {
      x: Math.max(0, Math.min(DRAW_LOGICAL_WIDTH, (locationX / Math.max(width, 1)) * DRAW_LOGICAL_WIDTH)),
      y: Math.max(0, Math.min(DRAW_LOGICAL_HEIGHT, (locationY / Math.max(height, 1)) * DRAW_LOGICAL_HEIGHT)),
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
        ? [...strokes, { color: activeColor, size: brushSize, points: activePoints }]
        : strokes,
    [activePoints, activeColor, brushSize, strokes]
  );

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
          viewBox={`0 0 ${DRAW_LOGICAL_WIDTH} ${DRAW_LOGICAL_HEIGHT}`}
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
        <DrawingBoardToolbar
          activeColor={activeColor}
          brushSize={brushSize}
          hasStrokes={strokes.length > 0}
          isPt={isPt}
          onSelectColor={setActiveColor}
          onSelectBrushSize={setBrushSize}
          onOpenColorPicker={() => setPickerVisible(true)}
          onUndo={onUndo}
          onClear={onClear}
        />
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
    aspectRatio: DRAW_LOGICAL_WIDTH / DRAW_LOGICAL_HEIGHT,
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
});
