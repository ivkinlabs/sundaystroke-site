import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';
import SundayLongIssue from '../SundayLongIssue.astro';
import { LONG_ISSUE } from '../../lib/fixtures/longIssue.ts';

async function rendered(): Promise<string> {
  const container = await AstroContainer.create();
  return container.renderToString(SundayLongIssue, { props: { issue: LONG_ISSUE } });
}

function count(html: string, text: string): number {
  return html.split(text).length - 1;
}

describe('SundayLongIssue', () => {
  it('renders the lead story with its take for club golfers', async () => {
    const html = await rendered();
    expect(html).toContain(LONG_ISSUE.lead.headline);
    LONG_ISSUE.lead.paragraphs.forEach((paragraph) => expect(html).toContain(paragraph));
    expect(html).toContain(LONG_ISSUE.lead.take);
  });

  it('draws the rule diagram and the drill drawing as inline SVG, with no photo', async () => {
    const html = await rendered();
    expect(count(html, '<svg')).toBe(2);
    expect(html).toContain('aria-labelledby="rule-drawing-title"');
    expect(html).toContain('aria-labelledby="drill-drawing-title"');
    expect(html).toContain(LONG_ISSUE.rule.reference);
    LONG_ISSUE.drill.steps.forEach((step) => expect(html).toContain(step));
  });

  it('gives every quick hit its source preview', async () => {
    const html = await rendered();
    LONG_ISSUE.quickHits.forEach((hit) => {
      expect(html).toContain(hit.headline);
      expect(html).toContain(`href="${hit.source.url}"`);
    });
  });

  it('names each source once', async () => {
    const html = await rendered();
    expect(count(html, LONG_ISSUE.lead.source.label)).toBe(1);
    expect(count(html, LONG_ISSUE.rule.source.label.replace('&', '&amp;'))).toBe(1);
    LONG_ISSUE.quickHits.forEach((hit) => expect(count(html, hit.source.label)).toBe(1));
  });

  it('lists this week’s events with dates and venues', async () => {
    const html = await rendered();
    LONG_ISSUE.events.forEach((event) => {
      expect(html).toContain(event.name);
      expect(html).toContain(event.dates);
      expect(html).toContain(event.venue);
    });
  });
});
