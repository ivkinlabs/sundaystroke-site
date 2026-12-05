import { readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseIssue, sortedIssues } from '../src/lib/sundayIssue.ts';
import { runChecker, replyJson } from './checker.ts';
import { BUILD_TIMEOUT_MS, git, gh, run } from './exec.ts';
import { FACTORY_LABEL, fetchMain, issueBranch, openPull, remoteBranchSha } from './github.ts';
import { pullBody } from './pullBody.ts';
import { issueProblems, shapeProblems } from './rules.ts';
import { DEAD_LINK_STATUSES, pageStatus } from './site.ts';
import { partUrls } from './parts.ts';
import { SITE_REPO } from './sources.ts';
import { ISSUES_DIR, readCandidates, readCheckRecord, sha256, statePaths, writeJson } from './state.ts';
import type { CheckRecord, IssueStage, ItemVerdict } from './types.ts';
import { applyVerdicts, parseVerdicts } from './verdicts.ts';
import type { SundayIssue, SundayLongIssue } from '../src/types/sunday.ts';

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

export function validated(issueDate: string, stage: IssueStage): SundayLongIssue {
  const paths = statePaths(issueDate);
  const json: unknown = JSON.parse(readFileSync(paths.issueFile, 'utf8'));
  const shape = shapeProblems(json);
  if (shape.length > 0) throw new Error(`issue ${issueDate} breaks the rules:\n- ${shape.join('\n- ')}`);
  const issues = localIssues();
  const issue = issues.find((candidate) => candidate.slug === issueDate);
  if (issue === undefined) throw new Error(`no issue file ${paths.issueFile}`);
  if (issue.format !== 'long') throw new Error(`${paths.issueFile} must be written in the long format ("format": "long")`);
  const problems = [...issueProblems(issue, {
    earlierIssues: issues.filter((earlier) => earlier.slug !== issueDate),
    candidates: readCandidates(paths.candidates),
    stage,
  })];
  const others = changedFiles().filter((file) => file !== paths.issueFile);
  if (others.length > 0) problems.push(`only ${paths.issueFile} may change; also changed: ${others.join(', ')}`);
  if (problems.length > 0) throw new Error(`issue ${issueDate} breaks the rules:\n- ${problems.join('\n- ')}`);
  return issue;
}

export function commandValidate(issueDate: string): void {
  const issue = validated(issueDate, 'draft');
  console.log(`issue ${issue.number} (${issue.slug}) follows the rules`);
}

async function deadLinks(issue: SundayLongIssue): Promise<readonly ItemVerdict[]> {
  const dead: ItemVerdict[] = [];
  for (const url of partUrls(issue)) {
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
  const issue = validated(issueDate, 'draft');
  rmSync(paths.check, { force: true });
  rmSync(paths.checked, { force: true });
  const dead = await deadLinks(issue);
  const live = applyVerdicts(issue, dead).issue;
  const checker = parseVerdicts(replyJson(runChecker(live, readCandidates(paths.candidates))), live);
  const verdicts = combined(checker, dead);
  for (const verdict of verdicts) console.log(`${verdict.verdict} ${verdict.sourceUrl}: ${verdict.reason}`);
  const checked = applyVerdicts(issue, verdicts);
  const content = `${JSON.stringify(checked.issue, null, 2)}\n`;
  writeFileSync(paths.issueFile, content);
  validated(issueDate, 'checked');
  const record: CheckRecord = { issueDate, issueHash: sha256(content), checkedAt: new Date().toISOString(), verdicts };
  writeFileSync(paths.checked, content);
  writeJson(paths.check, record);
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
  const issue = validated(issueDate, 'checked');
  run('npm', ['run', 'build'], BUILD_TIMEOUT_MS);
  const branch = issueBranch(issueDate);
  if (remoteBranchSha(branch) !== null) git(['push', '-q', 'origin', '--delete', branch]);
  git(['switch', '-c', branch]);
  git(['add', paths.issueFile]);
  git(['commit', '-q', '-m', `The Sunday post, issue ${issue.number}`]);
  git(['push', '-q', '-u', 'origin', `HEAD:refs/heads/${branch}`]);
  gh(['pr', 'create', '--repo', SITE_REPO, '--base', 'main', '--head', branch, '--label', FACTORY_LABEL, '--title', `The Sunday post, issue ${issue.number} (${issueDate})`, '--body', pullBody(issue, record)]);
}
