import type { SundayBounds, SundayDrawing, SundayLineStyle, SundayPathStyle, SundayPoint, SundayShape, SundayShapeKind, SvgElement, SvgTag } from '../types/sundayDrawing.ts';

export const DRAWING_WIDTH: number = 400;
export const DRAWING_HEIGHT: number = 250;
export const LABEL_SIZE: number = 13;
export const LABEL_CHAR_WIDTH: number = 13;
const LABEL_OUTLINE: number = 2;

const ARROW_LENGTH: number = 10;
const ARROW_HALF_WIDTH: number = 5;
const TICK_HALF: number = 5;
const TREE_RADIUS: number = 11;
const MARKER_RADIUS: number = 11;
const BALL_RADIUS: number = 4;
const FLAG_HEIGHT: number = 26;
const FLAG_WIDTH: number = 14;
const GOLFER_HEIGHT: number = 26;
const TEE_GAP: number = 6;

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
  ground: 'var(--drawing-ground)',
  fairway: 'var(--drawing-fairway)',
  green: '#2f7d57',
  greenEdge: '#3f9a6d',
  sand: '#d9c58f',
  water: '#1f5f8b',
  waterEdge: '#3b82b8',
  tree: '#123d2c',
  treeEdge: '#0a2219',
  ink: 'var(--drawing-ink)',
  quiet: 'var(--drawing-quiet)',
  flight: 'var(--drawing-flight)',
  onFlight: 'var(--drawing-on-flight)',
  flag: 'var(--drawing-flag)',
  hole: 'var(--drawing-hole)',
  ball: '#ffffff',
} as const;

const STAKE_COLORS: Readonly<Record<Exclude<SundayLineStyle, 'measure'>, string>> = {
  'red-stakes': '#e5484d',
  'yellow-stakes': '#f5c542',
  'white-stakes': '#f2f4f7',
};

function around(points: readonly SundayPoint[], pad: number): SundayBounds {
  const xs = points.map((point) => point.x);
  const ys = points.map((point) => point.y);
  return { left: Math.min(...xs) - pad, top: Math.min(...ys) - pad, right: Math.max(...xs) + pad, bottom: Math.max(...ys) + pad };
}

export function shapeBounds(shape: SundayShape): SundayBounds {
  switch (shape.kind) {
    case 'fairway':
    case 'water':
      return around(shape.points, 1);
    case 'path':
      return around(curvePoints(shape.points), ARROW_HALF_WIDTH + 1);
    case 'line':
      return around([shape.from, shape.to], shape.style === 'measure' ? TICK_HALF : 2);
    case 'green':
      return around([shape.at], shape.radius + 1);
    case 'bunker':
      return { left: shape.at.x - shape.rx, top: shape.at.y - shape.ry, right: shape.at.x + shape.rx, bottom: shape.at.y + shape.ry };
    case 'tree':
      return around([shape.at], TREE_RADIUS + 1);
    case 'marker':
      return around([shape.at], MARKER_RADIUS);
    case 'ball':
      return around([shape.at], BALL_RADIUS + 1);
    case 'tee':
      return { left: shape.at.x - TEE_GAP - 3, top: shape.at.y - 3, right: shape.at.x + TEE_GAP + 3, bottom: shape.at.y + 3 };
    case 'flag':
      return { left: shape.at.x - 3, top: shape.at.y - FLAG_HEIGHT, right: shape.at.x + FLAG_WIDTH, bottom: shape.at.y + 3 };
    case 'golfer':
      return { left: shape.at.x - 6, top: shape.at.y - GOLFER_HEIGHT, right: shape.at.x + 6, bottom: shape.at.y + 2 };
    case 'label':
      return {
        left: shape.at.x - LABEL_OUTLINE,
        top: shape.at.y - LABEL_SIZE - LABEL_OUTLINE,
        right: shape.at.x + labelLength(shape.text) * LABEL_CHAR_WIDTH + LABEL_OUTLINE,
        bottom: shape.at.y + 4 + LABEL_OUTLINE,
      };
    default: {
      const exhaustive: never = shape;
      throw new Error(`Unhandled shape ${JSON.stringify(exhaustive)}`);
    }
  }
}

