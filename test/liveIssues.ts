import { resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const REPO_ROOT: string = fileURLToPath(new URL('..', import.meta.url));
export const LIVE_ISSUES_FOLDER: string = resolve(REPO_ROOT, 'src/data/sunday');
export const LIVE_ISSUES_MODULE: string = `${LIVE_ISSUES_FOLDER}.ts`;
export const FROZEN_ISSUES_FOLDER = 'sunday/fixtures/issues';

export function isLiveIssuesPath(absolutePath: string): boolean {
  const path = absolutePath.toLowerCase();
  const folder = LIVE_ISSUES_FOLDER.toLowerCase();
  return path === folder || path.startsWith(`${folder}${sep}`) || path === LIVE_ISSUES_MODULE.toLowerCase();
}
