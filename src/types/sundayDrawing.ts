export interface SundayPoint {
  x: number;
  y: number;
}

export type SundayPathStyle = 'flight' | 'roll' | 'aim';

export type SundayLineStyle = 'red-stakes' | 'yellow-stakes' | 'white-stakes' | 'measure';

export type SundayShape =
  | { kind: 'fairway'; points: readonly SundayPoint[] }
  | { kind: 'water'; points: readonly SundayPoint[] }
  | { kind: 'green'; at: SundayPoint; radius: number }
  | { kind: 'bunker'; at: SundayPoint; rx: number; ry: number }
  | { kind: 'tree'; at: SundayPoint }
  | { kind: 'tee'; at: SundayPoint }
  | { kind: 'flag'; at: SundayPoint }
  | { kind: 'ball'; at: SundayPoint }
  | { kind: 'golfer'; at: SundayPoint }
  | { kind: 'path'; points: readonly SundayPoint[]; style: SundayPathStyle }
  | { kind: 'line'; from: SundayPoint; to: SundayPoint; style: SundayLineStyle }
  | { kind: 'marker'; at: SundayPoint; number: number }
  | { kind: 'label'; at: SundayPoint; text: string };

export type SundayShapeKind = SundayShape['kind'];

export interface SundayDrawing {
  title: string;
  alt: string;
  caption: string;
  shapes: readonly SundayShape[];
}
