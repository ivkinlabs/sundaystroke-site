import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';
import SundayLongBody from '../SundayLongBody.astro';
import { isLongIssue, parseEdition } from '../../lib/sundayEdition.ts';
import type { SundayLongIssue } from '../../types/sunday.ts';

const FIXTURE: string = readFileSync(join(import.meta.dirname, '../../lib/fixtures/longIssue.json'), 'utf8');

function fixture(): SundayLongIssue {
  const edition = parseEdition(FIXTURE, 'longIssue.json');
  if (!isLongIssue(edition)) throw new Error('fixture is not a long issue');
  return edition;
}

async function rendered(issue: SundayLongIssue): Promise<string> {
  const container = await AstroContainer.create();
  return container.renderToString(SundayLongBody, { props: { issue } });
}

describe('SundayLongBody', () => {
  it('renders the lead with its take, the rule and drill with drawings, the quick hits and the events in order', async () => {
    const html = await rendered(fixture());
    const parts = [...html.matchAll(/data-sunday-part="([a-z-]+)"/g)].map(([, part]) => part);
    expect(parts).toEqual(['lead', 'rule', 'drill', 'quick-hits', 'events']);
    expect(html).toContain('What a club golfer can take from it.');
    expect(html).toContain('Rule of the week · Rule 17.1');
    expect(html).toContain('17 to 20 December, A club, a town');
  });

  it('draws both illustrations as inline SVG with a title, a description and a caption, and no image', async () => {
    const html = await rendered(fixture());
    const figures = [...html.matchAll(/<figure[^>]*data-sunday-drawing[^>]*>([\s\S]*?)<\/figure>/g)].map(([, inner]) => inner ?? '');
    expect(figures).toHaveLength(2);
    for (const figure of figures) {
      expect(figure).toMatch(/<svg[^>]+role="img"/);
      expect(figure).toMatch(/<title id="[a-z-]+-title"/);
      expect(figure).toMatch(/<desc id="[a-z-]+-desc"/);
      expect(figure).toContain('<figcaption');
      expect(figure).not.toMatch(/<image\b|<img\b|href=/);
    }
  });

  it('names each source once, on its card', async () => {
    const html = await rendered(fixture());
    const text = html.replace(/<[^>]+>/g, ' ');
    expect(text.match(/Example News/g)).toHaveLength(2);
  });

  it('leaves out the quick hits and events headings when there are none', async () => {
    const html = await rendered({ ...fixture(), quickHits: [], events: [] });
    expect(html).not.toContain('Quick hits');
    expect(html).not.toContain('This week’s events');
  });
});
