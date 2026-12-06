import { describe, expect, it } from 'vitest';
import { checkerPrompt } from './checker.ts';
import { longPullBody } from './pullBody.ts';
import { LONG_DRAFT, longCandidatesFor } from './longTestIssue.ts';
import { applyLongVerdicts, parseLongVerdicts, withoutLinks } from './longVerdicts.ts';
import type { ItemVerdict, LongCheckRecord, NoteVerdict } from './types.ts';

const HITS = LONG_DRAFT.quickHits.map((hit) => hit.source.url);
const EVENT = LONG_DRAFT.events[0]?.url ?? '';
const OK: NoteVerdict = { verdict: 'confirmed', reason: 'matches the page' };
const NO: NoteVerdict = { verdict: 'rejected', reason: 'the page says 2027' };
const confirmed = (sourceUrl: string): ItemVerdict => ({ sourceUrl, ...OK });
const rejected = (sourceUrl: string): ItemVerdict => ({ sourceUrl, ...NO });

interface Answer {
  issueDate: string;
  lead: NoteVerdict;
  rule: NoteVerdict;
  drill: NoteVerdict;
  quickHits: readonly ItemVerdict[];
  events: readonly ItemVerdict[];
}

const ALL_CONFIRMED: Answer = { issueDate: LONG_DRAFT.slug, lead: OK, rule: OK, drill: OK, quickHits: HITS.map(confirmed), events: [confirmed(EVENT)] };

function parsed(changes: Partial<Answer> = {}): ReturnType<typeof parseLongVerdicts> {
  return parseLongVerdicts(JSON.stringify({ ...ALL_CONFIRMED, ...changes }), LONG_DRAFT);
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
    expect(parsed().quickHits).toHaveLength(HITS.length);
    expect(() => parsed({ quickHits: HITS.slice(1).map(confirmed) })).toThrow(/no verdict for the quick hit/);
    expect(() => parsed({ events: [] })).toThrow(/no verdict for the event/);
    expect(() => parsed({ quickHits: [...HITS.map(confirmed), rejected(HITS[0] ?? '')] })).toThrow(/twice/);
    expect(() => parsed({ events: [confirmed(EVENT), confirmed('https://golf.com/x/')] })).toThrow(/doesn't have/);
    expect(() => parseLongVerdicts(JSON.stringify({ ...ALL_CONFIRMED, drill: undefined }), LONG_DRAFT)).toThrow(/must answer/);
    expect(() => parsed({ issueDate: '2026-12-06' })).toThrow(/not 2026-12-13/);
  });

  it('drops a rejected quick hit and event, and keeps every part', () => {
    const checked = applyLongVerdicts(LONG_DRAFT, parsed({ quickHits: [rejected(HITS[0] ?? ''), ...HITS.slice(1).map(confirmed)], events: [rejected(EVENT)] }), []);
    expect(checked.issue.quickHits.map((hit) => hit.source.url)).toEqual(HITS.slice(1));
    expect(checked.issue.events).toEqual([]);
    expect(checked.issue.rule).toEqual(LONG_DRAFT.rule);
    expect(checked.verdicts.filter((verdict) => verdict.verdict === 'rejected').map((verdict) => verdict.sourceUrl)).toEqual([HITS[0], EVENT]);
  });

  it('stops the run when the lead, the rule or the drill is rejected', () => {
    expect(() => applyLongVerdicts(LONG_DRAFT, parsed({ lead: NO }), [])).toThrow(/rejected the lead: the page says 2027/);
    expect(() => applyLongVerdicts(LONG_DRAFT, parsed({ rule: NO }), [])).toThrow(/rejected the rule and its drawing/);
    expect(() => applyLongVerdicts(LONG_DRAFT, parsed({ drill: NO }), [])).toThrow(/rejected the drill and its drawing/);
  });

  it('stops the run when fewer than three quick hits survive dead links and the check', () => {
    const dead = [rejected(HITS[0] ?? '')];
    const live = withoutLinks(LONG_DRAFT, dead);
    const reply = parseLongVerdicts(JSON.stringify({ ...ALL_CONFIRMED, quickHits: [rejected(HITS[1] ?? ''), ...HITS.slice(2).map(confirmed)] }), live);
    expect(() => applyLongVerdicts(LONG_DRAFT, reply, dead)).toThrow(/kept 2 quick hits/);
  });
});

describe('the long issue pull request', () => {
  const checked = applyLongVerdicts(LONG_DRAFT, parsed({ events: [rejected(EVENT)] }), []);
  const record: LongCheckRecord = { issueDate: LONG_DRAFT.slug, issueHash: 'h', checkedAt: '2026-12-13T08:00:00Z', verdicts: checked.verdicts, drill: OK };
  const body = longPullBody(checked.issue, record);
  const block = /^```factory-fact-check\n([\s\S]*?)^```$/m.exec(body)?.[1] ?? '';

  it('lists every kept part with the drill, and only links among the rejected', () => {
    expect(body).toContain(`## Kept (${HITS.length + 3})\n- ${LONG_DRAFT.lead.source.url}: matches the page`);
    expect(body).toContain('- the drill and its drawing: matches the page');
    expect(body).toContain(`## Rejected by the check (1)\n- ${EVENT}: the page says 2027`);
  });

  it('fact checks the lead, the rule, its drawing, the quick hits and the kept events against their sources', () => {
    const facts = (JSON.parse(block) as readonly { facts: readonly { part: string; claim: string; source: string }[] }[])[0]?.facts ?? [];
    expect(facts.map((fact) => [fact.part, fact.source])).toEqual([
      ['text', LONG_DRAFT.lead.source.url],
      ['text', LONG_DRAFT.rule.source.url],
      ['alt', LONG_DRAFT.rule.source.url],
      ...HITS.map((url) => ['text', url]),
    ]);
    expect(facts[2]?.claim).toContain('Drop here');
    expect(facts[1]?.claim.startsWith('Rule 17.1d, Where to drop after the pond:')).toBe(true);
  });

  it("shows the lead's take the owner approves", () => {
    expect(body).toContain(`## The lead's take\n${LONG_DRAFT.lead.take}`);
  });
});
