import { SITE_ORIGIN } from './sources.ts';
import { statePaths } from './state.ts';
import type { CheckRecord, FactCheckFact, FactCheckPage, LinkVerdict } from './types.ts';
import { CORE_PARTS } from './verdicts.ts';
import type { SundayLongIssue } from '../src/types/sunday.ts';
import type { SundayDrawing } from '../src/types/sundayDrawing.ts';

const FENCE: string = '```';

function linkLine(verdict: LinkVerdict): string {
  return `- ${verdict.url}: ${verdict.reason}`;
}

function drawingClaim(drawing: SundayDrawing): string {
  return `${drawing.title}. ${drawing.alt} ${drawing.caption}`;
}

function factCheck(issue: SundayLongIssue): readonly FactCheckPage[] {
  const { lead, rule, drill } = issue;
  const ownPage = `${SITE_ORIGIN}/sunday/${issue.slug}/`;
  const facts: FactCheckFact[] = [
    { part: 'text', claim: [`${lead.headline}:`, ...lead.paragraphs, lead.take].join(' '), source: lead.source.url },
    { part: 'text', claim: [`${rule.reference}, ${rule.headline}:`, ...rule.paragraphs].join(' '), source: rule.source.url },
    { part: 'alt', claim: drawingClaim(rule.drawing), source: rule.source.url },
    { part: 'text', claim: [`Original drill, ${drill.headline}:`, ...drill.paragraphs, ...drill.steps].join(' '), source: ownPage },
    { part: 'alt', claim: drawingClaim(drill.drawing), source: ownPage },
    ...issue.quickHits.map((hit): FactCheckFact => ({ part: 'text', claim: `${hit.headline}: ${hit.line}`, source: hit.source.url })),
    ...issue.events.map((event): FactCheckFact => ({ part: 'text', claim: `${event.name}, ${event.dates}, ${event.venue}`, source: event.url })),
  ];
  return [{ page: statePaths(issue.slug).issueFile, facts }];
}

export function pullBody(issue: SundayLongIssue, record: CheckRecord): string {
  const { reply } = record;
  const links = [...reply.quickHits, ...reply.events];
  const kept = links.filter((verdict) => verdict.verdict === 'confirmed');
  const rejected = links.filter((verdict) => verdict.verdict === 'rejected');
  return [
    `${issue.title}, dated ${issue.date}. Written by the weekly run and checked part by part against its sources by a second, independent run.`,
    '',
    `## Kept (${CORE_PARTS.length + kept.length})`,
    ...CORE_PARTS.map((part) => `- the ${part}: ${reply[part].reason}`),
    ...kept.map(linkLine),
    '',
    `## Rejected by the check (${rejected.length})`,
    ...(rejected.length === 0 ? ['None.'] : rejected.map(linkLine)),
    '',
    '## Fact check',
    `${FENCE}factory-fact-check`,
    JSON.stringify(factCheck(issue), null, 2),
    FENCE,
    '',
    'Goes live once the owner taps Publish on this exact issue.',
  ].join('\n');
}
