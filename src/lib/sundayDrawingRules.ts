import { hasExactKeys, isRecord } from './guards.ts';
import type { Fields } from './guards.ts';
import { DRAWING_HEIGHT, DRAWING_WIDTH, labelLength, shapeBounds } from './sundayDrawingSvg.ts';
import type { SundayDrawing, SundayLineStyle, SundayPathStyle, SundayPoint, SundayShape, SundayShapeKind } from '../types/sundayDrawing.ts';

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
const LABEL_TEXT: RegExp = /^[\p{L}\p{N} .,'’/()&+%-]+$/u;
const PATH_STYLES: readonly SundayPathStyle[] = ['flight', 'roll', 'aim'];
const LINE_STYLES: readonly SundayLineStyle[] = ['red-stakes', 'yellow-stakes', 'white-stakes', 'measure'];

const SHAPE_FIELDS = {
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
} as const satisfies Readonly<Record<SundayShapeKind, readonly string[]>>;

function isPoint(value: unknown): value is SundayPoint {
  return isRecord(value) && hasExactKeys(value, ['x', 'y']) && Number.isFinite(value.x) && Number.isFinite(value.y);
}

function pointCount(value: unknown): number {
  return Array.isArray(value) ? value.length : 0;
}

function inRange(value: unknown, range: CountRange): boolean {
  return typeof value === 'number' && value >= range.min && value <= range.max;
}

function countProblem(count: number, range: CountRange, what: string): string[] {
  return count < range.min || count > range.max ? [`${count} ${what}; ${range.min} to ${range.max} allowed`] : [];
}

function samePoint(a: SundayPoint, b: SundayPoint): boolean {
  return a.x === b.x && a.y === b.y;
}

function hasRepeatedPoint(points: readonly SundayPoint[]): boolean {
  return points.some((point, at) => at > 0 && samePoint(point, points[at - 1] ?? point));
}

function pointsOf(shape: Fields): readonly unknown[] {
  return [shape.at, shape.from, shape.to, ...(Array.isArray(shape.points) ? shape.points : [])].filter((value) => value !== undefined);
}

function kindProblems(kind: SundayShapeKind, shape: Fields): string[] {
  switch (kind) {
    case 'fairway':
    case 'water':
      return countProblem(pointCount(shape.points), AREA_POINTS, 'points');
    case 'path':
      return [
        ...countProblem(pointCount(shape.points), PATH_POINTS, 'points'),
        ...(Array.isArray(shape.points) && hasRepeatedPoint(shape.points.filter(isPoint)) ? ['two points in a row are the same; remove one'] : []),
        ...(PATH_STYLES.some((style) => style === shape.style) ? [] : [`style must be one of ${PATH_STYLES.join(', ')}`]),
      ];
    case 'line':
      return [
        ...(isPoint(shape.from) && isPoint(shape.to) && samePoint(shape.from, shape.to) ? ['from and to are the same point'] : []),
        ...(LINE_STYLES.some((style) => style === shape.style) ? [] : [`style must be one of ${LINE_STYLES.join(', ')}`]),
      ];
    case 'green':
      return inRange(shape.radius, GREEN_RADIUS) ? [] : [`radius must be ${GREEN_RADIUS.min} to ${GREEN_RADIUS.max}`];
    case 'bunker':
      return inRange(shape.rx, BUNKER_RADIUS) && inRange(shape.ry, BUNKER_RADIUS) ? [] : [`rx and ry must be ${BUNKER_RADIUS.min} to ${BUNKER_RADIUS.max}`];
    case 'marker':
      return Number.isInteger(shape.number) && inRange(shape.number, MARKER_NUMBERS) ? [] : [`number must be a whole number from ${MARKER_NUMBERS.min} to ${MARKER_NUMBERS.max}`];
    case 'label':
      if (typeof shape.text !== 'string') return ['text must be text'];
      if (!LABEL_TEXT.test(shape.text.trim())) return ['text may hold only letters, numbers, spaces and . , \' ’ / ( ) & + % -'];
      return countProblem(labelLength(shape.text), LABEL_CHARS, 'characters').map((problem) => `text has ${problem}`);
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

function isShapeKind(value: unknown): value is SundayShapeKind {
  return typeof value === 'string' && Object.hasOwn(SHAPE_FIELDS, value);
}

function structureProblems(value: unknown): string[] {
  if (!isRecord(value) || !isShapeKind(value.kind)) {
    const kind = isRecord(value) && typeof value.kind === 'string' ? value.kind : 'a value without a kind';
    return [`${kind} is not a drawing shape`];
  }
  const fields = SHAPE_FIELDS[value.kind];
  if (!hasExactKeys(value, fields)) return [`fields must be ${fields.join(', ')}`];
  if (!pointsOf(value).every(isPoint)) return ['every point needs a number x and y'];
  return kindProblems(value.kind, value);
}

function isShape(value: unknown): value is SundayShape {
  return structureProblems(value).length === 0;
}

function canvasProblems(shape: SundayShape): string[] {
  const bounds = shapeBounds(shape);
  const fits = bounds.left >= 0 && bounds.top >= 0 && bounds.right <= DRAWING_WIDTH && bounds.bottom <= DRAWING_HEIGHT;
  return fits ? [] : [`it runs off the ${DRAWING_WIDTH} by ${DRAWING_HEIGHT} canvas; move it inward`];
}

function shapeProblems(value: unknown, label: string): string[] {
  const named = isRecord(value) && isShapeKind(value.kind) ? `${label} (${value.kind})` : label;
  const problems = isShape(value) ? canvasProblems(value) : structureProblems(value);
  return problems.map((problem) => `${named}: ${problem}`);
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
