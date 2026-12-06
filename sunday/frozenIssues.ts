import { classicIssues, pagesFromFiles } from '../src/lib/sundayIssue.ts';
import type { SundayIssue, SundayPage } from '../src/types/sunday.ts';

export const FROZEN_ISSUE_FILES: Readonly<Record<string, string>> = import.meta.glob<string>('./fixtures/issues/*.json', {
  eager: true,
  query: '?raw',
  import: 'default',
});

export const FROZEN_PAGES: readonly SundayPage[] = pagesFromFiles(FROZEN_ISSUE_FILES);

export const FROZEN_ISSUES: readonly SundayIssue[] = classicIssues(FROZEN_PAGES);
