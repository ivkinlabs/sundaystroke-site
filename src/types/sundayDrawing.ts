export interface SundayPoint {
  x: number;
  y: number;
}

export type SundayPathStyle = 'flight' | 'roll' | 'aim';

export type SundayLineStyle = 'red-stakes' | 'yellow-stakes' | 'white-stakes' | 'measure';

export interface SundayAreaShape {
  kind: 'fairway' | 'water';
  points: readonly SundayPoint[];
}

export interface SundayGreenShape {
  kind: 'green';
  at: SundayPoint;
  radius: number;
}

export interface SundayBunkerShape {
  kind: 'bunker';
  at: SundayPoint;
  rx: number;
  ry: number;
}

export interface SundayMarkShape {
  kind: 'tree' | 'tee' | 'flag' | 'ball' | 'golfer';
  at: SundayPoint;
}

export interface SundayPathShape {
  kind: 'path';
  points: readonly SundayPoint[];
  style: SundayPathStyle;
}

export interface SundayLineShape {
  kind: 'line';
  from: SundayPoint;
  to: SundayPoint;
  style: SundayLineStyle;
}

export interface SundayMarkerShape {
  kind: 'marker';
  at: SundayPoint;
  number: number;
}

export interface SundayLabelShape {
  kind: 'label';
  at: SundayPoint;
  text: string;
}

export type SundayShape =
  | SundayAreaShape
  | SundayGreenShape
  | SundayBunkerShape
  | SundayMarkShape
  | SundayPathShape
  | SundayLineShape
  | SundayMarkerShape
  | SundayLabelShape;

export type SundayShapeKind = SundayShape['kind'];

export interface SundayDrawing {
  title: string;
  alt: string;
  caption: string;
  shapes: readonly SundayShape[];
}

export type SvgTag = 'rect' | 'polygon' | 'circle' | 'ellipse' | 'path' | 'line' | 'text';

export interface SvgElement {
  tag: SvgTag;
  layer: number;
  attributes: Readonly<Record<string, string | number>>;
  text: string | null;
}

export interface SundayBounds {
  left: number;
  top: number;
  right: number;
  bottom: number;
}
