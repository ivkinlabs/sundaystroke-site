import { hasExactKeys, isRecord } from './guards.ts';
import type { Fields } from './guards.ts';
import type { SundayDrawing, SundayLineStyle, SundayPathStyle, SundayPoint, SundayShape, SundayShapeKind } from '../types/sundayDrawing.ts';

export const DRAWING_WIDTH: number = 400;
export const DRAWING_HEIGHT: number = 250;

export type SvgTag = 'rect' | 'polygon' | 'circle' | 'ellipse' | 'path' | 'line' | 'text';

export interface SvgElement {
  tag: SvgTag;
  layer: number;
  attributes: Readonly<Record<string, string | number>>;
  text: string | null;
}

interface CountRange {
  min: number;
  max: number;
}

const DRAWING_FIELDS: readonly string[] = ['title', 'alt', 'caption', 'shapes'];
const SHAPES: CountRange = { min: 3, max: 60 };
const PATH_POINTS: CountRange = { min: 2, max: 12 };
const AREA_POINTS: CountRange = { min: 3, max: 16 };
const GREEN_RADIUS: CountRange = { min: 6, max: 100 };
const BUNKER_RADIUS: CountRange = { min: 4, max: 100 };
const LABEL_CHARS: CountRange = { min: 1, max: 32 };
const MARKER_NUMBERS: CountRange = { min: 1, max: 9 };
const TEXT_LIMITS: Readonly<Record<'title' | 'alt' | 'caption', number>> = { title: 80, alt: 300, caption: 200 };
const PATH_STYLES: readonly SundayPathStyle[] = ['flight', 'roll', 'aim'];
const LINE_STYLES: readonly SundayLineStyle[] = ['red-stakes', 'yellow-stakes', 'white-stakes', 'measure'];
const ARROW_LENGTH: number = 10;
const ARROW_HALF_WIDTH: number = 5;
const TICK_HALF: number = 5;
const LABEL_SIZE: number = 13;
const LABEL_CHAR_WIDTH: number = 8.5;

const SHAPE_FIELDS: Readonly<Record<SundayShapeKind, readonly string[]>> = {
  fairway: ['kind', 'points'],
  water: ['kind', 'points'],
  green: ['kind', 'at', 'radius'],
  bunker: ['kind', 'at', 'rx', 'ry'],
  tree: ['kind', 'at'],
  tee: ['kind', 'at'],
  flag: ['kind', 'at'],
  ball: ['kind', 'at'],
  golfer: ['kind', 'at'],
  path: ['kind', 'points', 'style'],
  line: ['kind', 'from', 'to', 'style'],
  marker: ['kind', 'at', 'number'],
  label: ['kind', 'at', 'text'],
};

const LAYERS: Readonly<Record<SundayShapeKind, number>> = {
  fairway: 1,
  water: 2,
  green: 3,
  bunker: 4,
  line: 5,
  tree: 6,
  path: 7,
  tee: 8,
  flag: 8,
  ball: 8,
  golfer: 8,
  marker: 9,
  label: 10,
};

const DRAWING_COLORS = {
  ground: 'var(--turf)',
  fairway: 'var(--lane)',
  green: '#2f7d57',
  greenEdge: '#3f9a6d',
  sand: '#d9c58f',
  water: '#1f5f8b',
  waterEdge: '#3b82b8',
  tree: '#123d2c',
  treeEdge: '#0a2219',
  ink: 'var(--ice)',
  quiet: 'var(--mist)',
  flight: 'var(--volt)',
  onFlight: 'var(--on-volt)',
  flag: 'var(--flare)',
  hole: 'var(--void)',
  ball: '#ffffff',
} as const;

const STAKE_COLORS: Readonly<Record<Exclude<SundayLineStyle, 'measure'>, string>> = {
  'red-stakes': '#e5484d',
  'yellow-stakes': '#f5c542',
  'white-stakes': '#f2f4f7',
};

function isPoint(value: unknown): value is SundayPoint {
  return isRecord(value) && hasExactKeys(value, ['x', 'y']) && Number.isFinite(value.x) && Number.isFinite(value.y);
}

function onCanvas(point: SundayPoint): boolean {
  return point.x >= 0 && point.x <= DRAWING_WIDTH && point.y >= 0 && point.y <= DRAWING_HEIGHT;
}

function pointList(value: unknown): readonly SundayPoint[] | null {
  return Array.isArray(value) && value.every(isPoint) ? value : null;
}

