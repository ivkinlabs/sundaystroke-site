import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { run } from './exec.ts';
import { CHECKER_MODEL } from './sources.ts';
import type { CandidateFile } from './types.ts';
import { isLongIssue } from '../src/lib/sundayIssue.ts';
import type { SundayPage } from '../src/types/sunday.ts';

const CHECKER_PROMPT: string = join('automation', 'sunday-check.md');
const LONG_CHECKER_PROMPT: string = join('automation', 'sunday-check-long.md');
const CHECKER_TIMEOUT_MS: number = 40 * 60_000;
const FENCED: RegExp = /```(?:json)?\s*([\s\S]*?)```\s*$/;

function storyUrls(issue: SundayPage): readonly string[] {
  if (isLongIssue(issue)) return [issue.lead.source.url, ...issue.quickHits.map((hit) => hit.source.url)];
  return issue.sections.flatMap((section) => section.items.map((item) => item.sourceUrl));
}

export function checkerPrompt(instructions: string, issue: SundayPage, candidates: CandidateFile): string {
  const urls = new Set(storyUrls(issue));
  const stories = candidates.candidates.filter((candidate) => urls.has(candidate.link));
  return `${instructions}\n\n## The issue\n\n${JSON.stringify(issue, null, 2)}\n\n## The collected stories it uses\n\n${JSON.stringify(stories, null, 2)}\n`;
}

export function replyJson(reply: string): string {
  const trimmed = reply.trim();
  const fenced = FENCED.exec(trimmed);
  return fenced?.[1] !== undefined ? fenced[1].trim() : trimmed;
}

export function runChecker(issue: SundayPage, candidates: CandidateFile): string {
  const instructions = readFileSync(isLongIssue(issue) ? LONG_CHECKER_PROMPT : CHECKER_PROMPT, 'utf8');
  const prompt = checkerPrompt(instructions, issue, candidates);
  const room = mkdtempSync(join(tmpdir(), 'sunday-check-'));
  try {
    return run(
      'claude',
      ['-p', '--model', CHECKER_MODEL, '--restricted', '--strict-mcp-config', '--tools', 'WebFetch', '--allowedTools', 'WebFetch', '--output-format', 'text'],
      CHECKER_TIMEOUT_MS,
      prompt,
      room,
    );
  } finally {
    rmSync(room, { recursive: true, force: true });
  }
}
