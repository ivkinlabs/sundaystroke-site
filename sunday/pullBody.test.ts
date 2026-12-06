import { describe, expect, it } from 'vitest';
import { LONG_DRAFT } from './longTestIssue.ts';
import { CONFIRMED, EVENT_URL, HIT_URLS, confirmedAt, rejectedAt } from './longTestVerdicts.ts';
import { longPullBody, pullBody } from './pullBody.ts';
import { ISSUE_TWO } from './testIssue.ts';
import type { CheckRecord, FactCheckPage, LongCheckRecord } from './types.ts';

const record: CheckRecord = {
  issueDate: ISSUE_TWO.slug,
  issueHash: 'hash',
  checkedAt: '2026-11-15T08:40:00.000Z',
  verdicts: [
    { sourceUrl: 'https://www.bbc.co.uk/sport/golf/1', verdict: 'confirmed', reason: 'the page says 63' },
    { sourceUrl: 'https://www.pdga.com/news/1', verdict: 'confirmed', reason: 'the dates are on the page' },
  ],
};

const FACT_CHECK: RegExp = /^```factory-fact-check\n([\s\S]*?)^```$/m;

describe('pullBody', () => {
  it('fact checks the issue file with one claim per story, sourced to the story', () => {
    const block = FACT_CHECK.exec(pullBody(ISSUE_TWO, record))?.[1];
    expect(block).toBeDefined();
    expect(JSON.parse(block ?? '')).toEqual([
      {
        page: 'src/data/sunday/2026-11-15.json',
        facts: [
          ...ISSUE_TWO.sections.flatMap((section) => section.items.map((item) => ({ part: 'text', claim: `${item.headline}: ${item.body} ${item.whyItMatters ?? ''}`, source: item.sourceUrl }))),
        ],
      },
    ]);
  });

  it('shows the editor\'s note the owner approves', () => {
    expect(pullBody(ISSUE_TWO, record)).toContain(`## Editor's note\n${ISSUE_TWO.editorNote ?? ''}`);
  });

  it('says the issue goes live only once the owner approves it', () => {
    expect(pullBody(ISSUE_TWO, record)).toContain('Goes live once the owner taps Publish on this exact issue.');
    expect(pullBody(ISSUE_TWO, record)).not.toContain('Merged on Sunday morning');
  });
});

describe('longPullBody', () => {
  const issue = { ...LONG_DRAFT, events: [] };
  const record: LongCheckRecord = {
    issueDate: LONG_DRAFT.slug,
    issueHash: 'h',
    checkedAt: '2026-12-13T08:00:00Z',
    lead: CONFIRMED,
    rule: CONFIRMED,
    drill: CONFIRMED,
    links: [...HIT_URLS.map(confirmedAt), rejectedAt(EVENT_URL)],
  };
  const body = longPullBody(issue, record);

  it('lists the lead, the rule, the drill and each kept quick hit, and only links among the rejected', () => {
    expect(body).toContain(`## Kept (${HIT_URLS.length + 3})\n- ${LONG_DRAFT.lead.source.url}: matches the page\n- ${LONG_DRAFT.rule.source.url}: matches the page\n- the drill and its drawing: matches the page`);
    expect(body).toContain(`## Rejected by the check (1)\n- ${EVENT_URL}: the page says 2027`);
  });

  it('fact checks the lead, the rule, its drawing and the quick hits against their sources', () => {
    const pages = JSON.parse(FACT_CHECK.exec(body)?.[1] ?? '') as readonly FactCheckPage[];
    const facts = pages[0]?.facts ?? [];
    expect(facts.map((fact) => [fact.part, fact.source])).toEqual([
      ['text', LONG_DRAFT.lead.source.url],
      ['text', LONG_DRAFT.rule.source.url],
      ['alt', LONG_DRAFT.rule.source.url],
      ...HIT_URLS.map((url) => ['text', url]),
    ]);
    expect(facts[1]?.claim.startsWith('Rule 17.1d, Where to drop after the pond:')).toBe(true);
    expect(facts[2]?.claim).toContain('Drop here');
  });

  it('fact checks a kept event against its own page', () => {
    const withEvent = longPullBody(LONG_DRAFT, record);
    const pages = JSON.parse(FACT_CHECK.exec(withEvent)?.[1] ?? '') as readonly FactCheckPage[];
    expect(pages[0]?.facts.at(-1)).toEqual({ part: 'text', claim: 'Hero World Challenge, 10 to 13 December, Albany, Bahamas', source: EVENT_URL });
  });

  it("shows the lead's take the owner approves", () => {
    expect(body).toContain(`## The lead's take\n${LONG_DRAFT.lead.take}`);
  });
});