function inRange(value: unknown, range: CountRange): boolean {
  return typeof value === 'number' && value >= range.min && value <= range.max;
}

function countProblem(count: number, range: CountRange, what: string): string[] {
  return count < range.min || count > range.max ? [`${count} ${what}; ${range.min} to ${range.max} allowed`] : [];
}

function pointsOf(shape: Fields): readonly unknown[] {
  return [shape.at, shape.from, shape.to, ...(Array.isArray(shape.points) ? shape.points : [])].filter((value) => value !== undefined);
}

function kindProblems(kind: SundayShapeKind, shape: Fields): string[] {
  switch (kind) {
    case 'fairway':
    case 'water':
      return countProblem(pointList(shape.points)?.length ?? 0, AREA_POINTS, 'points');
    case 'path':
      return [
        ...countProblem(pointList(shape.points)?.length ?? 0, PATH_POINTS, 'points'),
        ...(PATH_STYLES.some((style) => style === shape.style) ? [] : [`style must be one of ${PATH_STYLES.join(', ')}`]),
      ];
    case 'line':
      return LINE_STYLES.some((style) => style === shape.style) ? [] : [`style must be one of ${LINE_STYLES.join(', ')}`];
    case 'green':
      return inRange(shape.radius, GREEN_RADIUS) ? [] : [`radius must be ${GREEN_RADIUS.min} to ${GREEN_RADIUS.max}`];
    case 'bunker':
      return inRange(shape.rx, BUNKER_RADIUS) && inRange(shape.ry, BUNKER_RADIUS) ? [] : [`rx and ry must be ${BUNKER_RADIUS.min} to ${BUNKER_RADIUS.max}`];
    case 'marker':
      return Number.isInteger(shape.number) && inRange(shape.number, MARKER_NUMBERS) ? [] : [`number must be a whole number from ${MARKER_NUMBERS.min} to ${MARKER_NUMBERS.max}`];
    case 'label':
      return typeof shape.text === 'string' && isPoint(shape.at) ? labelProblems(shape.text.trim(), shape.at) : ['text must be text'];
    case 'tree':
    case 'tee':
    case 'flag':
    case 'ball':
    case 'golfer':
      return [];
    default: {
      const exhaustive: never = kind;
      throw new Error(`Unhandled shape ${String(exhaustive)}`);
    }
  }
}

function labelProblems(text: string, at: SundayPoint): string[] {
  const length = countProblem(text.length, LABEL_CHARS, 'characters').map((problem) => `text has ${problem}`);
  const fits = at.x + text.length * LABEL_CHAR_WIDTH <= DRAWING_WIDTH && at.y >= LABEL_SIZE;
  return fits ? length : [...length, 'text runs off the canvas; move it left or down'];
}

function isShapeKind(value: unknown): value is SundayShapeKind {
  return typeof value === 'string' && Object.hasOwn(SHAPE_FIELDS, value);
}

function shapeProblems(value: unknown, label: string): string[] {
  if (!isRecord(value) || !isShapeKind(value.kind)) {
    const kind = isRecord(value) && typeof value.kind === 'string' ? value.kind : 'a value without a kind';
    return [`${label}: ${kind} is not a drawing shape`];
  }
  const named = `${label} (${value.kind})`;
  const fields = SHAPE_FIELDS[value.kind];
  if (!hasExactKeys(value, fields)) return [`${named}: fields must be ${fields.join(', ')}`];
  const points = pointsOf(value);
  if (!points.every(isPoint)) return [`${named}: every point needs a number x and y`];
  const problems = points.every(onCanvas) ? [] : [`a point is outside the ${DRAWING_WIDTH} by ${DRAWING_HEIGHT} canvas`];
  return [...problems, ...kindProblems(value.kind, value)].map((problem) => `${named}: ${problem}`);
}

export function drawingProblems(value: unknown, label: string): readonly string[] {
  if (!isRecord(value) || !hasExactKeys(value, DRAWING_FIELDS)) return [`${label} must have exactly ${DRAWING_FIELDS.join(', ')}`];
  const problems: string[] = [];
  for (const [field, limit] of Object.entries(TEXT_LIMITS)) {
    const text = value[field];
    const named = field === 'alt' ? 'alt text' : field;
    if (typeof text !== 'string' || text.trim() === '') problems.push(`${label} needs its ${named}`);
    else if (text.length > limit) problems.push(`${label} ${named} has ${text.length} characters; at most ${limit}`);
  }
  if (!Array.isArray(value.shapes)) return [...problems, `${label} shapes must be a list`];
  problems.push(...countProblem(value.shapes.length, SHAPES, 'shapes').map((problem) => `${label} has ${problem}`));
  value.shapes.forEach((shape, at) => problems.push(...shapeProblems(shape, `${label} shape ${at + 1}`)));
  return problems;
}