function round(value: number): number {
  return Math.round(value * 10) / 10;
}

function pointText(points: readonly SundayPoint[]): string {
  return points.map((point) => `${round(point.x)},${round(point.y)}`).join(' ');
}

interface CurveSegment {
  c1: SundayPoint;
  c2: SundayPoint;
  end: SundayPoint;
}

function curveSegments(points: readonly SundayPoint[]): readonly CurveSegment[] {
  return points.slice(1).map((end, at) => {
    const start = points[at] ?? end;
    const before = points[at - 1] ?? start;
    const after = points[at + 2] ?? end;
    return {
      c1: { x: start.x + (end.x - before.x) / 6, y: start.y + (end.y - before.y) / 6 },
      c2: { x: end.x - (after.x - start.x) / 6, y: end.y - (after.y - start.y) / 6 },
      end,
    };
  });
}

function curvePoints(points: readonly SundayPoint[]): readonly SundayPoint[] {
  return [...points, ...curveSegments(points).flatMap(({ c1, c2 }) => [c1, c2])];
}

export function labelLength(text: string): number {
  return [...text.trim()].length;
}

function smoothPath(points: readonly SundayPoint[]): string {
  const [first] = points;
  if (first === undefined) return '';
  const segments = curveSegments(points).map(({ c1, c2, end }) => `C ${round(c1.x)} ${round(c1.y)} ${round(c2.x)} ${round(c2.y)} ${round(end.x)} ${round(end.y)}`);
  return [`M ${round(first.x)} ${round(first.y)}`, ...segments].join(' ');
}

function arrowhead(points: readonly SundayPoint[]): readonly SundayPoint[] {
  const end = points[points.length - 1];
  const before = points[points.length - 2];
  if (end === undefined || before === undefined) return [];
  const length = Math.hypot(end.x - before.x, end.y - before.y);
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
  const length = Math.hypot(to.x - from.x, to.y - from.y);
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
      return [element('circle', layer, { cx: shape.at.x, cy: shape.at.y, r: TREE_RADIUS, fill: DRAWING_COLORS.tree, stroke: DRAWING_COLORS.treeEdge, 'stroke-width': 2 })];
    case 'tee':
      return [-TEE_GAP, TEE_GAP].map((offset) => element('circle', layer, { cx: shape.at.x + offset, cy: shape.at.y, r: 3, fill: DRAWING_COLORS.ink }));
    case 'flag':
      return [
        element('circle', layer, { cx: shape.at.x, cy: shape.at.y, r: 2.5, fill: DRAWING_COLORS.hole }),
        element('line', layer, { x1: shape.at.x, y1: shape.at.y, x2: shape.at.x, y2: shape.at.y - FLAG_HEIGHT, stroke: DRAWING_COLORS.ink, 'stroke-width': 2 }),
        element('polygon', layer, { points: pointText([{ x: shape.at.x, y: shape.at.y - FLAG_HEIGHT }, { x: shape.at.x + FLAG_WIDTH, y: shape.at.y - FLAG_HEIGHT + 5 }, { x: shape.at.x, y: shape.at.y - FLAG_HEIGHT + 10 }]), fill: DRAWING_COLORS.flag }),
      ];
    case 'ball':
      return [element('circle', layer, { cx: shape.at.x, cy: shape.at.y, r: BALL_RADIUS, fill: DRAWING_COLORS.ball, stroke: DRAWING_COLORS.hole, 'stroke-width': 1 })];
    case 'golfer':
      return [
        element('circle', layer, { cx: shape.at.x, cy: shape.at.y - GOLFER_HEIGHT + 5, r: 5, fill: DRAWING_COLORS.ink }),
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
        element('circle', layer, { cx: shape.at.x, cy: shape.at.y, r: MARKER_RADIUS, fill: DRAWING_COLORS.flight }),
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
