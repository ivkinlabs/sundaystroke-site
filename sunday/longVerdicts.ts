import { hasExactKeys, hasStrings, isRecord } from '../src/lib/guards.ts';
import { QUICK_HITS } from '../src/lib/sundayIssue.ts';
import type { ItemVerdict, LongCheckReply, NoteVerdict, VerdictKind } from './types.ts';
import type { SundayLongIssue } from '../src/types/sunday.ts';

export interface LongVerdicts {
  issue: SundayLongIssue;
  verdicts: readonly ItemVerdict[];
}

const PART_KEYS: readonly string[] = ['verdict', 'reason'];
const ITEM_KEYS: readonly string[] = ['sourceUrl', 'verdict', 'reason'];
const REPLY_KEYS: readonly string[] = ['issueDate', 'lead', 'rule', 'drill', 'quickHits', 'events'];
const REPLY_SHAPE: string =
  'the check must answer { issueDate, lead, rule, drill: { verdict, reason }, quickHits, events: [{ sourceUrl, verdict, reason }] }';

function isVerdictKind(value: unknown): value is VerdictKind {
  return value === 'confirmed' || value === 'rejected';
}

function isPartVerdict(value: unknown): value is NoteVerdict {
  return isRecord(value) && hasExactKeys(value, PART_KEYS) && hasStrings(value, PART_KEYS) && isVerdictKind(value.verdict);
}

function isItemVerdict(value: unknown): value is ItemVerdict {
  return isRecord(value) && hasExactKeys(value, ITEM_KEYS) && hasStrings(value, ITEM_KEYS) && isVerdictKind(value.verdict);
}

function isItemVerdicts(value: unknown): value is readonly ItemVerdict[] {
  return Array.isArray(value) && value.every(isItemVerdict);
}

function oneEach(answered: readonly ItemVerdict[], urls: readonly string[], kind: string): void {
  const given = answered.map((verdict) => verdict.sourceUrl);
  const twice = given.filter((url, at) => given.indexOf(url) !== at);
  const missing = urls.filter((url) => !given.includes(url));
  const extra = given.filter((url) => !urls.includes(url));
  if (twice.length > 0) throw new Error(`the check answered twice for the ${kind} ${twice.join(', ')}`);
  if (missing.length > 0) throw new Error(`the check gave no verdict for the ${kind} ${missing.join(', ')}`);
  if (extra.length > 0) throw new Error(`the check answered for ${kind}s the issue doesn't have: ${extra.join(', ')}`);
}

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
    !isPartVerdict(value.lead) ||
    !isPartVerdict(value.rule) ||
    !isPartVerdict(value.drill) ||
    !isItemVerdicts(value.quickHits) ||
    !isItemVerdicts(value.events)
  ) {
    throw new Error(REPLY_SHAPE);
  }
  if (value.issueDate !== issue.slug) throw new Error(`the check answered for ${String(value.issueDate)}, not ${issue.slug}`);
  oneEach(value.quickHits, quickHitUrls(issue), 'quick hit');
  oneEach(value.events, eventUrls(issue), 'event');
  return { lead: value.lead, rule: value.rule, drill: value.drill, quickHits: value.quickHits, events: value.events };
}

export function withoutLinks(issue: SundayLongIssue, dropped: readonly ItemVerdict[]): SundayLongIssue {
  const urls = new Set(dropped.filter((verdict) => verdict.verdict === 'rejected').map((verdict) => verdict.sourceUrl));
  return {
    ...issue,
    quickHits: issue.quickHits.filter((hit) => !urls.has(hit.source.url)),
    events: issue.events.filter((event) => !urls.has(event.url)),
  };
}

function partFailure(reply: LongCheckReply, keptHits: number): string | null {
  const parts: readonly [string, NoteVerdict][] = [
    ['the lead', reply.lead],
    ['the rule and its drawing', reply.rule],
    ['the drill and its drawing', reply.drill],
  ];
  const rejected = parts.find(([, verdict]) => verdict.verdict === 'rejected');
  if (rejected !== undefined) return `the check rejected ${rejected[0]}: ${rejected[1].reason}`;
  if (keptHits < QUICK_HITS.min) return `the check kept ${keptHits} quick hits; the issue needs at least ${QUICK_HITS.min}`;
  return null;
}

export function applyLongVerdicts(issue: SundayLongIssue, reply: LongCheckReply, dead: readonly ItemVerdict[]): LongVerdicts {
  const links = [...dead, ...reply.quickHits, ...reply.events];
  const checked = withoutLinks(issue, links);
  const failure = partFailure(reply, checked.quickHits.length);
  if (failure !== null) throw new Error(`${failure}, so the issue for ${issue.slug} is missing`);
  const verdicts: readonly ItemVerdict[] = [
    { sourceUrl: issue.lead.source.url, ...reply.lead },
    { sourceUrl: issue.rule.source.url, ...reply.rule },
    ...links,
  ];
  return { issue: checked, verdicts };
}
