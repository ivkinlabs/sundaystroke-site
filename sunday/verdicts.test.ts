import { describe, expect, it } from 'vitest';
import { LONG_ISSUE } from './testIssue.ts';
import type { ItemVerdict } from './types.ts';
import { applyVerdicts, parseVerdicts } from './verdicts.ts';
import { partUrls } from './parts.ts';

const [LEAD, RULE, DRILL, CLOCK, WINTER, WORLDS] = partUrls(LONG_ISSUE);
const URLS: readonly string[] = partUrls(LONG_ISSUE);

const reply = (verdicts: readonly unknown[], issueDate: string = LONG_ISSUE.slug): string => JSON.stringify({ issueDate, verdicts });
const confirmed = (sourceUrl: string | undefined): ItemVerdict => ({ sourceUrl: sourceUrl ?? '', verdict: 'confirmed', reason: 'matches the page' });
const rejected = (sourceUrl: string | undefined): ItemVerdict => ({ sourceUrl: sourceUrl ?? '', verdict: 'rejected', reason: 'the source says 2028' });
const allConfirmed = (): ItemVerdict[] => URLS.map(confirmed);

describe('parseVerdicts', () => {
  it('accepts one verdict for the lead, the rule, the drill and every quick hit', () => {
    expect(parseVerdicts(reply(allConfirmed()), LONG_ISSUE)).toHaveLength(6);
  });

  it('refuses a check that skipped a part', () => {
    expect(() => parseVerdicts(reply(allConfirmed().filter((verdict) => verdict.sourceUrl !== RULE)), LONG_ISSUE)).toThrow(/no verdict for .*rule-12/);
  });

  it('refuses two verdicts for one part, so a later "confirmed" cannot override a "rejected"', () => {
    expect(() => parseVerdicts(reply([rejected(LEAD), ...allConfirmed()]), LONG_ISSUE)).toThrow(/twice/);
  });

  it('refuses verdicts for parts the issue does not have, or for another week', () => {
    expect(() => parseVerdicts(reply([...allConfirmed(), confirmed('https://golf.com/x/')]), LONG_ISSUE)).toThrow(/doesn't have/);
    expect(() => parseVerdicts(reply(allConfirmed(), '2026-11-29'), LONG_ISSUE)).toThrow(/2026-11-29/);
  });

  it("refuses the old editor's note verdict, unknown verdicts and extra fields", () => {
    expect(() => parseVerdicts(JSON.stringify({ issueDate: LONG_ISSUE.slug, editorNote: { verdict: 'confirmed', reason: 'x' }, verdicts: allConfirmed() }), LONG_ISSUE)).toThrow(/issueDate, verdicts/);
    expect(() => parseVerdicts(reply([{ ...confirmed(LEAD), verdict: 'maybe' }, ...allConfirmed().slice(1)]), LONG_ISSUE)).toThrow();
    expect(() => parseVerdicts(reply([{ ...confirmed(LEAD), note: 'x' }, ...allConfirmed().slice(1)]), LONG_ISSUE)).toThrow();
  });
});

describe('applyVerdicts', () => {
  it('drops rejected quick hits and keeps the rest', () => {
    const checked = applyVerdicts(LONG_ISSUE, [...allConfirmed().filter((verdict) => verdict.sourceUrl !== WORLDS), rejected(WORLDS)]);
    expect(checked.issue.quickHits.map((hit) => hit.sourceUrl)).toEqual([CLOCK, WINTER]);
    expect(checked.rejected.map((verdict) => verdict.reason)).toEqual(['the source says 2028']);
  });

  it('stops the issue when the lead, the rule or the drill is rejected', () => {
    expect(() => applyVerdicts(LONG_ISSUE, [rejected(LEAD)])).toThrow(/rejected the lead/);
    expect(() => applyVerdicts(LONG_ISSUE, [rejected(RULE)])).toThrow(/rejected the rule/);
    expect(() => applyVerdicts(LONG_ISSUE, [rejected(DRILL)])).toThrow(/rejected the drill/);
  });
});
