import { describe, expect, it } from 'vitest';
import { arrowHead, closedPath, openPath } from './sundayDrawing.ts';

describe('sundayDrawing', () => {
  it('smooths an area into a closed curve through the midpoints of its sides', () => {
    expect(closedPath([[0, 0], [100, 0], [100, 100]])).toBe('M 50 50 Q 0 0 50 0 Q 100 0 100 50 Q 100 100 50 50 Z');
  });

  it('draws a straight line through two points and curves through the points between', () => {
    expect(openPath([[0, 0], [100, 0]])).toBe('M 0 0 L 100 0');
    expect(openPath([[0, 0], [50, 50], [100, 0]])).toBe('M 0 0 Q 50 50 75 25 L 100 0');
  });

  it('points the arrow head along the last segment', () => {
    expect(arrowHead([[0, 0], [100, 0]])).toBe('M 100 0 L 90 5 L 90 -5 Z');
  });
});
