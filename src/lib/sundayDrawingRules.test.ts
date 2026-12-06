import { describe, expect, it } from 'vitest';
import { drawingProblems, isDrawing } from './sundayDrawingRules.ts';
import { DRAWING_HEIGHT, DRAWING_WIDTH } from './sundayDrawingSvg.ts';
import type { SundayDrawing, SundayShape } from '../types/sundayDrawing.ts';
import { DROP_ZONE, GATE_DRILL } from './fixtures/drawings.ts';

const withShape = (shape: SundayShape): SundayDrawing => ({ ...DROP_ZONE, shapes: [...DROP_ZONE.shapes, shape] });

describe('drawingProblems', () => {
  it('accepts a drawing made of known shapes on the canvas', () => {
    expect(drawingProblems(DROP_ZONE, 'rule diagram')).toEqual([]);
    expect(drawingProblems(GATE_DRILL, 'drill drawing')).toEqual([]);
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

  it('rejects a curved path whose bend swings off the canvas though its points are inside', () => {
    const swing: SundayShape = { kind: 'path', points: [{ x: 10, y: 8 }, { x: 390, y: 8 }, { x: 10, y: 240 }], style: 'aim' };
    expect(drawingProblems(withShape(swing), 'd')).toEqual(['d shape 9 (path): it runs off the 400 by 250 canvas; move it inward']);
  });

  it('measures a label of wide letters wide enough to catch the right edge', () => {
    expect(drawingProblems(withShape({ kind: 'label', at: { x: 50, y: 30 }, text: 'W'.repeat(27) }), 'd')).toEqual(['d shape 9 (label): it runs off the 400 by 250 canvas; move it inward']);
  });

  it('rejects label text outside letters, numbers and plain punctuation', () => {
    expect(drawingProblems(withShape({ kind: 'label', at: { x: 10, y: 30 }, text: '\u200b' }), 'd')).toEqual(["d shape 9 (label): text may hold only letters, numbers, spaces and . , ' ’ / ( ) & + % -"]);
    expect(drawingProblems(withShape({ kind: 'label', at: { x: 10, y: 30 }, text: 'Two club-lengths' }), 'd')).toEqual([]);
  });

  it('rejects a zero-length line and a path that repeats a point', () => {
    expect(drawingProblems(withShape({ kind: 'line', from: { x: 50, y: 50 }, to: { x: 50, y: 50 }, style: 'measure' }), 'd')).toEqual(['d shape 9 (line): from and to are the same point']);
    expect(drawingProblems(withShape({ kind: 'path', points: [{ x: 50, y: 50 }, { x: 50, y: 50 }], style: 'roll' }), 'd')).toEqual(['d shape 9 (path): two points in a row are the same; remove one']);
  });

  it('narrows a checked value to a drawing', () => {
    const parsed: unknown = JSON.parse(JSON.stringify(DROP_ZONE));
    expect(isDrawing(parsed)).toBe(true);
    expect(isDrawing({ ...DROP_ZONE, caption: '' })).toBe(false);
  });
});
