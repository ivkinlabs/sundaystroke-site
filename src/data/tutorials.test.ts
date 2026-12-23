import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CATEGORY_LABELS, MOVED_GUIDES, TUTORIALS, relatedTutorials, tutorialBySlug } from './tutorials';
import { retiredNamesIn } from '../lib/tracerUi';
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
    tutorial.summary,
    ...tutorial.answer,
    ...tutorial.sections.flatMap((section) => [section.heading, ...section.blocks.map(blockText)]),
    ...tutorial.faqs.flatMap((faq) => [faq.question, faq.answer]),
  ].join(' ');
}

function screenshots(tutorial: Tutorial): readonly MarkedScreenshot[] {
  return tutorial.sections.flatMap((section) => section.blocks.flatMap((block) => (block.kind === 'screenshot' ? [block.shot] : [])));
}

function mediaPaths(tutorial: Tutorial): readonly string[] {
  const clips = [tutorial.clips.before, tutorial.clips.after];
  return [...clips.flatMap((clip) => [clip.src, clip.poster]), tutorial.card.src, ...screenshots(tutorial).map((shot) => shot.image.src)];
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

  it('send every moved guide to a guide that exists', () => {
    for (const moved of MOVED_GUIDES) expect(() => tutorialBySlug(moved.target), moved.slug).not.toThrow();
  });

  it('fold the trees guide into the fix guide, which hides the line behind a tree', () => {
    expect(MOVED_GUIDES.find((moved) => moved.slug === 'trace-behind-trees')?.target).toBe('fix-a-trace-by-hand');
    const fix: string = tutorialText(tutorialBySlug('fix-a-trace-by-hand'));
    expect(fix).toMatch(/hide the line behind a tree/i);
    expect(fix).toMatch(/opacity to 0/);
  });

  it('fold the putt and solo filming guides into the disc guide, which covers both', () => {
    const disc: string = tutorialText(tutorialBySlug('film-a-disc-flight'));
    for (const slug of ['trace-a-putt', 'add-tracer-to-disc-golf-video']) {
      expect(MOVED_GUIDES.find((moved) => moved.slug === slug)?.target, slug).toBe('film-a-disc-flight');
    }
    expect(disc).toMatch(/A golf putt on the green/);
    expect(disc).toMatch(/Filming yourself/);
  });

  it('teach the disc guide as a tap on the disc and points that define the curve, without picking an apex or hiding segments', () => {
    const disc: string = tutorialText(tutorialBySlug('film-a-disc-flight'));
    expect(disc).toMatch(/Shot type to Disc golf/);
    expect(disc).toMatch(/tap the disc/i);
    expect(disc).toMatch(/\bpoints?\b/i);
    expect(disc).not.toMatch(/Any sport|key points?|Track Disc/i);
    expect(disc).not.toMatch(/\bapex\b|top of the arc|highest point/i);
    expect(disc).not.toMatch(/\bSegments\b/);
  });

  it('fail loudly on an unknown slug', () => {
    expect(() => tutorialBySlug('no-such-guide')).toThrow('Unknown tutorial: no-such-guide');
  });

  it('give each category one guide with its own card picture', () => {
    expect(TUTORIALS.map((tutorial) => tutorial.category).sort()).toEqual(Object.keys(CATEGORY_LABELS).sort());
    const cards: readonly string[] = TUTORIALS.map((tutorial) => tutorial.card.src);
    expect(new Set(cards).size).toBe(cards.length);
  });

  it('open with a before and an after clip', () => {
    for (const tutorial of TUTORIALS) {
      expect([tutorial.clips.before.label, tutorial.clips.after.label].map((label) => label.split(':')[0]), tutorial.slug).toEqual(['Before', 'After']);
    }
  });

  it('carry 4 to 6 marked screenshots each', () => {
    for (const tutorial of TUTORIALS) {
      const shots: readonly MarkedScreenshot[] = screenshots(tutorial);
      expect(shots.length, tutorial.slug).toBeGreaterThanOrEqual(4);
      expect(shots.length, tutorial.slug).toBeLessThanOrEqual(6);
      for (const shot of shots) {
        expect(shot.marks.length, shot.image.src).toBeGreaterThan(0);
        expect(shot.marks.every((mark) => [mark.x, mark.y].every((at) => at >= 0 && at <= 100)), shot.image.src).toBe(true);
      }
    }
  });

  it('work one example with real numbers', () => {
    for (const tutorial of TUTORIALS) {
      const example = tutorial.sections[0];
      expect(example?.heading, tutorial.slug).toMatch(/example/i);
      expect(example?.blocks.some((block) => block.kind === 'figures'), tutorial.slug).toBe(true);
    }
  });

  it('use media that exists', () => {
    for (const tutorial of TUTORIALS) {
      for (const path of mediaPaths(tutorial)) expect(existsSync(publicFile(path)), path).toBe(true);
    }
  });

  it('are long enough to be useful', () => {
    for (const tutorial of TUTORIALS) {
      const words: number = wordCount(tutorialText(tutorial));
      expect(words, tutorial.slug).toBeGreaterThanOrEqual(800);
      expect(words, tutorial.slug).toBeLessThanOrEqual(1250);
    }
  });

  it('never say Tracer works out a distance or break the copy rules', () => {
    for (const tutorial of TUTORIALS) {
      const text: string = tutorialText(tutorial);
      expect(text, tutorial.slug).not.toMatch(/baseball/i);
      expect(text, tutorial.slug).not.toMatch(/\b(?:measures?|calculates?|tracks?)\b[^.]{0,40}\bdistance/i);
      expect(text, tutorial.slug).not.toMatch(/ace\s*trace/i);
    }
  });

  it('keep none of the listed AI tells', () => {
    for (const tutorial of TUTORIALS) expect(aiTellsIn(tutorialText(tutorial)), tutorial.slug).toEqual([]);
  });

  it('use the app\'s mode names', () => {
    for (const tutorial of TUTORIALS) expect(tutorialText(tutorial), tutorial.slug).not.toMatch(/free curve|trace golf/i);
  });

  it('never use wording the app has dropped', () => {
    for (const tutorial of TUTORIALS) {
      const text: string = tutorialText(tutorial);
      expect(retiredNamesIn(text), tutorial.slug).toEqual([]);
      expect(text, tutorial.slug).not.toMatch(/\bPreview\b|Impact frame screen|color segments/i);
    }
  });

  it('keep Segments out of the golf guide', () => {
    expect(tutorialText(tutorialBySlug('film-a-golf-ball-flight'))).not.toMatch(/segment/i);
  });

  it('keep the apex and the diamond out of the disc guide', () => {
    expect(tutorialText(tutorialBySlug('film-a-disc-flight'))).not.toMatch(/apex|diamond/i);
  });

  it('show no Photos app screenshot as the finished save', () => {
    expect(JSON.stringify(TUTORIALS)).not.toContain('golf-step-saved');
  });

  it('let Tracer find the strike in the worked golf guide', () => {
    const text: string = tutorialText(tutorialBySlug('film-a-golf-ball-flight'));
    expect(text).toContain('Tracer finds the strike');
    expect(text).toContain('Change start frame');
  });

  it('show Tracer\'s own save screen in the worked golf guide, never the Photos app', () => {
    const save = tutorialBySlug('film-a-golf-ball-flight').sections.find((section) => section.heading === 'Step 6: save it');
    const shots: readonly MarkedScreenshot[] = save ? save.blocks.flatMap((block) => (block.kind === 'screenshot' ? [block.shot] : [])) : [];
    expect(shots.map((shot) => shot.image.src)).toEqual(['/media/learn/golf-step-export.jpg']);
    expect(shots[0]?.marks.map((mark) => mark.label.split(':')[0])).toEqual(['Save', 'Share']);
    for (const tutorial of TUTORIALS) {
      for (const shot of screenshots(tutorial)) expect(`${shot.image.alt} ${shot.caption}`, shot.image.src).not.toMatch(/\b(in|from) Photos\b|Photos share/);
    }
  });
});
