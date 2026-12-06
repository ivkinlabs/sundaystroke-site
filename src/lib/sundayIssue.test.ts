import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { isLongIssue, parsePage } from './sundayIssue.ts';
import { LONG_ISSUE } from './fixtures/longIssue.ts';

const STORED = 'sunday/fixtures/issues';

describe('parsePage', () => {
  it('reads a long issue with its lead, rule, drill, quick hits and events', () => {
    const page = parsePage(JSON.stringify(LONG_ISSUE), 'long.json');
    expect(isLongIssue(page)).toBe(true);
    expect(page).toEqual(LONG_ISSUE);
  });

  it('reads every frozen copy of a published issue, keeping an issue without a format in its earlier shape', () => {
    for (const name of readdirSync(STORED)) {
      const json = readFileSync(`${STORED}/${name}`, 'utf8');
      const stored: unknown = JSON.parse(json);
      const page = parsePage(json, name);
      expect(isLongIssue(page)).toBe(typeof stored === 'object' && stored !== null && 'format' in stored);
    }
  });

  it('refuses a long issue whose rule drawing is broken', () => {
    const broken = { ...LONG_ISSUE, rule: { ...LONG_ISSUE.rule, drawing: { ...LONG_ISSUE.rule.drawing, shapes: [] } } };
    expect(() => parsePage(JSON.stringify(broken), 'broken.json')).toThrow('broken.json is not a Sunday issue');
  });

  it('refuses a long issue with an unknown field', () => {
    const extra = { ...LONG_ISSUE, sections: [] };
    expect(() => parsePage(JSON.stringify(extra), 'extra.json')).toThrow('extra.json is not a Sunday issue');
  });

  it('refuses a quick hit without its source', () => {
    const [first, ...rest] = LONG_ISSUE.quickHits;
    const hit = { headline: first?.headline, line: first?.line };
    expect(() => parsePage(JSON.stringify({ ...LONG_ISSUE, quickHits: [hit, ...rest] }), 'hit.json')).toThrow('hit.json is not a Sunday issue');
  });

  it('refuses a long issue with fewer than 3 or more than 5 quick hits', () => {
    const hits = LONG_ISSUE.quickHits;
    for (const quickHits of [hits.slice(0, 2), [...hits, ...hits]]) {
      expect(() => parsePage(JSON.stringify({ ...LONG_ISSUE, quickHits }), 'hits.json')).toThrow('hits.json is not a Sunday issue');
    }
  });

  it('refuses a blank paragraph, a blank source link or an extra preview field', () => {
    const broken = [
      { ...LONG_ISSUE, lead: { ...LONG_ISSUE.lead, paragraphs: [' '] } },
      { ...LONG_ISSUE, rule: { ...LONG_ISSUE.rule, source: { ...LONG_ISSUE.rule.source, url: '' } } },
      { ...LONG_ISSUE, lead: { ...LONG_ISSUE.lead, source: { ...LONG_ISSUE.lead.source, preview: { title: 'T', siteName: 'S', description: '', image: null, extra: 1 } } } },
    ];
    broken.forEach((issue) => expect(() => parsePage(JSON.stringify(issue), 'blank.json')).toThrow('blank.json is not a Sunday issue'));
  });
});
