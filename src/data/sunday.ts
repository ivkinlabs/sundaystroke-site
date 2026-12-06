import { isLongIssue, parsePage, sortedIssues } from '../lib/sundayIssue.ts';
import type { SundayIssue, SundayPage } from '../types/sunday.ts';

const ISSUE_FILES: Readonly<Record<string, string>> = import.meta.glob<string>('./sunday/*.json', {
  eager: true,
  query: '?raw',
  import: 'default',
});

export const SUNDAY_PAGES: readonly SundayPage[] = sortedIssues(
  Object.entries(ISSUE_FILES).map(([path, json]) => parsePage(json, path)),
);

export const SUNDAY_ISSUES: readonly SundayIssue[] = SUNDAY_PAGES.filter((page): page is SundayIssue => !isLongIssue(page));
