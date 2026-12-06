import { isLongIssue, parseEdition } from '../lib/sundayEdition.ts';
import { sortedIssues } from '../lib/sundayIssue.ts';
import type { SundayEdition, SundayIssue } from '../types/sunday.ts';

const ISSUE_FILES: Readonly<Record<string, string>> = import.meta.glob<string>('./sunday/*.json', {
  eager: true,
  query: '?raw',
  import: 'default',
});

export const SUNDAY_EDITIONS: readonly SundayEdition[] = sortedIssues(
  Object.entries(ISSUE_FILES).map(([path, json]) => parseEdition(json, path)),
);

export const SUNDAY_STORY_ISSUES: readonly SundayIssue[] = SUNDAY_EDITIONS.filter((edition): edition is SundayIssue => !isLongIssue(edition));
