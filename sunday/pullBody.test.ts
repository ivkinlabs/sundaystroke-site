import { describe, expect, it } from 'vitest';
import { pullBody } from './pullBody.ts';
import { DRAFT_ISSUE } from './testIssue.ts';
import type { CheckRecord, LinkVerdict, PartVerdict } from './types.ts';

const SOUND: PartVerdict = { verdict: 'confirmed', reason: 'matches the page' };
const [GOLF_HIT = '', , DISC_HIT = ''] = DRAFT_ISSUE.quickHits.map((hit) => hit.source.url);

function record(quickHits: readonly LinkVerdict[]): CheckRecord {
  return {
    issueDate: DRAFT_ISSUE.slug,
    issueHash: 'hash',
    checkedAt: '2026-12-13T08:40:00.000Z',
    reply: { lead: SOUND, rule: { verdict: 'confirmed', reason: 'Rule 17.1d says two club-lengths' }, drill: SOUND, quickHits, events: [] },
  };
}

const FACT_CHECK: RegExp = /^```factory-fact-check\n([\s\S]*?)^```$/m;
const OWN_PAGE: string = 'https://sundaystroke.com/sunday/2026-12-13/';

describe('pullBody', () => {
  const body = pullBody(DRAFT_ISSUE, record([{ ...SOUND, url: GOLF_HIT }, { url: DISC_HIT, verdict: 'rejected', reason: 'wrong year' }]));

  it('fact checks every part and both drawings against their sources', () => {
    const block = FACT_CHECK.exec(body)?.[1] ?? '';
    const fact = (part: string, source: string): object => ({ part, claim: expect.any(String), source });
    expect(JSON.parse(block)).toEqual([
      {
        page: 'src/data/sunday/2026-12-13.json',
        facts: [
          fact('text', DRAFT_ISSUE.lead.source.url),
          fact('text', DRAFT_ISSUE.rule.source.url),
          fact('alt', DRAFT_ISSUE.rule.source.url),
          fact('text', OWN_PAGE),
          fact('alt', OWN_PAGE),
          ...DRAFT_ISSUE.quickHits.map((hit) => fact('text', hit.source.url)),
          ...DRAFT_ISSUE.events.map((event) => fact('text', event.url)),
        ],
      },
    ]);
    expect(block).toContain(DRAFT_ISSUE.rule.drawing.alt);
    expect(block).toContain('"claim": "Original drill, The two-tee gate:');
  });

  it('lists the kept parts and links, and the rejected links the factory reads', () => {
    expect(body).toContain(`## Kept (4)\n- the lead: matches the page\n- the rule: Rule 17.1d says two club-lengths\n- the drill: matches the page\n- ${GOLF_HIT}: matches the page`);
    expect(body).toContain(`## Rejected by the check (1)\n- ${DISC_HIT}: wrong year`);
    expect(pullBody(DRAFT_ISSUE, record([]))).toContain('## Rejected by the check (0)\nNone.');
  });

  it('says the issue goes live only once the owner approves it', () => {
    expect(body).toContain('Goes live once the owner taps Publish on this exact issue.');
  });
});
