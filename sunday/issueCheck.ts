import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { runChecker, replyJson } from './checker.ts';
import { BUILD_TIMEOUT_MS, git, gh, run } from './exec.ts';
import { FACTORY_LABEL, fetchMain, issueBranch, openPull, remoteBranchSha } from './github.ts';
import { reviewLongIssueFile } from './longRules.ts';
import { applyLongVerdicts, eventUrls, parseLongVerdicts, quickHitUrls, tooFewQuickHits, withoutLinks } from './longVerdicts.ts';
import type { DroppedLinks } from './longVerdicts.ts';
import { longPullBody, pullBody } from './pullBody.ts';
import { issueFileProblems } from './rules.ts';
import { DEAD_LINK_STATUSES, pageStatus } from './site.ts';
import { MIN_CHECKED_ITEMS, MIN_DRAFT_ITEMS, SITE_REPO } from './sources.ts';
import { ISSUES_DIR, readCandidates, readCheckRecord, readLongCheckRecord, sha256, statePaths, writeJson } from './state.ts';
import type { CheckRecord, CheckedHash, ItemVerdict, LongCheckRecord } from './types.ts';
import { applyVerdicts, confirmsNothing, itemUrls, parseVerdicts, withoutItems } from './verdicts.ts';
import { isRecord } from '../src/lib/guards.ts';
import { parseIssue, parsePage, sortedIssues } from '../src/lib/sundayIssue.ts';
import type { SundayIssue, SundayLongIssue, SundayPage } from '../src/types/sunday.ts';

interface IssueDraft {
  file: string;
  json: unknown;
  earlierIssues: readonly SundayPage[];
}

function earlierPages(draftName: string): readonly SundayPage[] {
  return sortedIssues(
    readdirSync(ISSUES_DIR)
      .filter((name) => name.endsWith('.json') && name !== draftName)
      .map((name) => parsePage(readFileSync(join(ISSUES_DIR, name), 'utf8'), name)),
  );
}

function changedFiles(): readonly string[] {
  fetchMain();
  const tracked = git(['diff', '--name-only', 'origin/main']);
  const untracked = git(['ls-files', '--others', '--exclude-standard']);
  return `${tracked}\n${untracked}`.split('\n').map((line) => line.trim()).filter((line) => line !== '');
}

function readDraft(issueDate: string): IssueDraft {
  const file = statePaths(issueDate).issueFile;
  if (!existsSync(file)) throw new Error(`no issue file ${file}`);
  const json: unknown = JSON.parse(readFileSync(file, 'utf8'));
  return { file, json, earlierIssues: earlierPages(basename(file)) };
}

function isLongDraft(draft: IssueDraft): boolean {
  return isRecord(draft.json) && draft.json.format === 'long';
}

export function isLongIssueFile(issueDate: string): boolean {
  return isLongDraft(readDraft(issueDate));
}

function failOnProblems(issueDate: string, draft: IssueDraft, found: readonly string[]): void {
  const others = changedFiles().filter((file) => file !== draft.file);
  const problems = others.length > 0 ? [...found, `only ${draft.file} may change; also changed: ${others.join(', ')}`] : found;
  if (problems.length > 0) throw new Error(`issue ${issueDate} breaks the rules:\n- ${problems.join('\n- ')}`);
}

function validatedLong(issueDate: string, draft: IssueDraft): SundayLongIssue {
  const candidates = readCandidates(statePaths(issueDate).candidates);
  const review = reviewLongIssueFile(draft.json, { earlierIssues: draft.earlierIssues, candidates });
  failOnProblems(issueDate, draft, review.problems);
  if (review.issue === null) throw new Error(`issue ${issueDate} is not a long issue`);
  return review.issue;
}

function validatedClassic(issueDate: string, draft: IssueDraft, minItems: number): SundayIssue {
  if (isLongDraft(draft)) throw new Error(`the issue for ${issueDate} is a long issue, not one with story sections`);
  const issue = parseIssue(readFileSync(draft.file, 'utf8'), draft.file);
  const problems = issueFileProblems(draft.json, issue, {
    earlierIssues: draft.earlierIssues,
    candidates: readCandidates(statePaths(issueDate).candidates),
    minItems,
  });
  failOnProblems(issueDate, draft, problems);
  return issue;
}

export function validated(issueDate: string, minItems: number): SundayIssue {
  return validatedClassic(issueDate, readDraft(issueDate), minItems);
}

export function validatedLongIssue(issueDate: string): SundayLongIssue {
  return validatedLong(issueDate, readDraft(issueDate));
}

export function commandValidate(issueDate: string): void {
  const draft = readDraft(issueDate);
  const issue = isLongDraft(draft) ? validatedLong(issueDate, draft) : validatedClassic(issueDate, draft, MIN_DRAFT_ITEMS);
  console.log(`issue ${issue.number} (${issue.slug}) follows the rules`);
}

