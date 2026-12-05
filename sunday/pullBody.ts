import { issueParts } from './parts.ts';
import { statePaths } from './state.ts';
import type { CheckRecord, FactCheckFact, FactCheckPage, ItemVerdict } from './types.ts';
import type { SundayLongIssue } from '../src/types/sunday.ts';

const FENCE: string = '```';

function verdictLine(verdict: ItemVerdict): string {
  return `- ${verdict.sourceUrl}: ${verdict.reason}`;
}

function factCheck(issue: SundayLongIssue): readonly FactCheckPage[] {
  const facts = issueParts(issue).map((part): FactCheckFact => ({ part: 'text', claim: part.claim, source: part.sourceUrl }));
  return [{ page: statePaths(issue.slug).issueFile, facts }];
}

export function pullBody(issue: SundayLongIssue, record: CheckRecord): string {
  const kept = record.verdicts.filter((verdict) => verdict.verdict === 'confirmed');
  const rejected = record.verdicts.filter((verdict) => verdict.verdict === 'rejected');
  return [
    `${issue.title}, dated ${issue.date}: a lead story with a take for club golfers, ${issue.rule.rule} with a drawn diagram, a drill with a drawing and ${issue.quickHits.length} quick hits. Written by the weekly run and checked part by part against its sources by a second, independent run.`,
    '',
    `## Kept (${kept.length})`,
    ...kept.map(verdictLine),
    '',
    `## Rejected by the check (${rejected.length})`,
    ...(rejected.length === 0 ? ['None.'] : rejected.map(verdictLine)),
    '',
    '## Fact check',
    `${FENCE}factory-fact-check`,
    JSON.stringify(factCheck(issue), null, 2),
    FENCE,
    '',
    'Goes live once the owner taps Publish on this exact issue.',
  ].join('\n');
}
