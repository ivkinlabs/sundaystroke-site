import { describe, expect, it } from 'vitest';
import { issueParts } from './parts.ts';
import { pullBody } from './pullBody.ts';
import { LONG_ISSUE } from './testIssue.ts';
import type { CheckRecord } from './types.ts';

const record: CheckRecord = {
  issueDate: LONG_ISSUE.slug,
  issueHash: 'hash',
  checkedAt: '2026-12-06T08:40:00.000Z',
  verdicts: issueParts(LONG_ISSUE).map((part) => ({ sourceUrl: part.sourceUrl, verdict: 'confirmed', reason: `the ${part.kind} matches its page` })),
};

const FACT_CHECK: RegExp = /^```factory-fact-check\n([\s\S]*?)^```$/m;

describe('pullBody', () => {
  it('fact checks the issue file with one claim per part, sourced to that part', () => {
    const block = FACT_CHECK.exec(pullBody(LONG_ISSUE, record))?.[1];
    expect(block).toBeDefined();
    const pages: unknown = JSON.parse(block ?? '');
    expect(pages).toEqual([{ page: 'src/data/sunday/2026-12-06.json', facts: issueParts(LONG_ISSUE).map((part) => ({ part: 'text', claim: part.claim, source: part.sourceUrl })) }]);
    expect(JSON.stringify(pages)).toContain('Rule 12.2: You may clear loose twigs from a bunker');
    expect(JSON.stringify(pages)).toContain('Putt one ball to each tee');
  });

  it('names the parts of the issue the owner approves', () => {
    expect(pullBody(LONG_ISSUE, record)).toContain('a lead story with a take for club golfers, Rule 12.2 with a drawn diagram, a drill with a drawing and 3 quick hits');
    expect(pullBody(LONG_ISSUE, record)).toContain('## Kept (6)');
  });

  it('lists the quick hits the check rejected, with its reason', () => {
    const verdicts = record.verdicts.map((verdict) => (verdict.sourceUrl === 'https://www.pdga.com/news/2' ? { ...verdict, verdict: 'rejected' as const, reason: 'wrong year' } : verdict));
    const body = pullBody(LONG_ISSUE, { ...record, verdicts });
    expect(body).toContain('## Kept (5)');
    expect(body).toContain('## Rejected by the check (1)\n- https://www.pdga.com/news/2: wrong year');
  });

  it('says the issue goes live only once the owner approves it', () => {
    expect(pullBody(LONG_ISSUE, record)).toContain('Goes live once the owner taps Publish on this exact issue.');
  });
});
