import { Point } from '@/src/features/games/draw-pass/types/drawPass.types';

export const DRAW_LOGICAL_WIDTH = 360;
export const DRAW_LOGICAL_HEIGHT = 300;
export const DRAW_QUICK_COLORS = [
  '#181C3A',
  '#EF4444',
  '#F59E0B',
  '#22C55E',
  '#0EA5E9',
  '#8B5CF6',
];
export const DRAW_BRUSH_SIZES = [3, 6, 12];

/**
 * Converts a list of points into a smooth SVG quadratic Bezier path.
 */
export function buildSmoothPath(points: Point[]): string {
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
