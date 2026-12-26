import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  DRILL_STEPS,
  DRILL_WORDS,
  ISSUE_WORDS,
  LEAD_PARAGRAPHS,
  LEAD_WORDS,
  MAX_EVENTS,
  QUICK_HIT_WORDS,
  RULE_SOURCES,
  RULE_WORDS,
  STEP_WORDS,
  TAKE_WORDS,
} from './sources.ts';
import type { WordRange } from './sources.ts';
import { DRAWING_HEIGHT, DRAWING_WIDTH } from '../src/lib/sundayDrawingSvg.ts';
import { QUICK_HITS } from '../src/lib/sundayIssue.ts';

const PROMPT: string = readFileSync(new URL('../automation/sunday-post.md', import.meta.url), 'utf8');

function spelled(count: number): string {
  return count.toLocaleString('en-GB');
}

function rangeText(range: WordRange): string {
  return `${spelled(range.min)} to ${spelled(range.max)}`;
}

describe('the Sunday writer prompt', () => {
  it('fixes what the checker rejects and checks again before it gives up', () => {
    expect(PROMPT).toContain('A failed check is not the end of the run');
    expect(PROMPT).toContain('up to 3 checks in all');
    expect(PROMPT).not.toContain("Don't touch the issue file after it.");
  });

  it('writes the long issue, not story sections', () => {
    expect(PROMPT).toContain('`format` = "long"');
    expect(PROMPT).toContain('SundayLongIssue');
    expect(PROMPT).not.toMatch(/then `sections`/);
  });

  it('asks for every part in the order the page shows them', () => {
    const order = ['the **lead**', 'the **rule of the week**', 'one **drill**', '**quick hits**', '**events**'];
    const positions = order.map((part) => PROMPT.indexOf(part));
    expect(positions.every((at) => at >= 0)).toBe(true);
    expect([...positions].sort((a, b) => a - b)).toEqual(positions);
  });

  it('states the word ranges validate holds', () => {
    expect(PROMPT).toContain(`${rangeText(LEAD_WORDS)} words in ${rangeText(LEAD_PARAGRAPHS)} paragraphs`);
    expect(PROMPT).toContain(`\`take\`, ${rangeText(TAKE_WORDS)} words`);
    expect(PROMPT).toContain(`\`paragraphs\`, ${rangeText(RULE_WORDS)} words: the situation`);
    expect(PROMPT).toContain(`\`paragraphs\`, ${rangeText(DRILL_WORDS)} words on what it fixes`);
    expect(PROMPT).toContain(`\`steps\`, ${rangeText(DRILL_STEPS)} steps of ${rangeText(STEP_WORDS)} words`);
    expect(PROMPT).toContain(`one or two sentences of ${rangeText(QUICK_HIT_WORDS)} words`);
    expect(PROMPT).toContain(`the whole issue to ${rangeText(ISSUE_WORDS)} words`);
    expect(PROMPT).toContain(`counting only your ${QUICK_HITS.min} shortest quick hits`);
    expect(PROMPT).toContain(`Draft ${QUICK_HITS.max}`);
    expect(PROMPT).toContain(`up to ${MAX_EVENTS} **events**`);
  });

  it('credits the rule to the official rule books validate accepts', () => {
    for (const rules of RULE_SOURCES) {
      expect(PROMPT).toContain(`"${rules.label}"`);
      expect(PROMPT).toContain(`www.${rules.host}`);
    }
  });

  it('draws on the canvas the page renders', () => {
    expect(PROMPT).toContain(`a ${DRAWING_WIDTH} by ${DRAWING_HEIGHT} canvas`);
  });

  it('runs the three editing skills in order', () => {
    const skills = ['`copywriting`', '`copy-editing`', '`humanizer`'].map((skill) => PROMPT.indexOf(skill));
    expect(skills.every((at) => at >= 0)).toBe(true);
    expect([...skills].sort((a, b) => a - b)).toEqual(skills);
  });
});
