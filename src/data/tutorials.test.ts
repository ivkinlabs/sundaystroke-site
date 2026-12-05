import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { MOVED_GUIDES, TUTORIALS, relatedTutorials, tutorialBySlug } from './tutorials';
import { aiTellsIn } from '../utils/aiTells';
import type { MarkedScreenshot, Tutorial, TutorialBlock } from '../types/tutorial';

function blockText(block: TutorialBlock): string {
  switch (block.kind) {
    case 'paragraph':
    case 'subheading':
      return block.text;
    case 'steps':
    case 'tips':
      return block.items.join(' ');
    case 'linked':
      return `${block.before} ${block.link.label} ${block.after}`;
    case 'screenshot':
      return [block.shot.caption, block.shot.image.alt, ...block.shot.marks.map((mark) => mark.label)].join(' ');
    case 'figures':
      return block.rows.map((row) => `${row.label} ${row.value}`).join(' ');
    default: {
      const unhandled: never = block;
      throw new Error(`Unhandled block ${JSON.stringify(unhandled)}`);
    }
  }
}

function tutorialText(tutorial: Tutorial): string {
  return [
    tutorial.title,
    tutorial.description,
    tutorial.summary,
    ...tutorial.answer,
    tutorial.clips.before.label,
    tutorial.clips.after.label,
    tutorial.card.alt,
    ...tutorial.sections.flatMap((section) => [section.heading, ...section.blocks.map(blockText)]),
    ...tutorial.faqs.flatMap((faq) => [faq.question, faq.answer]),
  ].join(' ');
}

function screenshots(tutorial: Tutorial): readonly MarkedScreenshot[] {
  return tutorial.sections.flatMap((section) => section.blocks.flatMap((block) => (block.kind === 'screenshot' ? [block.shot] : [])));
}

function wordCount(text: string): number {
  return text.split(/\s+/).filter((word) => /[A-Za-z0-9]/.test(word)).length;
}

function publicFile(path: string): string {
  return join(process.cwd(), 'public', path);
}

describe('tutorials', () => {
  it('have unique slugs', () => {
    const slugs: readonly string[] = [...TUTORIALS.map((tutorial) => tutorial.slug), ...MOVED_GUIDES.map((moved) => moved.slug)];
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('link only to other existing tutorials', () => {
    for (const tutorial of TUTORIALS) {
      expect(tutorial.relatedSlugs).not.toContain(tutorial.slug);
      expect(relatedTutorials(tutorial).map((related) => related.slug)).toEqual(tutorial.relatedSlugs);
    }
  });

  it('send every merged guide to a guide that exists', () => {
    for (const moved of MOVED_GUIDES) expect(tutorialBySlug(moved.target).slug).toBe(moved.target);
  });

  it('fail loudly on an unknown slug', () => {
    expect(() => tutorialBySlug('no-such-guide')).toThrow('Unknown tutorial: no-such-guide');
  });

  it('open with a before and an after clip', () => {
    for (const tutorial of TUTORIALS) {
      expect(tutorial.clips.before.label, tutorial.slug).toMatch(/^Before: /);
      expect(tutorial.clips.after.label, tutorial.slug).toMatch(/^After: /);
      expect(tutorial.clips.before.src, tutorial.slug).not.toBe(tutorial.clips.after.src);
    }
  });

  it('carry 4 to 6 marked screenshots each', () => {
    for (const tutorial of TUTORIALS) {
      const shots: readonly MarkedScreenshot[] = screenshots(tutorial);
      expect(shots.length, tutorial.slug).toBeGreaterThanOrEqual(4);
      expect(shots.length, tutorial.slug).toBeLessThanOrEqual(6);
      for (const shot of shots) {
        expect(shot.marks.length, shot.image.src).toBeGreaterThan(0);
        for (const mark of shot.marks) {
          expect(mark.x, shot.image.src).toBeGreaterThanOrEqual(0);
          expect(mark.x, shot.image.src).toBeLessThanOrEqual(100);
          expect(mark.y, shot.image.src).toBeGreaterThanOrEqual(0);
          expect(mark.y, shot.image.src).toBeLessThanOrEqual(100);
        }
      }
    }
  });

  it('work one example with real numbers', () => {
    for (const tutorial of TUTORIALS) {
      const example = tutorial.sections[0];
      expect(example?.heading, tutorial.slug).toMatch(/example/i);
      expect(example?.blocks.some((block) => block.kind === 'figures'), tutorial.slug).toBe(true);
      expect(example === undefined ? '' : example.blocks.map(blockText).join(' '), tutorial.slug).toMatch(/\d/);
    }
  });

  it('use media that exists', () => {
    for (const tutorial of TUTORIALS) {
      const paths: readonly string[] = [
        tutorial.clips.before.src,
        tutorial.clips.before.poster,
        tutorial.clips.after.src,
        tutorial.clips.after.poster,
        tutorial.card.src,
        ...screenshots(tutorial).map((shot) => shot.image.src),
      ];
      for (const path of paths) expect(existsSync(publicFile(path)), path).toBe(true);
    }
  });

  it('are long enough to be useful', () => {
    for (const tutorial of TUTORIALS) {
      const words: number = wordCount(tutorialText(tutorial));
      expect(words, tutorial.slug).toBeGreaterThanOrEqual(800);
      expect(words, tutorial.slug).toBeLessThanOrEqual(1250);
    }
  });

  it('keep none of the listed AI tells', () => {
    for (const tutorial of TUTORIALS) expect(aiTellsIn(tutorialText(tutorial)), tutorial.slug).toEqual([]);
  });

  it('never say Tracer works out a distance or break the copy rules', () => {
    for (const tutorial of TUTORIALS) {
      const text: string = tutorialText(tutorial);
      expect(text, tutorial.slug).not.toMatch(/baseball/i);
      expect(text, tutorial.slug).not.toMatch(/shot\s*tracer/i);
      expect(text, tutorial.slug).not.toMatch(/\b(?:measures?|calculates?|tracks?)\b[^.]{0,40}\bdistance/i);
      expect(text, tutorial.slug).not.toMatch(/ace\s*trace/i);
      expect(text, tutorial.slug).not.toMatch(/free curve/i);
    }
  });
});
