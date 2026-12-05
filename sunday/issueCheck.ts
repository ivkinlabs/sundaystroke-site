import { readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseIssue, sortedIssues } from '../src/lib/sundayIssue.ts';
import { runChecker, replyJson } from './checker.ts';
import { BUILD_TIMEOUT_MS, git, gh, run } from './exec.ts';
import { FACTORY_LABEL, fetchMain, issueBranch, openPull, remoteBranchSha } from './github.ts';
import { pullBody } from './pullBody.ts';
import { issueFileProblems } from './rules.ts';
import { DEAD_LINK_STATUSES, pageStatus } from './site.ts';
import { MIN_CHECKED_ITEMS, MIN_DRAFT_ITEMS, SITE_REPO } from './sources.ts';
import { ISSUES_DIR, readCandidates, readCheckRecord, sha256, statePaths, writeJson } from './state.ts';
import type { CheckRecord, ItemVerdict } from './types.ts';
import { applyVerdicts, confirmsNothing, eventUrls, itemUrls, parseVerdicts, withoutItems } from './verdicts.ts';
import type { SundayIssue } from '../src/types/sunday.ts';

function localIssues(): readonly SundayIssue[] {
  return sortedIssues(
    readdirSync(ISSUES_DIR)
      .filter((name) => name.endsWith('.json'))
      .map((name) => parseIssue(readFileSync(join(ISSUES_DIR, name), 'utf8'), name)),
  );
}

function changedFiles(): readonly string[] {
  fetchMain();
  const tracked = git(['diff', '--name-only', 'origin/main']);
  const untracked = git(['ls-files', '--others', '--exclude-standard']);
  return `${tracked}\n${untracked}`.split('\n').map((line) => line.trim()).filter((line) => line !== '');
}

export function validated(issueDate: string, minItems: number): SundayIssue {
  const paths = statePaths(issueDate);
  const issues = localIssues();
  const issue = issues.find((candidate) => candidate.slug === issueDate);
  if (issue === undefined) throw new Error(`no issue file ${paths.issueFile}`);
  const json: unknown = JSON.parse(readFileSync(paths.issueFile, 'utf8'));
  const problems = [...issueFileProblems(json, issue, {
    earlierIssues: issues.filter((earlier) => earlier.slug !== issueDate),
    candidates: readCandidates(paths.candidates),
    minItems,
  })];
  const others = changedFiles().filter((file) => file !== paths.issueFile);
  if (others.length > 0) problems.push(`only ${paths.issueFile} may change; also changed: ${others.join(', ')}`);
  if (problems.length > 0) throw new Error(`issue ${issueDate} breaks the rules:\n- ${problems.join('\n- ')}`);
  return issue;
}

export function commandValidate(issueDate: string): void {
  const issue = validated(issueDate, MIN_DRAFT_ITEMS);
  console.log(`issue ${issue.number} (${issue.slug}) follows the rules`);
}

async function deadLinks(issue: SundayIssue): Promise<readonly ItemVerdict[]> {
  return deadAmong(itemUrls(issue));
}

async function deadEventLinks(issue: SundayIssue): Promise<readonly ItemVerdict[]> {
  return deadAmong(eventUrls(issue));
}

async function deadAmong(urls: readonly string[]): Promise<readonly ItemVerdict[]> {
  const dead: ItemVerdict[] = [];
  for (const url of urls) {
    const status = await pageStatus(url);
    if (DEAD_LINK_STATUSES.has(status)) dead.push({ sourceUrl: url, verdict: 'rejected', reason: `the link answered ${status}` });
  }
  return dead;
}

function combined(checker: readonly ItemVerdict[], dead: readonly ItemVerdict[]): readonly ItemVerdict[] {
  const deadUrls = new Set(dead.map((verdict) => verdict.sourceUrl));
  return [...dead, ...checker.filter((verdict) => !deadUrls.has(verdict.sourceUrl))];
}

export async function commandCheck(issueDate: string): Promise<void> {
  const paths = statePaths(issueDate);
  const issue = validated(issueDate, MIN_DRAFT_ITEMS);
  const deadEvents = await deadEventLinks(issue);
  if (deadEvents.length > 0) throw new Error(`fix the This week box; its links are dead: ${deadEvents.map((verdict) => `${verdict.sourceUrl} (${verdict.reason})`).join(', ')}`);
  const dead = await deadLinks(issue);
  const live = withoutItems(issue, dead);
  const check = itemUrls(live).length === 0 ? null : parseVerdicts(replyJson(runChecker(live, readCandidates(paths.candidates))), live);
  const verdicts = combined(check?.verdicts ?? [], dead);
  for (const verdict of verdicts) console.log(`${verdict.verdict} ${verdict.sourceUrl}: ${verdict.reason}`);
  if (check === null || confirmsNothing(verdicts)) {
    const empty: CheckRecord = { issueDate, issueHash: sha256(readFileSync(paths.issueFile, 'utf8')), checkedAt: new Date().toISOString(), verdicts };
    rmSync(paths.check, { force: true });
    writeJson(paths.confirmedNothing, empty);
    console.log(`the check confirmed no item, so there is no issue for ${issueDate}`);
    return;
  }
  console.log(`${check.editorNote.verdict} the editor's note: ${check.editorNote.reason}`);
  console.log(`${check.thisWeek.verdict} the This week box: ${check.thisWeek.reason}`);
  if (check.editorNote.verdict === 'rejected') throw new Error(`the check rejected the editor's note: ${check.editorNote.reason}`);
  if (check.thisWeek.verdict === 'rejected') throw new Error(`the check rejected the This week box: ${check.thisWeek.reason}`);
  const checked = applyVerdicts(issue, verdicts);
  const content = `${JSON.stringify(checked.issue, null, 2)}\n`;
  writeFileSync(paths.issueFile, content);
  validated(issueDate, MIN_CHECKED_ITEMS);
  const record: CheckRecord = { issueDate, issueHash: sha256(content), checkedAt: new Date().toISOString(), verdicts };
  writeFileSync(paths.checked, content);
  writeJson(paths.check, record);
  rmSync(paths.confirmedNothing, { force: true });
}

function checkedContent(issueDate: string, content: string): CheckRecord {
  const record = readCheckRecord(statePaths(issueDate).check);
  if (record.issueDate !== issueDate || record.issueHash !== sha256(content)) {
    throw new Error(`the issue for ${issueDate} changed after its source check`);
  }
  return record;
}

export function commandOpenPull(issueDate: string): void {
  const paths = statePaths(issueDate);
  if (openPull(issueDate) !== null) {
    console.log(`a pull request for ${issueBranch(issueDate)} is already open`);
    return;
  }
  const content = readFileSync(paths.checked, 'utf8');
  const record = checkedContent(issueDate, content);
  writeFileSync(paths.issueFile, content);
  const issue = validated(issueDate, MIN_CHECKED_ITEMS);
  run('npm', ['run', 'build'], BUILD_TIMEOUT_MS);
  const branch = issueBranch(issueDate);
  if (remoteBranchSha(branch) !== null) git(['push', '-q', 'origin', '--delete', branch]);
  git(['switch', '-c', branch]);
  git(['add', paths.issueFile]);
  git(['commit', '-q', '-m', `The Sunday post, issue ${issue.number}`]);
  git(['push', '-q', '-u', 'origin', `HEAD:refs/heads/${branch}`]);
  gh(['pr', 'create', '--repo', SITE_REPO, '--base', 'main', '--head', branch, '--label', FACTORY_LABEL, '--title', `The Sunday post, issue ${issue.number} (${issueDate})`, '--body', pullBody(issue, record)]);
}
