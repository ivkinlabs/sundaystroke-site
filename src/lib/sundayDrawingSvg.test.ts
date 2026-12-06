import { describe, expect, it } from 'vitest';
import { drawingElements } from './sundayDrawingSvg.ts';
import type { SundayDrawing } from '../types/sundayDrawing.ts';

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


describe('drawingElements', () => {
  it('draws the ground first and the shapes over it in layers, whatever order they were listed in', () => {
    const elements = drawingElements({ ...DROP_ZONE, shapes: [...DROP_ZONE.shapes].reverse() });
    const order = elements.map((element) => element.layer);
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(elements[0]?.tag).toBe('rect');
  });

  it('draws only vector elements, never an image', () => {
    const tags = new Set(drawingElements(DROP_ZONE).map((element) => element.tag));
    expect([...tags].every((tag) => ['rect', 'polygon', 'circle', 'ellipse', 'path', 'line', 'text'].includes(tag))).toBe(true);
  });

  it('puts an arrowhead at the end of a flight', () => {
    const flight = drawingElements({ ...DROP_ZONE, shapes: [{ kind: 'path', points: [{ x: 10, y: 10 }, { x: 100, y: 10 }], style: 'flight' }] });
    const head = flight.find((element) => element.tag === 'polygon');
    expect(head?.attributes.points).toBe('100,10 90,5 90,15');
  });

  it('writes a marker number and a label as text', () => {
    const texts = drawingElements(DROP_ZONE).filter((element) => element.tag === 'text').map((element) => element.text);
    expect(texts).toEqual(['1', 'Drop here']);
  });
});