export function isDrawing(value: unknown): value is SundayDrawing {
  return drawingProblems(value, 'drawing').length === 0;
}

function round(value: number): number {
  return Math.round(value * 10) / 10;
}

function pointText(points: readonly SundayPoint[]): string {
  return points.map((point) => `${round(point.x)},${round(point.y)}`).join(' ');
}

function smoothPath(points: readonly SundayPoint[]): string {
  const [first] = points;
  if (first === undefined) return '';
  const segments = points.slice(1).map((end, at) => {
    const start = points[at] ?? end;
    const before = points[at - 1] ?? start;
    const after = points[at + 2] ?? end;
    const c1 = { x: start.x + (end.x - before.x) / 6, y: start.y + (end.y - before.y) / 6 };
    const c2 = { x: end.x - (after.x - start.x) / 6, y: end.y - (after.y - start.y) / 6 };
    return `C ${round(c1.x)} ${round(c1.y)} ${round(c2.x)} ${round(c2.y)} ${round(end.x)} ${round(end.y)}`;
  });
  return [`M ${round(first.x)} ${round(first.y)}`, ...segments].join(' ');
}

function arrowhead(points: readonly SundayPoint[]): readonly SundayPoint[] {
  const end = points[points.length - 1];
  const before = points[points.length - 2];
  if (end === undefined || before === undefined) return [];
  const length = Math.hypot(end.x - before.x, end.y - before.y) || 1;
  const ux = (end.x - before.x) / length;
  const uy = (end.y - before.y) / length;
  const base = { x: end.x - ux * ARROW_LENGTH, y: end.y - uy * ARROW_LENGTH };
  return [end, { x: base.x + uy * ARROW_HALF_WIDTH, y: base.y - ux * ARROW_HALF_WIDTH }, { x: base.x - uy * ARROW_HALF_WIDTH, y: base.y + ux * ARROW_HALF_WIDTH }];
}

function element(tag: SvgTag, layer: number, attributes: Readonly<Record<string, string | number>>, text: string | null = null): SvgElement {
  return { tag, layer, attributes, text };
}

function pathElements(points: readonly SundayPoint[], style: SundayPathStyle, layer: number): SvgElement[] {
  const color = style === 'aim' ? DRAWING_COLORS.quiet : DRAWING_COLORS.flight;
  const dash = style === 'flight' ? 'none' : style === 'roll' ? '2 6' : '6 6';
  const width = style === 'flight' ? 3 : 2;
  const line = element('path', layer, { d: smoothPath(points), fill: 'none', stroke: color, 'stroke-width': width, 'stroke-dasharray': dash, 'stroke-linecap': 'round' });
  return style === 'aim' ? [line] : [line, element('polygon', layer, { points: pointText(arrowhead(points)), fill: color })];
}

function lineElements(from: SundayPoint, to: SundayPoint, style: SundayLineStyle, layer: number): SvgElement[] {
  if (style !== 'measure') {
    return [element('line', layer, { x1: from.x, y1: from.y, x2: to.x, y2: to.y, stroke: STAKE_COLORS[style], 'stroke-width': 4, 'stroke-dasharray': '1 9', 'stroke-linecap': 'round' })];
  }
  const length = Math.hypot(to.x - from.x, to.y - from.y) || 1;
  const nx = (-(to.y - from.y) / length) * TICK_HALF;
  const ny = ((to.x - from.x) / length) * TICK_HALF;
  const stroke = { stroke: DRAWING_COLORS.ink, 'stroke-width': 1.5 };
  return [
    element('line', layer, { x1: from.x, y1: from.y, x2: to.x, y2: to.y, ...stroke }),
    element('line', layer, { x1: round(from.x - nx), y1: round(from.y - ny), x2: round(from.x + nx), y2: round(from.y + ny), ...stroke }),
    element('line', layer, { x1: round(to.x - nx), y1: round(to.y - ny), x2: round(to.x + nx), y2: round(to.y + ny), ...stroke }),
  ];
}