async function deadLinks(urls: readonly string[]): Promise<readonly ItemVerdict[]> {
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

function printVerdicts(verdicts: readonly ItemVerdict[]): void {
  for (const verdict of verdicts) console.log(`${verdict.verdict} ${verdict.sourceUrl}: ${verdict.reason}`);
}

async function deadDrops(issue: SundayLongIssue): Promise<DroppedLinks> {
  return { quickHits: await deadLinks(quickHitUrls(issue)), events: await deadLinks(eventUrls(issue)) };
}

async function checkLong(issueDate: string): Promise<void> {
  const paths = statePaths(issueDate);
  rmSync(paths.check, { force: true });
  const issue = validatedLongIssue(issueDate);
  const deadParts = await deadLinks([issue.lead.source.url, issue.rule.source.url]);
  if (deadParts.length > 0) throw new Error(`the issue for ${issueDate} is missing: ${deadParts.map((verdict) => `${verdict.sourceUrl} ${verdict.reason}`).join('; ')}`);
  const dead = await deadDrops(issue);
  const live = withoutLinks(issue, dead);
  const tooFew = tooFewQuickHits(live);
  if (tooFew !== null) throw new Error(`after dead links ${tooFew}, so the issue for ${issueDate} is missing`);
  const reply = parseLongVerdicts(replyJson(runChecker(live, readCandidates(paths.candidates))), live);
  const links = [...dead.quickHits, ...reply.quickHits, ...dead.events, ...reply.events];
  console.log(`${reply.lead.verdict} the lead: ${reply.lead.reason}`);
  console.log(`${reply.rule.verdict} the rule and its drawing: ${reply.rule.reason}`);
  console.log(`${reply.drill.verdict} the drill and its drawing: ${reply.drill.reason}`);
  printVerdicts(links);
  const checked = applyLongVerdicts(issue, reply, dead);
  const content = `${JSON.stringify(checked, null, 2)}\n`;
  writeFileSync(paths.issueFile, content);
  validatedLongIssue(issueDate);
  const record: LongCheckRecord = { issueDate, issueHash: sha256(content), checkedAt: new Date().toISOString(), lead: reply.lead, rule: reply.rule, drill: reply.drill, links };
  writeFileSync(paths.checked, content);
  writeJson(paths.check, record);
}

export async function commandCheck(issueDate: string): Promise<void> {
  if (isLongIssueFile(issueDate)) {
    await checkLong(issueDate);
    return;
  }
  const paths = statePaths(issueDate);
  const issue = validated(issueDate, MIN_DRAFT_ITEMS);
  const dead = await deadLinks(itemUrls(issue));
  const live = withoutItems(issue, dead);
  const check = live.sections.length === 0 ? null : parseVerdicts(replyJson(runChecker(live, readCandidates(paths.candidates))), live);
  const verdicts = combined(check?.verdicts ?? [], dead);
  printVerdicts(verdicts);
  if (check === null || confirmsNothing(verdicts)) {
    rmSync(paths.check, { force: true });
    throw new Error(`the check confirmed no item, so the issue for ${issueDate} is missing`);
  }
  console.log(`${check.editorNote.verdict} the editor's note: ${check.editorNote.reason}`);
  if (check.editorNote.verdict === 'rejected') throw new Error(`the check rejected the editor's note: ${check.editorNote.reason}`);
  const checked = applyVerdicts(issue, verdicts);
  const content = `${JSON.stringify(checked.issue, null, 2)}\n`;
  writeFileSync(paths.issueFile, content);
  validated(issueDate, MIN_CHECKED_ITEMS);
  const record: CheckRecord = { issueDate, issueHash: sha256(content), checkedAt: new Date().toISOString(), verdicts };
  writeFileSync(paths.checked, content);
  writeJson(paths.check, record);
}

function assertUnchangedSinceCheck(issueDate: string, content: string, record: CheckedHash): void {
  if (record.issueDate !== issueDate || record.issueHash !== sha256(content)) {
    throw new Error(`the issue for ${issueDate} changed after its source check`);
  }
}

interface PullText {
  number: number;
  body: string;
}

function isLongContent(content: string): boolean {
  const json: unknown = JSON.parse(content);
  return isRecord(json) && json.format === 'long';
}

function checkedPull(issueDate: string, content: string): PullText {
  const paths = statePaths(issueDate);
  if (isLongContent(content)) {
    const record = readLongCheckRecord(paths.check);
    assertUnchangedSinceCheck(issueDate, content, record);
    writeFileSync(paths.issueFile, content);
    const issue = validatedLongIssue(issueDate);
    return { number: issue.number, body: longPullBody(issue, record) };
  }
  const record = readCheckRecord(paths.check);
  assertUnchangedSinceCheck(issueDate, content, record);
  writeFileSync(paths.issueFile, content);
  const issue = validated(issueDate, MIN_CHECKED_ITEMS);
  return { number: issue.number, body: pullBody(issue, record) };
}

export function commandOpenPull(issueDate: string): void {
  const paths = statePaths(issueDate);
  if (openPull(issueDate) !== null) {
    console.log(`a pull request for ${issueBranch(issueDate)} is already open`);
    return;
  }
  const pull = checkedPull(issueDate, readFileSync(paths.checked, 'utf8'));
  run('npm', ['run', 'build'], BUILD_TIMEOUT_MS);
  const branch = issueBranch(issueDate);
  if (remoteBranchSha(branch) !== null) git(['push', '-q', 'origin', '--delete', branch]);
  git(['switch', '-c', branch]);
  git(['add', paths.issueFile]);
  git(['commit', '-q', '-m', `The Sunday post, issue ${pull.number}`]);
  git(['push', '-q', '-u', 'origin', `HEAD:refs/heads/${branch}`]);
  gh(['pr', 'create', '--repo', SITE_REPO, '--base', 'main', '--head', branch, '--label', FACTORY_LABEL, '--title', `The Sunday post, issue ${pull.number} (${issueDate})`, '--body', pull.body]);
}
