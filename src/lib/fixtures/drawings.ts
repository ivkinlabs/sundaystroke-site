import type { SundayDrawing } from '../../types/sundayDrawing.ts';

export const DROP_ZONE: SundayDrawing = {
  title: 'Taking relief from a red penalty area',
  alt: 'A ball crosses the red line of a pond. The golfer drops within two club-lengths of where it last crossed, no nearer the hole.',
  caption: 'Mark where the ball last crossed the red line, then drop within two club-lengths of it.',
  shapes: [
    { kind: 'fairway', points: [{ x: 20, y: 200 }, { x: 380, y: 60 }, { x: 380, y: 120 }, { x: 20, y: 240 }] },
    { kind: 'water', points: [{ x: 180, y: 90 }, { x: 260, y: 80 }, { x: 270, y: 150 }, { x: 190, y: 160 }] },
    { kind: 'line', from: { x: 175, y: 85 }, to: { x: 195, y: 165 }, style: 'red-stakes' },
    { kind: 'green', at: { x: 340, y: 90 }, radius: 28 },
    { kind: 'flag', at: { x: 345, y: 92 } },
    { kind: 'path', points: [{ x: 40, y: 215 }, { x: 120, y: 120 }, { x: 220, y: 120 }], style: 'flight' },
    { kind: 'marker', at: { x: 182, y: 125 }, number: 1 },
    { kind: 'label', at: { x: 120, y: 175 }, text: 'Drop here' },
  ],
};

export const GATE_DRILL: SundayDrawing = {
  title: 'The two-tee gate putting drill',
  alt: 'Two tees stand a putter-head apart, one putter-length in front of the ball. The putt rolls through the gate toward the hole.',
  caption: 'Roll ten putts through the gate. Move the gate back a step after eight go through clean.',
  shapes: [
    { kind: 'green', at: { x: 200, y: 125 }, radius: 100 },
    { kind: 'ball', at: { x: 130, y: 190 } },
    { kind: 'tee', at: { x: 175, y: 140 } },
    { kind: 'path', points: [{ x: 130, y: 184 }, { x: 175, y: 140 }, { x: 228, y: 80 }], style: 'roll' },
    { kind: 'flag', at: { x: 232, y: 74 } },
    { kind: 'line', from: { x: 112, y: 176 }, to: { x: 157, y: 128 }, style: 'measure' },
    { kind: 'label', at: { x: 200, y: 160 }, text: 'Gate' },
    { kind: 'marker', at: { x: 120, y: 205 }, number: 1 },
  ],
};
