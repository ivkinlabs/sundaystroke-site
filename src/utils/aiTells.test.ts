import { describe, expect, it } from 'vitest';
import { aiTellsIn, siteTellsIn } from './aiTells';

describe('aiTellsIn', () => {
  it.each([
    ['The line glows — and it looks great.', 'an em or en dash'],
    ['It is not just a line, it is a story.', 'a contrast reveal'],
    ['Tracer offers a robust way to trace.', 'an AI vocabulary word'],
    ['Pick the key setting first.', 'an AI vocabulary word'],
    ['The trace serves as a reminder of the shot.', 'an inflated significance phrase'],
    ['Lock focus, ensuring a sharp ball.', 'an -ing tack-on'],
    ['A stunning flight over the lake.', 'a sales word'],
    ['The app boasts eleven looks.', 'a puffed-up verb'],
    ["Whether you're on the range or the course, film from behind.", 'a stock saying'],
    ['I hope this helps with your next round.', 'chatbot residue'],
    ['This guide walks through the steps.', 'the page describing itself'],
    ['Just tap Next.', 'a filler word'],
    ['Tap “Next”.', 'a curly quote'],
    ['The result? A line that hangs.', 'a stock saying'],
  ])('flags %s', (text, tell) => {
    expect(aiTellsIn(text).some((found) => found.startsWith(tell))).toBe(true);
  });

  it('lets plain instructions and key points through', () => {
    expect(aiTellsIn('Scroll the timeline and drop key points on the disc. Tap Set, then Next.')).toEqual([]);
  });
});

describe('siteTellsIn', () => {
  it.each([
    ['Just tap Next.', 'a filler word'],
    ['A seamless flight.', 'a sales word'],
    ['It is not just a line, it is a story.', 'a contrast reveal'],
    ['The app boasts eleven looks.', 'a puffed-up verb'],
    ['Whether you’re on the range or the course, film from behind.', 'a stock saying'],
  ])('flags %s', (text, tell) => {
    expect(siteTellsIn(text).some((found) => found.startsWith(tell))).toBe(true);
  });

  it('lets product names and feature words through', () => {
    expect(siteTellsIn('Premium can unlock more looks. Join clips into one highlight video. Golf Tracer – Track Your Swing.')).toEqual([]);
  });
});
