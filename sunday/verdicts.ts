import { hasExactKeys, isRecord } from '../src/lib/guards.ts';
import type { CheckReply, ItemVerdict } from './types.ts';
import { isItemVerdicts, isNoteVerdict, requireOneVerdictEach } from './verdictGuards.ts';
import type { SundayIssue } from '../src/types/sunday.ts';

export interface CheckedIssue {
  issue: SundayIssue;
  rejected: readonly ItemVerdict[];
}

const FILE_KEYS: readonly string[] = ['issueDate', 'editorNote', 'verdicts'];

export function itemUrls(issue: SundayIssue): readonly string[] {
  return issue.sections.flatMap((section) => section.items.map((item) => item.sourceUrl));
}

export function parseVerdicts(json: string, issue: SundayIssue): CheckReply {
  const value: unknown = JSON.parse(json);
  if (!isRecord(value) || !hasExactKeys(value, FILE_KEYS) || !isNoteVerdict(value.editorNote) || !isItemVerdicts(value.verdicts)) {
    throw new Error('the check must answer { issueDate, editorNote: { verdict, reason }, verdicts: [{ sourceUrl, verdict, reason }] }');
  }
  if (value.issueDate !== issue.slug) throw new Error(`the check answered for ${String(value.issueDate)}, not ${issue.slug}`);
  const verdicts: readonly ItemVerdict[] = value.verdicts;
  requireOneVerdictEach(verdicts, itemUrls(issue), 'item');
  return { editorNote: value.editorNote, verdicts };
}

export function confirmsNothing(verdicts: readonly ItemVerdict[]): boolean {
  return verdicts.every((verdict) => verdict.verdict === 'rejected');
}

export function withoutItems(issue: SundayIssue, verdicts: readonly ItemVerdict[]): SundayIssue {
  const dropped = new Set(verdicts.map((verdict) => verdict.sourceUrl));
  const sections = issue.sections
    .map((section) => ({ ...section, items: section.items.filter((item) => !dropped.has(item.sourceUrl)) }))
    .filter((section) => section.items.length > 0);
  return { ...issue, sections };
}

export function applyVerdicts(issue: SundayIssue, verdicts: readonly ItemVerdict[]): CheckedIssue {
  const rejected = verdicts.filter((verdict) => verdict.verdict === 'rejected');
  const { sections } = withoutItems(issue, rejected);
  if (sections.length === 0) throw new Error('the check confirmed no item, so there is no issue this week');
  return { issue: { ...issue, sections }, rejected };
}
