import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { isLongIssue, parsePage, sortedIssues } from '../src/lib/sundayIssue.ts';
import type { SundayIssue, SundayPage } from '../src/types/sunday.ts';

export const FROZEN_ISSUES_DIR: string = join('sunday', 'fixtures', 'issues');

export const FROZEN_PAGES: readonly SundayPage[] = sortedIssues(
  readdirSync(FROZEN_ISSUES_DIR)
    .filter((name) => name.endsWith('.json'))
    .map((name) => parsePage(readFileSync(join(FROZEN_ISSUES_DIR, name), 'utf8'), name)),
);

export const FROZEN_CLASSIC_ISSUES: readonly SundayIssue[] = FROZEN_PAGES.filter((page): page is SundayIssue => !isLongIssue(page));