function shapeElements(shape: SundayShape): SvgElement[] {
  const layer = LAYERS[shape.kind];
  switch (shape.kind) {
    case 'fairway':
      return [element('polygon', layer, { points: pointText(shape.points), fill: DRAWING_COLORS.fairway, 'stroke-linejoin': 'round' })];
    case 'water':
      return [element('polygon', layer, { points: pointText(shape.points), fill: DRAWING_COLORS.water, stroke: DRAWING_COLORS.waterEdge, 'stroke-width': 2, 'stroke-linejoin': 'round' })];
    case 'green':
      return [element('circle', layer, { cx: shape.at.x, cy: shape.at.y, r: shape.radius, fill: DRAWING_COLORS.green, stroke: DRAWING_COLORS.greenEdge, 'stroke-width': 2 })];
    case 'bunker':
      return [element('ellipse', layer, { cx: shape.at.x, cy: shape.at.y, rx: shape.rx, ry: shape.ry, fill: DRAWING_COLORS.sand })];
    case 'tree':
      return [element('circle', layer, { cx: shape.at.x, cy: shape.at.y, r: 11, fill: DRAWING_COLORS.tree, stroke: DRAWING_COLORS.treeEdge, 'stroke-width': 2 })];
    case 'tee':
      return [-6, 6].map((offset) => element('circle', layer, { cx: shape.at.x + offset, cy: shape.at.y, r: 3, fill: DRAWING_COLORS.ink }));
    case 'flag':
      return [
        element('circle', layer, { cx: shape.at.x, cy: shape.at.y, r: 2.5, fill: DRAWING_COLORS.hole }),
        element('line', layer, { x1: shape.at.x, y1: shape.at.y, x2: shape.at.x, y2: shape.at.y - 26, stroke: DRAWING_COLORS.ink, 'stroke-width': 2 }),
        element('polygon', layer, { points: pointText([{ x: shape.at.x, y: shape.at.y - 26 }, { x: shape.at.x + 14, y: shape.at.y - 21 }, { x: shape.at.x, y: shape.at.y - 16 }]), fill: DRAWING_COLORS.flag }),
      ];
    case 'ball':
      return [element('circle', layer, { cx: shape.at.x, cy: shape.at.y, r: 4, fill: DRAWING_COLORS.ball, stroke: DRAWING_COLORS.hole, 'stroke-width': 1 })];
    case 'golfer':
      return [
        element('circle', layer, { cx: shape.at.x, cy: shape.at.y - 21, r: 5, fill: DRAWING_COLORS.ink }),
        element('line', layer, { x1: shape.at.x, y1: shape.at.y - 15, x2: shape.at.x, y2: shape.at.y - 6, stroke: DRAWING_COLORS.ink, 'stroke-width': 4, 'stroke-linecap': 'round' }),
        element('line', layer, { x1: shape.at.x, y1: shape.at.y - 6, x2: shape.at.x - 4, y2: shape.at.y, stroke: DRAWING_COLORS.ink, 'stroke-width': 3, 'stroke-linecap': 'round' }),
        element('line', layer, { x1: shape.at.x, y1: shape.at.y - 6, x2: shape.at.x + 4, y2: shape.at.y, stroke: DRAWING_COLORS.ink, 'stroke-width': 3, 'stroke-linecap': 'round' }),
      ];
    case 'path':
      return pathElements(shape.points, shape.style, layer);
    case 'line':
      return lineElements(shape.from, shape.to, shape.style, layer);
    case 'marker':
      return [
        element('circle', layer, { cx: shape.at.x, cy: shape.at.y, r: 11, fill: DRAWING_COLORS.flight }),
        element('text', layer, { x: shape.at.x, y: shape.at.y + 4.5, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: DRAWING_COLORS.onFlight }, String(shape.number)),
      ];
    case 'label':
      return [
        element(
          'text',
          layer,
          { x: shape.at.x, y: shape.at.y, 'font-size': LABEL_SIZE, 'font-weight': 600, fill: DRAWING_COLORS.ink, stroke: DRAWING_COLORS.ground, 'stroke-width': 4, 'paint-order': 'stroke', 'stroke-linejoin': 'round' },
          shape.text.trim(),
        ),
      ];
    default: {
      const exhaustive: never = shape;
      throw new Error(`Unhandled shape ${JSON.stringify(exhaustive)}`);
    }
  }
}

export function drawingElements(drawing: SundayDrawing): readonly SvgElement[] {
  const ground = element('rect', 0, { x: 0, y: 0, width: DRAWING_WIDTH, height: DRAWING_HEIGHT, rx: 12, fill: DRAWING_COLORS.ground });
  const shapes = drawing.shapes.flatMap(shapeElements).sort((a, b) => a.layer - b.layer);
  return [ground, ...shapes];
}
