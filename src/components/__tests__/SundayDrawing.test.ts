import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';
import SundayDrawing from '../SundayDrawing.astro';
import { DROP_ZONE } from '../../lib/fixtures/drawings.ts';

function escaped(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function rendered(): Promise<string> {
  const container = await AstroContainer.create();
  return container.renderToString(SundayDrawing, { props: { drawing: DROP_ZONE, id: 'rule' } });
}

describe('SundayDrawing', () => {
  it('renders an inline SVG named by its title and alt text, with the caption below', async () => {
    const html = await rendered();
    expect(html).toContain('aria-labelledby="rule-title"');
    expect(html).toContain('aria-describedby="rule-desc"');
    expect(html).toMatch(new RegExp(`<title id="rule-title"[^>]*>${escaped(DROP_ZONE.title)}</title>`));
    expect(html).toMatch(new RegExp(`<desc id="rule-desc"[^>]*>${escaped(DROP_ZONE.alt)}</desc>`));
    expect(html).toMatch(new RegExp(`<figcaption[^>]*>${escaped(DROP_ZONE.caption)}</figcaption>`));
  });

  it('draws without any photo or outside file', async () => {
    const html = await rendered();
    expect(html).not.toMatch(/<img|<image|href=|src=/);
  });
});
