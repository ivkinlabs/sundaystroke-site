import { classicIssues, pagesFromFiles } from '../lib/sundayIssue.ts';
import type { SundayIssue, SundayPage } from '../types/sunday.ts';

const ISSUE_FILES: Readonly<Record<string, string>> = import.meta.glob<string>('./sunday/*.json', {
  eager: true,
  query: '?raw',
  import: 'default',
});

export const SUNDAY_PAGES: readonly SundayPage[] = pagesFromFiles(ISSUE_FILES);

export const SUNDAY_ISSUES: readonly SundayIssue[] = classicIssues(SUNDAY_PAGES);
