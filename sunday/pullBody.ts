import { statePaths } from './state.ts';
import type { CheckRecord, FactCheckFact, FactCheckPage, ItemVerdict, LongCheckRecord } from './types.ts';
import type { SundayIssue, SundayLongIssue } from '../src/types/sunday.ts';
import type { SundayDrawing } from '../src/types/sundayDrawing.ts';

const FENCE: string = '```';
const INTRO: string = 'Written by the weekly run and checked item by item against its sources by a second, independent run.';
const PUBLISH_LINE: string = 'Goes live once the owner taps Publish on this exact issue.';

function verdictLine(verdict: ItemVerdict): string {
  return `- ${verdict.sourceUrl}: ${verdict.reason}`;
}

function factCheck(issue: SundayIssue): readonly FactCheckPage[] {
  const facts = issue.sections.flatMap((section) =>
    section.items.map((item): FactCheckFact => ({ part: 'text', claim: [`${item.headline}: ${item.body}`, item.whyItMatters].filter((text) => text !== null).join(' '), source: item.sourceUrl })),
  );
  return [{ page: statePaths(issue.slug).issueFile, facts }];
}

function drawingClaim(drawing: SundayDrawing): string {
  const labels = drawing.shapes.flatMap((shape) => (shape.kind === 'label' ? [shape.text] : []));
  return [`${drawing.title}: ${drawing.alt}`, drawing.caption, ...labels].join(' ');
}

function longFactCheck(issue: SundayLongIssue): readonly FactCheckPage[] {
  const { lead, rule } = issue;
  const facts: readonly FactCheckFact[] = [
    { part: 'text', claim: [`${lead.headline}: ${lead.paragraphs.join(' ')}`, lead.take].join(' '), source: lead.source.url },
    { part: 'text', claim: `${rule.reference}, ${rule.headline}: ${rule.paragraphs.join(' ')}`, source: rule.source.url },
    { part: 'alt', claim: drawingClaim(rule.drawing), source: rule.source.url },
    ...issue.quickHits.map((hit): FactCheckFact => ({ part: 'text', claim: `${hit.headline}: ${hit.line}`, source: hit.source.url })),
    ...issue.events.map((event): FactCheckFact => ({ part: 'text', claim: `${event.name}, ${event.dates}, ${event.venue}`, source: event.url })),
  ];
  return [{ page: statePaths(issue.slug).issueFile, facts }];
}

function rejectedSection(rejected: readonly ItemVerdict[]): readonly string[] {
  return [`## Rejected by the check (${rejected.length})`, ...(rejected.length === 0 ? ['None.'] : rejected.map(verdictLine))];
}

function factCheckSection(pages: readonly FactCheckPage[]): readonly string[] {
  return ['## Fact check', `${FENCE}factory-fact-check`, JSON.stringify(pages, null, 2), FENCE];
}

export function pullBody(issue: SundayIssue, record: CheckRecord): string {
  const kept = record.verdicts.filter((verdict) => verdict.verdict === 'confirmed');
  return [
    `${issue.title}, dated ${issue.date}. ${INTRO}`,
    '',
    `## Kept (${kept.length})`,
    ...kept.map(verdictLine),
    '',
    ...rejectedSection(record.verdicts.filter((verdict) => verdict.verdict === 'rejected')),
    '',
    "## Editor's note",
    issue.editorNote ?? 'None.',
    '',
    ...factCheckSection(factCheck(issue)),
    '',
    PUBLISH_LINE,
  ].join('\n');
}

function partLines(issue: SundayLongIssue, record: LongCheckRecord): readonly string[] {
  return [
    verdictLine({ sourceUrl: issue.lead.source.url, ...record.lead }),
    verdictLine({ sourceUrl: issue.rule.source.url, ...record.rule }),
    `- the drill and its drawing: ${record.drill.reason}`,
  ];
}

export function longPullBody(issue: SundayLongIssue, record: LongCheckRecord): string {
  const kept = [...partLines(issue, record), ...record.links.filter((verdict) => verdict.verdict === 'confirmed').map(verdictLine)];
  return [
    `${issue.title}, dated ${issue.date}: ${issue.lead.headline}, ${issue.rule.reference} and ${issue.drill.headline}. ${INTRO}`,
    '',
    `## Kept (${kept.length})`,
    ...kept,
    '',
    ...rejectedSection(record.links.filter((verdict) => verdict.verdict === 'rejected')),
    '',
    "## The lead's take",
    issue.lead.take,
    '',
    ...factCheckSection(longFactCheck(issue)),
    '',
    PUBLISH_LINE,
  ].join('\n');
}
