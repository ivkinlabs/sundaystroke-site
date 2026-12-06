import { describe, expect, it } from 'vitest';
import { drawingElements } from './sundayDrawingSvg.ts';
import { DROP_ZONE } from './fixtures/drawings.ts';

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
