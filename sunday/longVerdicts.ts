import { hasExactKeys, isRecord } from '../src/lib/guards.ts';
import { QUICK_HITS } from '../src/lib/sundayIssue.ts';
import type { ItemVerdict, LongCheckReply, NoteVerdict } from './types.ts';
import { isItemVerdicts, isNoteVerdict, requireOneVerdictEach } from './verdictGuards.ts';
import type { SundayLongIssue } from '../src/types/sunday.ts';

export interface DroppedLinks {
  quickHits: readonly ItemVerdict[];
  events: readonly ItemVerdict[];
}

const REPLY_KEYS: readonly string[] = ['issueDate', 'lead', 'rule', 'drill', 'quickHits', 'events'];
const REPLY_SHAPE: string =
  'the check must answer { issueDate, lead: { verdict, reason }, rule: { verdict, reason }, drill: { verdict, reason }, quickHits: [{ sourceUrl, verdict, reason }], events: [{ sourceUrl, verdict, reason }] }, each reason one line';

export function quickHitUrls(issue: SundayLongIssue): readonly string[] {
  return issue.quickHits.map((hit) => hit.source.url);
}

export function eventUrls(issue: SundayLongIssue): readonly string[] {
  return issue.events.map((event) => event.url);
}

export function parseLongVerdicts(json: string, issue: SundayLongIssue): LongCheckReply {
  const value: unknown = JSON.parse(json);
  if (
    !isRecord(value) ||
    !hasExactKeys(value, REPLY_KEYS) ||
    !isNoteVerdict(value.lead) ||
    !isNoteVerdict(value.rule) ||
    !isNoteVerdict(value.drill) ||
    !isItemVerdicts(value.quickHits) ||
    !isItemVerdicts(value.events)
  ) {
    throw new Error(REPLY_SHAPE);
  }
  if (value.issueDate !== issue.slug) throw new Error(`the check answered for ${String(value.issueDate)}, not ${issue.slug}`);
  requireOneVerdictEach(value.quickHits, quickHitUrls(issue), 'quick hit');
  requireOneVerdictEach(value.events, eventUrls(issue), 'event');
  return { lead: value.lead, rule: value.rule, drill: value.drill, quickHits: value.quickHits, events: value.events };
}

function rejectedUrls(verdicts: readonly ItemVerdict[]): ReadonlySet<string> {
  return new Set(verdicts.filter((verdict) => verdict.verdict === 'rejected').map((verdict) => verdict.sourceUrl));
}

export function withoutLinks(issue: SundayLongIssue, dropped: DroppedLinks): SundayLongIssue {
  const hits = rejectedUrls(dropped.quickHits);
  const events = rejectedUrls(dropped.events);
  return {
    ...issue,
    quickHits: issue.quickHits.filter((hit) => !hits.has(hit.source.url)),
    events: issue.events.filter((event) => !events.has(event.url)),
  };
}

export function tooFewQuickHits(issue: SundayLongIssue): string | null {
  const kept = issue.quickHits.length;
  return kept < QUICK_HITS.min ? `${kept} quick hits are left; the issue needs at least ${QUICK_HITS.min}` : null;
}

function rejectedPart(reply: LongCheckReply): string | null {
  const parts: readonly (readonly [string, NoteVerdict])[] = [
    ['the lead', reply.lead],
    ['the rule and its drawing', reply.rule],
    ['the drill and its drawing', reply.drill],
  ];
  const rejected = parts.find(([, verdict]) => verdict.verdict === 'rejected');
  return rejected === undefined ? null : `the check rejected ${rejected[0]}: ${rejected[1].reason}`;
}

export function applyLongVerdicts(issue: SundayLongIssue, reply: LongCheckReply, dead: DroppedLinks): SundayLongIssue {
  const checked = withoutLinks(issue, { quickHits: [...dead.quickHits, ...reply.quickHits], events: [...dead.events, ...reply.events] });
  const failure = rejectedPart(reply) ?? tooFewQuickHits(checked);
  if (failure !== null) throw new Error(`${failure}, so the issue for ${issue.slug} is missing`);
  return checked;
}
