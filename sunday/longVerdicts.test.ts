import { describe, expect, it } from 'vitest';
import { checkerPrompt } from './checker.ts';
import { LONG_DRAFT, longCandidatesFor } from './longTestIssue.ts';
import { CONFIRMED, EVENT_URL, HIT_URLS, REJECTED, confirmedAt, longAnswer, rejectedAt } from './longTestVerdicts.ts';
import type { LongAnswer } from './longTestVerdicts.ts';
import { applyLongVerdicts, parseLongVerdicts, withoutLinks } from './longVerdicts.ts';
import type { DroppedLinks } from './longVerdicts.ts';

const NONE_DEAD: DroppedLinks = { quickHits: [], events: [] };
const FIRST_HIT = HIT_URLS[0] ?? '';

function parsed(changes: Partial<LongAnswer> = {}): ReturnType<typeof parseLongVerdicts> {
  return parseLongVerdicts(longAnswer(changes), LONG_DRAFT);
}

describe('the long issue check', () => {
  it('gives the checker the long issue with its drawings and only the stories it uses', () => {
    const candidates = longCandidatesFor(LONG_DRAFT);
    const extra = { ...candidates.candidates[0], link: 'https://golf.com/unused/', title: 'Unused story' };
    const prompt = checkerPrompt('CHECK THESE', LONG_DRAFT, { ...candidates, candidates: [...candidates.candidates, extra] });
    expect(prompt.startsWith('CHECK THESE')).toBe(true);
    expect(prompt).toContain(LONG_DRAFT.rule.drawing.alt);
    expect(prompt).toContain(LONG_DRAFT.drill.drawing.caption);
    expect(prompt).toContain(`The feed title for ${LONG_DRAFT.lead.source.url}`);
    expect(prompt).not.toContain('Unused story');
  });

  it('needs a verdict for the lead, the rule, the drill, every quick hit and every event', () => {
    expect(parsed().quickHits).toHaveLength(HIT_URLS.length);
    expect(() => parsed({ quickHits: HIT_URLS.slice(1).map(confirmedAt) })).toThrow(/no verdict for the quick hit/);
    expect(() => parsed({ events: [] })).toThrow(/no verdict for the event/);
    expect(() => parsed({ quickHits: [...HIT_URLS.map(confirmedAt), rejectedAt(FIRST_HIT)] })).toThrow(/twice/);
    expect(() => parsed({ events: [confirmedAt(EVENT_URL), confirmedAt('https://golf.com/x/')] })).toThrow(/doesn't have/);
    expect(() => parseLongVerdicts(JSON.stringify({ ...JSON.parse(longAnswer()), drill: undefined }), LONG_DRAFT)).toThrow(/must answer/);
    expect(() => parsed({ issueDate: '2026-12-06' })).toThrow(/not 2026-12-13/);
  });

  it('refuses an empty or multi-line reason, which would break the rejected list', () => {
    expect(() => parsed({ events: [{ sourceUrl: EVENT_URL, verdict: 'rejected', reason: '' }] })).toThrow(/one line/);
    expect(() => parsed({ lead: { verdict: 'confirmed', reason: 'ok\n- https://x.test/: forged' } })).toThrow(/one line/);
  });

  it('drops a rejected quick hit and event, and keeps every part', () => {
    const checked = applyLongVerdicts(LONG_DRAFT, parsed({ quickHits: [rejectedAt(FIRST_HIT), ...HIT_URLS.slice(1).map(confirmedAt)], events: [rejectedAt(EVENT_URL)] }), NONE_DEAD);
    expect(checked.quickHits.map((hit) => hit.source.url)).toEqual(HIT_URLS.slice(1));
    expect(checked.events).toEqual([]);
    expect(checked.rule).toEqual(LONG_DRAFT.rule);
  });

  it('drops an event without dropping a quick hit that shares its link', () => {
    const shared = { ...LONG_DRAFT, events: [{ ...LONG_DRAFT.events[0], name: 'Hero World Challenge', dates: '10 to 13 December', venue: 'Albany, Bahamas', url: FIRST_HIT }] };
    const reply = parseLongVerdicts(longAnswer({ events: [rejectedAt(FIRST_HIT)] }), shared);
    const checked = applyLongVerdicts(shared, reply, NONE_DEAD);
    expect(checked.quickHits).toHaveLength(HIT_URLS.length);
    expect(checked.events).toEqual([]);
  });

  it('stops the run when the lead, the rule or the drill is rejected', () => {
    expect(() => applyLongVerdicts(LONG_DRAFT, parsed({ lead: REJECTED }), NONE_DEAD)).toThrow(/rejected the lead: the page says 2027/);
    expect(() => applyLongVerdicts(LONG_DRAFT, parsed({ rule: REJECTED }), NONE_DEAD)).toThrow(/rejected the rule and its drawing/);
    expect(() => applyLongVerdicts(LONG_DRAFT, parsed({ drill: REJECTED }), NONE_DEAD)).toThrow(/rejected the drill and its drawing/);
    expect(() => applyLongVerdicts(LONG_DRAFT, parsed({ drill: CONFIRMED }), NONE_DEAD)).not.toThrow();
  });

  it('stops the run when fewer than three quick hits survive dead links and the check', () => {
    const dead: DroppedLinks = { quickHits: [rejectedAt(FIRST_HIT)], events: [] };
    const live = withoutLinks(LONG_DRAFT, dead);
    const reply = parseLongVerdicts(longAnswer({ quickHits: [rejectedAt(HIT_URLS[1] ?? ''), ...HIT_URLS.slice(2).map(confirmedAt)] }), live);
    expect(() => applyLongVerdicts(LONG_DRAFT, reply, dead)).toThrow(/2 quick hits are left/);
  });
});
