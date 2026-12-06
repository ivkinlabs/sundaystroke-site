import { describe, expect, it } from 'vitest';
import { DRAFT_ISSUE } from './testIssue.ts';
import type { CheckReply, LinkVerdict, PartVerdict } from './types.ts';
import { applyVerdicts, eventUrls, parseVerdicts, quickHitUrls, withoutLinks } from './verdicts.ts';

const SOUND: PartVerdict = { verdict: 'confirmed', reason: 'every fact is on the page' };
const confirmed = (url: string): LinkVerdict => ({ url, verdict: 'confirmed', reason: 'matches the page' });
const rejected = (url: string): LinkVerdict => ({ url, verdict: 'rejected', reason: 'the source says 2028' });

const HITS: readonly string[] = quickHitUrls(DRAFT_ISSUE);
const EVENTS: readonly string[] = eventUrls(DRAFT_ISSUE);

function answer(changes: Partial<CheckReply> = {}): CheckReply {
  return { lead: SOUND, rule: SOUND, drill: SOUND, quickHits: HITS.map(confirmed), events: EVENTS.map(confirmed), ...changes };
}

function reply(changes: Partial<CheckReply> = {}, issueDate: string = DRAFT_ISSUE.slug): string {
  return JSON.stringify({ issueDate, ...answer(changes) });
}

describe('parseVerdicts', () => {
  it('accepts a verdict on each part and one for every link', () => {
    expect(parseVerdicts(reply(), DRAFT_ISSUE)).toEqual(answer());
  });

  it('refuses a check that skipped the rule, the drill or a link', () => {
    const { drill: _drill, ...withoutDrill } = answer();
    expect(() => parseVerdicts(JSON.stringify({ issueDate: DRAFT_ISSUE.slug, ...withoutDrill }), DRAFT_ISSUE)).toThrow(/must answer/);
    expect(() => parseVerdicts(reply({ quickHits: HITS.slice(1).map(confirmed) }), DRAFT_ISSUE)).toThrow(/no verdict for the quick hit/);
    expect(() => parseVerdicts(reply({ events: [] }), DRAFT_ISSUE)).toThrow(/no verdict for the event/);
  });

  it('refuses two verdicts for one link, so a later "confirmed" cannot override a "rejected"', () => {
    const [first = ''] = HITS;
    expect(() => parseVerdicts(reply({ quickHits: [rejected(first), ...HITS.map(confirmed)] }), DRAFT_ISSUE)).toThrow(/twice/);
  });

  it('refuses verdicts for links the issue does not have, or for another week', () => {
    expect(() => parseVerdicts(reply({ events: [...EVENTS.map(confirmed), confirmed('https://golf.com/x/')] }), DRAFT_ISSUE)).toThrow(/doesn't have/);
    expect(() => parseVerdicts(reply({}, '2026-12-06'), DRAFT_ISSUE)).toThrow(/2026-12-06/);
  });

  it('refuses unknown verdicts and extra fields', () => {
    expect(() => parseVerdicts(JSON.stringify({ issueDate: DRAFT_ISSUE.slug, ...answer(), lead: { verdict: 'maybe', reason: 'x' } }), DRAFT_ISSUE)).toThrow(/must answer/);
    expect(() => parseVerdicts(JSON.stringify({ issueDate: DRAFT_ISSUE.slug, ...answer(), note: 'x' }), DRAFT_ISSUE)).toThrow(/must answer/);
  });
});

describe('applyVerdicts', () => {
  it('drops rejected quick hits and events and keeps the core parts', () => {
    const [first = ''] = HITS;
    const checked = applyVerdicts(DRAFT_ISSUE, answer({ quickHits: [rejected(first), ...HITS.slice(1).map(confirmed)], events: EVENTS.map(rejected) }));
    expect(quickHitUrls(checked)).toEqual(HITS.slice(1));
    expect(checked.events).toEqual([]);
    expect(checked.lead).toEqual(DRAFT_ISSUE.lead);
  });

  it('fails the issue when the lead, rule or drill is rejected', () => {
    expect(() => applyVerdicts(DRAFT_ISSUE, answer({ rule: { verdict: 'rejected', reason: 'the drop is one club-length' } }))).toThrow('the check rejected the rule: the drop is one club-length');
  });

  it('fails the issue when fewer than 3 quick hits survive', () => {
    expect(() => applyVerdicts(DRAFT_ISSUE, answer({ quickHits: [...HITS.slice(0, 2).map(rejected), ...HITS.slice(2).map(confirmed)] }))).toThrow(/kept 2 quick hits/);
  });
});

describe('withoutLinks', () => {
  it('drops only the links a verdict rejected', () => {
    const [, second = ''] = HITS;
    expect(quickHitUrls(withoutLinks(DRAFT_ISSUE, [rejected(second), ...EVENTS.map(confirmed)]))).toEqual(HITS.filter((url) => url !== second));
  });
});
