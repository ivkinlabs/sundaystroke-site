import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { MOVED_GUIDES, TUTORIAL_GROUPS, TUTORIALS, relatedTutorials, tutorialBySlug, tutorialsIn } from './tutorials';
import type { Clip, MarkedScreenshot, Tutorial, TutorialBlock, WorkedTutorial } from '../types/tutorial';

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
    ...(tutorial.shape === 'classic' ? tutorial.intro : tutorial.answer),
    ...tutorial.sections.flatMap((section) => [section.heading, ...section.blocks.map(blockText)]),
    ...(tutorial.shape === 'classic' ? tutorial.settings.flatMap((setting) => [setting.name, setting.value, setting.when]) : []),
    ...(tutorial.shape === 'classic' ? tutorial.troubleshooting.flatMap((item) => [item.problem, item.cause, item.fix]) : []),
    ...tutorial.faqs.flatMap((faq) => [faq.question, faq.answer]),
  ].join(' ');
}

function screenshots(tutorial: Tutorial): readonly MarkedScreenshot[] {
  return tutorial.sections.flatMap((section) => section.blocks.flatMap((block) => (block.kind === 'screenshot' ? [block.shot] : [])));
}

function workedGuides(): readonly WorkedTutorial[] {
  return TUTORIALS.flatMap((tutorial) => (tutorial.shape === 'worked' ? [tutorial] : []));
}

function mediaPaths(tutorial: Tutorial): readonly string[] {
  const clips: readonly Clip[] = tutorial.shape === 'worked' ? [tutorial.clips.before, tutorial.clips.after] : tutorial.clips;
  const hero: readonly string[] = tutorial.shape === 'classic' && tutorial.hero !== null ? [tutorial.hero.src] : [];
  return [...clips.flatMap((clip) => [clip.src, clip.poster]), ...hero, ...screenshots(tutorial).map((shot) => shot.image.src)];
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

  it('move old guides only into worked guides', () => {
    for (const moved of MOVED_GUIDES) expect(tutorialBySlug(moved.target).shape).toBe('worked');
  });

  it('fold the putt and solo filming guides into the disc guide, which covers both', () => {
    const disc: string = tutorialText(tutorialBySlug('film-a-disc-flight'));
    for (const slug of ['trace-a-putt', 'add-tracer-to-disc-golf-video']) {
      expect(MOVED_GUIDES.find((moved) => moved.slug === slug)?.target, slug).toBe('film-a-disc-flight');
    }
    expect(disc).toMatch(/A golf putt on the green/);
    expect(disc).toMatch(/Filming yourself/);
  });

  it('teach the disc guide as key points that define the curve, without picking an apex or hiding segments', () => {
    const disc: string = tutorialText(tutorialBySlug('film-a-disc-flight'));
    expect(disc).toMatch(/key points?/i);
    expect(disc).not.toMatch(/\bapex\b|top of the arc|highest point/i);
    expect(disc).not.toMatch(/\bSegments\b/);
  });

  it('fail loudly on an unknown slug', () => {
    expect(() => tutorialBySlug('no-such-guide')).toThrow('Unknown tutorial: no-such-guide');
  });

  it('put every tutorial in a hub group and every group has tutorials', () => {
    for (const group of TUTORIAL_GROUPS) expect(tutorialsIn(group.category).length).toBeGreaterThan(0);
    const grouped: number = TUTORIAL_GROUPS.reduce((total, group) => total + tutorialsIn(group.category).length, 0);
    expect(grouped).toBe(TUTORIALS.length);
  });

  it('open worked guides with a before and an after clip', () => {
    for (const tutorial of workedGuides()) {
      expect([tutorial.clips.before.label, tutorial.clips.after.label].map((label) => label.split(':')[0]), tutorial.slug).toEqual(['Before', 'After']);
    }
  });

  it('give worked guides 3 to 6 marked screenshots', () => {
    for (const tutorial of workedGuides()) {
      const shots: readonly MarkedScreenshot[] = screenshots(tutorial);
      expect(shots.length, tutorial.slug).toBeGreaterThanOrEqual(3);
      expect(shots.length, tutorial.slug).toBeLessThanOrEqual(6);
      for (const shot of shots) {
        expect(shot.marks.length, shot.image.src).toBeGreaterThan(0);
        expect(shot.marks.every((mark) => [mark.x, mark.y].every((at) => at >= 0 && at <= 100)), shot.image.src).toBe(true);
      }
    }
  });

  it('work one example with real numbers in worked guides', () => {
    for (const tutorial of workedGuides()) {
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
      expect(text, tutorial.slug).not.toMatch(/shot\s*tracer/i);
      expect(text, tutorial.slug).not.toMatch(/\b(?:measures?|calculates?|tracks?)\b[^.]{0,40}\bdistance/i);
      expect(text, tutorial.slug).not.toMatch(/ace\s*trace/i);
    }
  });

  it('use the app\'s mode names in worked guides', () => {
    for (const tutorial of workedGuides()) expect(tutorialText(tutorial), tutorial.slug).not.toMatch(/free curve|trace golf/i);
  });

  it('never use wording the app has dropped', () => {
    for (const tutorial of TUTORIALS) {
      const text: string = tutorialText(tutorial);
      for (const retired of [/free curve/i, /trace golf/i, /3D look/i, /\bPreview\b/, /clear style/i, /color segments/i, /DGPT/, /Impact frame screen/i]) {
        expect(text, tutorial.slug).not.toMatch(retired);
      }
    }
  });

  it('keep Segments out of the golf guide', () => {
    expect(tutorialText(tutorialBySlug('film-a-golf-ball-flight'))).not.toMatch(/segment/i);
  });

  it('teach disc and putt curves with key points, never the apex or the diamond', () => {
    expect(tutorialText(tutorialBySlug('film-a-disc-flight'))).not.toMatch(/apex|diamond/i);
  });

  it('keep the apex and the diamond out of the Any sport repair steps', () => {
    const section = tutorialBySlug('fix-a-trace-by-hand').sections.find((candidate) => /any sport/i.test(candidate.heading));
    expect(section).toBeDefined();
    expect(JSON.stringify(section)).not.toMatch(/apex|diamond/i);
  });

  it('show no Photos app screenshot as the finished save', () => {
    expect(JSON.stringify(TUTORIALS)).not.toContain('golf-step-saved');
  });

  it('let Tracer find the strike in the worked golf guide', () => {
    const text: string = tutorialText(tutorialBySlug('film-a-golf-ball-flight'));
    expect(text).toContain('Tracer finds the strike');
    expect(text).toContain('Change start frame');
  });
});
