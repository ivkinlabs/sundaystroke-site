import { describe, expect, it } from 'vitest';
import { drawingProblems } from './sundayDrawingRules.ts';
import { DRAWING_HEIGHT, DRAWING_WIDTH } from './sundayDrawingSvg.ts';
import type { SundayDrawing, SundayShape } from '../types/sundayDrawing.ts';

const DROP_ZONE: SundayDrawing = {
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

const withShape = (shape: SundayShape): SundayDrawing => ({ ...DROP_ZONE, shapes: [...DROP_ZONE.shapes, shape] });

describe('drawingProblems', () => {
  it('accepts a drawing made of known shapes on the canvas', () => {
    expect(drawingProblems(DROP_ZONE, 'rule diagram')).toEqual([]);
  });

  it('names a point outside the canvas', () => {
    const problems = drawingProblems(withShape({ kind: 'ball', at: { x: DRAWING_WIDTH + 1, y: 10 } }), 'rule diagram');
    expect(problems).toEqual([`rule diagram shape 9 (ball): it runs off the ${DRAWING_WIDTH} by ${DRAWING_HEIGHT} canvas; move it inward`]);
  });

  it('rejects an unknown shape such as a photo', () => {
    const photo: unknown = { ...DROP_ZONE, shapes: [...DROP_ZONE.shapes, { kind: 'photo', src: 'https://example.com/a.jpg' }] };
    expect(drawingProblems(photo, 'drill drawing')).toEqual(['drill drawing shape 9: photo is not a drawing shape']);
  });

  it('rejects extra fields on a shape', () => {
    const extra: unknown = { ...DROP_ZONE, shapes: [...DROP_ZONE.shapes, { kind: 'ball', at: { x: 10, y: 10 }, href: 'https://example.com' }] };
    expect(drawingProblems(extra, 'drill drawing')).toEqual(['drill drawing shape 9 (ball): fields must be kind, at']);
  });

  it('needs alt text, a caption and at least three shapes', () => {
    const bare: unknown = { ...DROP_ZONE, alt: '', shapes: DROP_ZONE.shapes.slice(0, 2) };
    expect(drawingProblems(bare, 'rule diagram')).toEqual(['rule diagram needs its alt text', 'rule diagram has 2 shapes; 3 to 60 allowed']);
  });

  it('rejects a path with one point and a long label', () => {
    expect(drawingProblems(withShape({ kind: 'path', points: [{ x: 1, y: 1 }], style: 'roll' }), 'd')).toEqual(['d shape 9 (path): 1 points; 2 to 12 allowed']);
    expect(drawingProblems(withShape({ kind: 'label', at: { x: 1, y: 20 }, text: 'x'.repeat(33) }), 'd')).toEqual(['d shape 9 (label): text has 33 characters; 1 to 32 allowed']);
  });

  it('rejects a label that would run off the right edge or the top', () => {
    expect(drawingProblems(withShape({ kind: 'label', at: { x: 300, y: 30 }, text: 'One putter-length' }), 'd')).toEqual(['d shape 9 (label): it runs off the 400 by 250 canvas; move it inward']);
    expect(drawingProblems(withShape({ kind: 'label', at: { x: 10, y: 5 }, text: 'Top' }), 'd')).toEqual(['d shape 9 (label): it runs off the 400 by 250 canvas; move it inward']);
  });

  it('rejects a flag or a green whose drawing runs past the edge though its point is on the canvas', () => {
    expect(drawingProblems(withShape({ kind: 'flag', at: { x: 390, y: 5 } }), 'd')).toEqual(['d shape 9 (flag): it runs off the 400 by 250 canvas; move it inward']);
    expect(drawingProblems(withShape({ kind: 'green', at: { x: 50, y: 125 }, radius: 60 }), 'd')).toEqual(['d shape 9 (green): it runs off the 400 by 250 canvas; move it inward']);
  });

  it('rejects a marker number outside 1 to 9 and an unknown line style', () => {
    expect(drawingProblems(withShape({ kind: 'marker', at: { x: 1, y: 1 }, number: 10 }), 'd')).toEqual(['d shape 9 (marker): number must be a whole number from 1 to 9']);
    const blue: unknown = { ...DROP_ZONE, shapes: [...DROP_ZONE.shapes, { kind: 'line', from: { x: 1, y: 1 }, to: { x: 2, y: 2 }, style: 'blue-stakes' }] };
    expect(drawingProblems(blue, 'd')).toEqual(['d shape 9 (line): style must be one of red-stakes, yellow-stakes, white-stakes, measure']);
  });
});

