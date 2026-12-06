import { hasExactKeys, hasStrings, isRecord } from '../src/lib/guards.ts';
import { QUICK_HITS } from '../src/lib/sundayIssue.ts';
import type { CheckReply, LinkVerdict, PartVerdict } from './types.ts';
import type { SundayLongIssue } from '../src/types/sunday.ts';

type CorePart = 'lead' | 'rule' | 'drill';

export const CORE_PARTS: readonly CorePart[] = ['lead', 'rule', 'drill'];

const PART_KEYS: readonly string[] = ['verdict', 'reason'];
const LINK_KEYS: readonly string[] = ['url', 'verdict', 'reason'];
const REPLY_KEYS: readonly string[] = ['lead', 'rule', 'drill', 'quickHits', 'events'];
const REPLY_SHAPE: string =
  'the check must answer { issueDate, lead, rule, drill: { verdict, reason }, quickHits, events: [{ url, verdict, reason }] }';

function isVerdictKind(value: unknown): boolean {
  return value === 'confirmed' || value === 'rejected';
}

function isPartVerdict(value: unknown): value is PartVerdict {
  return isRecord(value) && hasExactKeys(value, PART_KEYS) && hasStrings(value, PART_KEYS) && isVerdictKind(value.verdict);
}

function isLinkVerdict(value: unknown): value is LinkVerdict {
  return isRecord(value) && hasExactKeys(value, LINK_KEYS) && hasStrings(value, LINK_KEYS) && isVerdictKind(value.verdict);
}

function isLinkVerdicts(value: unknown): value is readonly LinkVerdict[] {
  return Array.isArray(value) && value.every(isLinkVerdict);
}

export function isCheckReply(value: unknown): value is CheckReply {
  return (
    isRecord(value) &&
    hasExactKeys(value, REPLY_KEYS) &&
    CORE_PARTS.every((part) => isPartVerdict(value[part])) &&
    isLinkVerdicts(value.quickHits) &&
    isLinkVerdicts(value.events)
  );
}

export function quickHitUrls(issue: SundayLongIssue): readonly string[] {
  return issue.quickHits.map((hit) => hit.source.url);
}

export function eventUrls(issue: SundayLongIssue): readonly string[] {
  return issue.events.map((event) => event.url);
}

function coverageProblems(what: string, verdicts: readonly LinkVerdict[], urls: readonly string[]): string[] {
  const answered = verdicts.map((verdict) => verdict.url);
  const duplicates = answered.filter((url, at) => answered.indexOf(url) !== at);
  const missing = urls.filter((url) => !answered.includes(url));
  const extra = answered.filter((url) => !urls.includes(url));
  return [
    ...(duplicates.length > 0 ? [`the check answered twice for the ${what} ${duplicates.join(', ')}`] : []),
    ...(missing.length > 0 ? [`the check gave no verdict for the ${what} ${missing.join(', ')}`] : []),
    ...(extra.length > 0 ? [`the check answered for a ${what} the issue doesn't have: ${extra.join(', ')}`] : []),
  ];
}

export function parseVerdicts(json: string, issue: SundayLongIssue): CheckReply {
  const value: unknown = JSON.parse(json);
  if (!isRecord(value)) throw new Error(REPLY_SHAPE);
  const { issueDate, ...reply } = value;
  if (!isCheckReply(reply)) throw new Error(REPLY_SHAPE);
  if (issueDate !== issue.slug) throw new Error(`the check answered for ${String(issueDate)}, not ${issue.slug}`);
  const problems = [...coverageProblems('quick hit', reply.quickHits, quickHitUrls(issue)), ...coverageProblems('event', reply.events, eventUrls(issue))];
  if (problems.length > 0) throw new Error(problems.join('; '));
  return reply;
}

export function withoutLinks(issue: SundayLongIssue, verdicts: readonly LinkVerdict[]): SundayLongIssue {
  const dropped = new Set(verdicts.filter((verdict) => verdict.verdict === 'rejected').map((verdict) => verdict.url));
  return {
    ...issue,
    quickHits: issue.quickHits.filter((hit) => !dropped.has(hit.source.url)),
    events: issue.events.filter((event) => !dropped.has(event.url)),
  };
}

export function applyVerdicts(issue: SundayLongIssue, reply: CheckReply): SundayLongIssue {
  const rejectedPart = CORE_PARTS.find((part) => reply[part].verdict === 'rejected');
  if (rejectedPart !== undefined) throw new Error(`the check rejected the ${rejectedPart}: ${reply[rejectedPart].reason}`);
  const checked = withoutLinks(issue, [...reply.quickHits, ...reply.events]);
  if (checked.quickHits.length < QUICK_HITS.min) {
    throw new Error(`the check kept ${checked.quickHits.length} quick hits; the issue needs at least ${QUICK_HITS.min}`);
  }
  return checked;
}
