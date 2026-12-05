import type { SundayPoint } from '../types/sunday.ts';

export const DRAWING_WIDTH: number = 400;
export const DRAWING_HEIGHT: number = 240;
const ARROW_LENGTH: number = 10;
const ARROW_HALF_WIDTH: number = 5;

function rounded(value: number): string {
  return String(Math.round(value * 10) / 10);
}

function point(at: SundayPoint): string {
  return `${rounded(at[0])} ${rounded(at[1])}`;
}

function midpoint(a: SundayPoint, b: SundayPoint): SundayPoint {
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
}

function at(points: readonly SundayPoint[], index: number): SundayPoint {
  const found = points[((index % points.length) + points.length) % points.length];
  if (found === undefined) throw new Error('a drawing shape has no points');
  return found;
}

export function closedPath(points: readonly SundayPoint[]): string {
  const start = midpoint(at(points, -1), at(points, 0));
  const curves = points.map((corner, index) => `Q ${point(corner)} ${point(midpoint(corner, at(points, index + 1)))}`);
  return `M ${point(start)} ${curves.join(' ')} Z`;
}

export function openPath(points: readonly SundayPoint[]): string {
  const inner = points.slice(1, -1).map((corner, index) => `Q ${point(corner)} ${point(midpoint(corner, at(points, index + 2)))}`);
  return [`M ${point(at(points, 0))}`, ...inner, `L ${point(at(points, -1))}`].join(' ');
}

export function arrowHead(points: readonly SundayPoint[]): string {
  const tip = at(points, -1);
  const from = at(points, -2);
  const length = Math.hypot(tip[0] - from[0], tip[1] - from[1]) || 1;
  const along: SundayPoint = [(tip[0] - from[0]) / length, (tip[1] - from[1]) / length];
  const base: SundayPoint = [tip[0] - along[0] * ARROW_LENGTH, tip[1] - along[1] * ARROW_LENGTH];
  const left: SundayPoint = [base[0] - along[1] * ARROW_HALF_WIDTH, base[1] + along[0] * ARROW_HALF_WIDTH];
  const right: SundayPoint = [base[0] + along[1] * ARROW_HALF_WIDTH, base[1] - along[0] * ARROW_HALF_WIDTH];
  return `M ${point(tip)} L ${point(left)} L ${point(right)} Z`;
}
