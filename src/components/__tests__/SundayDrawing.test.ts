import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';
import SundayDrawing from '../SundayDrawing.astro';
import { DROP_ZONE } from '../../lib/fixtures/drawings.ts';

async function rendered(): Promise<string> {
  const container = await AstroContainer.create();
  return container.renderToString(SundayDrawing, { props: { drawing: DROP_ZONE, id: 'rule' } });
}

describe('SundayDrawing', () => {
  it('renders an inline SVG named by its title and alt text, with the caption below', async () => {
    const html = await rendered();
    expect(html).toContain('aria-labelledby="rule-title rule-desc"');
    expect(html).toMatch(new RegExp(`<title id="rule-title"[^>]*>${DROP_ZONE.title}</title>`));
    expect(html).toMatch(new RegExp(`<desc id="rule-desc"[^>]*>${DROP_ZONE.alt}</desc>`));
    expect(html).toMatch(new RegExp(`<figcaption[^>]*>${DROP_ZONE.caption}</figcaption>`));
  });

  it('draws without any photo or outside file', async () => {
    const html = await rendered();
    expect(html).not.toMatch(/<img|<image|href=|src=/);
  });
});
