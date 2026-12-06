import { readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parsePage, sortedIssues } from '../src/lib/sundayIssue.ts';
import { runChecker, replyJson } from './checker.ts';
import { BUILD_TIMEOUT_MS, git, gh, run } from './exec.ts';
import { FACTORY_LABEL, fetchMain, issueBranch, openPull, remoteBranchSha } from './github.ts';
import { pullBody } from './pullBody.ts';
import { reviewIssueFile } from './rules.ts';
import { DEAD_LINK_STATUSES, pageStatus } from './site.ts';
import { SITE_REPO } from './sources.ts';
import { ISSUES_DIR, readCandidates, readCheckRecord, sha256, statePaths, writeJson } from './state.ts';
import type { CheckRecord, CheckReply, LinkVerdict } from './types.ts';
import { CORE_PARTS, applyVerdicts, eventUrls, parseVerdicts, quickHitUrls, withoutLinks } from './verdicts.ts';
import type { SundayLongIssue, SundayPage } from '../src/types/sunday.ts';

function earlierIssues(issueDate: string): readonly SundayPage[] {
  const file = `${issueDate}.json`;
  return sortedIssues(
    readdirSync(ISSUES_DIR)
      .filter((name) => name.endsWith('.json') && name !== file)
      .map((name) => parsePage(readFileSync(join(ISSUES_DIR, name), 'utf8'), name)),
  );
}

function changedFiles(): readonly string[] {
  fetchMain();
  const tracked = git(['diff', '--name-only', 'origin/main']);
  const untracked = git(['ls-files', '--others', '--exclude-standard']);
  return `${tracked}\n${untracked}`.split('\n').map((line) => line.trim()).filter((line) => line !== '');
}

export function validated(issueDate: string): SundayLongIssue {
  const paths = statePaths(issueDate);
  const json: unknown = JSON.parse(readFileSync(paths.issueFile, 'utf8'));
  const review = reviewIssueFile(json, { earlierIssues: earlierIssues(issueDate), candidates: readCandidates(paths.candidates) });
  const others = changedFiles().filter((file) => file !== paths.issueFile);
  const problems = [...review.problems, ...(others.length > 0 ? [`only ${paths.issueFile} may change; also changed: ${others.join(', ')}`] : [])];
  if (review.issue === null || problems.length > 0) throw new Error(`issue ${issueDate} breaks the rules:\n- ${problems.join('\n- ')}`);
  return review.issue;
}

export function commandValidate(issueDate: string): void {
  const issue = validated(issueDate);
  console.log(`issue ${issue.number} (${issue.slug}) follows the rules`);
}

async function deadLinks(urls: readonly string[]): Promise<readonly LinkVerdict[]> {
  const dead: LinkVerdict[] = [];
  for (const url of urls) {
    const status = await pageStatus(url);
    if (DEAD_LINK_STATUSES.has(status)) dead.push({ url, verdict: 'rejected', reason: `the link answered ${status}` });
  }
  return dead;
}

function withDead(checker: readonly LinkVerdict[], dead: readonly LinkVerdict[], urls: readonly string[]): readonly LinkVerdict[] {
  return [...dead.filter((verdict) => urls.includes(verdict.url)), ...checker];
}

function logReply(reply: CheckReply): void {
  for (const part of CORE_PARTS) console.log(`${reply[part].verdict} the ${part}: ${reply[part].reason}`);
  for (const verdict of [...reply.quickHits, ...reply.events]) console.log(`${verdict.verdict} ${verdict.url}: ${verdict.reason}`);
}

export async function commandCheck(issueDate: string): Promise<void> {
  const paths = statePaths(issueDate);
  rmSync(paths.check, { force: true });
  const issue = validated(issueDate);
  const coreDead = await deadLinks([issue.lead.source.url, issue.rule.source.url]);
  if (coreDead.length > 0) throw new Error(`the lead or rule link is dead: ${coreDead.map((verdict) => `${verdict.url} (${verdict.reason})`).join(', ')}`);
  const dead = await deadLinks([...quickHitUrls(issue), ...eventUrls(issue)]);
  const live = withoutLinks(issue, dead);
  const answer = parseVerdicts(replyJson(runChecker(live, readCandidates(paths.candidates))), live);
  const reply: CheckReply = {
    ...answer,
    quickHits: withDead(answer.quickHits, dead, quickHitUrls(issue)),
    events: withDead(answer.events, dead, eventUrls(issue)),
  };
  logReply(reply);
  const content = `${JSON.stringify(applyVerdicts(issue, reply), null, 2)}\n`;
  writeFileSync(paths.issueFile, content);
  validated(issueDate);
  const record: CheckRecord = { issueDate, issueHash: sha256(content), checkedAt: new Date().toISOString(), reply };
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
  const issue = validated(issueDate);
  run('npm', ['run', 'build'], BUILD_TIMEOUT_MS);
  const branch = issueBranch(issueDate);
  if (remoteBranchSha(branch) !== null) git(['push', '-q', 'origin', '--delete', branch]);
  git(['switch', '-c', branch]);
  git(['add', paths.issueFile]);
  git(['commit', '-q', '-m', `The Sunday post, issue ${issue.number}`]);
  git(['push', '-q', '-u', 'origin', `HEAD:refs/heads/${branch}`]);
  gh(['pr', 'create', '--repo', SITE_REPO, '--base', 'main', '--head', branch, '--label', FACTORY_LABEL, '--title', `The Sunday post, issue ${issue.number} (${issueDate})`, '--body', pullBody(issue, record)]);
}
