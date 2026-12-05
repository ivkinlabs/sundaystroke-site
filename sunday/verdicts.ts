import { hasExactKeys, hasStrings, isRecord } from '../src/lib/guards.ts';
import { issueParts, partUrls } from './parts.ts';
import type { ItemVerdict } from './types.ts';
import type { SundayLongIssue } from '../src/types/sunday.ts';

export interface CheckedIssue {
  issue: SundayLongIssue;
  rejected: readonly ItemVerdict[];
}

const VERDICT_KEYS: readonly string[] = ['sourceUrl', 'verdict', 'reason'];
const FILE_KEYS: readonly string[] = ['issueDate', 'verdicts'];

function isVerdict(value: unknown): value is ItemVerdict {
  return (
    isRecord(value) &&
    hasExactKeys(value, VERDICT_KEYS) &&
    hasStrings(value, VERDICT_KEYS) &&
    (value.verdict === 'confirmed' || value.verdict === 'rejected')
  );
}

export function parseVerdicts(json: string, issue: SundayLongIssue): readonly ItemVerdict[] {
  const value: unknown = JSON.parse(json);
  if (!isRecord(value) || !hasExactKeys(value, FILE_KEYS) || !Array.isArray(value.verdicts) || !value.verdicts.every(isVerdict)) {
    throw new Error('the check must answer { issueDate, verdicts: [{ sourceUrl, verdict, reason }] }');
  }
  if (value.issueDate !== issue.slug) throw new Error(`the check answered for ${String(value.issueDate)}, not ${issue.slug}`);
  const verdicts: readonly ItemVerdict[] = value.verdicts;
  const urls = partUrls(issue);
  const answered = verdicts.map((verdict) => verdict.sourceUrl);
  const duplicates = answered.filter((url, at) => answered.indexOf(url) !== at);
  const missing = urls.filter((url) => !answered.includes(url));
  const extra = answered.filter((url) => !urls.includes(url));
  if (duplicates.length > 0) throw new Error(`the check answered twice for ${duplicates.join(', ')}`);
  if (missing.length > 0) throw new Error(`the check gave no verdict for ${missing.join(', ')}`);
  if (extra.length > 0) throw new Error(`the check answered for parts the issue doesn't have: ${extra.join(', ')}`);
  return verdicts;
}

export function applyVerdicts(issue: SundayLongIssue, verdicts: readonly ItemVerdict[]): CheckedIssue {
  const rejected = verdicts.filter((verdict) => verdict.verdict === 'rejected');
  const dropped = new Set(rejected.map((verdict) => verdict.sourceUrl));
  for (const part of issueParts(issue)) {
    const verdict = rejected.find((candidate) => candidate.sourceUrl === part.sourceUrl);
    if (part.kind !== 'quick hit' && verdict !== undefined) throw new Error(`the check rejected the ${part.kind}, so the issue can't go out: ${verdict.reason}`);
  }
  return { issue: { ...issue, quickHits: issue.quickHits.filter((hit) => !dropped.has(hit.sourceUrl)) }, rejected };
}
