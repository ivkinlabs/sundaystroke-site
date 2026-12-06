import { madridDay } from './calendar.ts';
import { copiedRun, wordCount } from './originality.ts';
import { cleanHttps, copyReasons, creditedName, numberingProblems, previewShown, sentenceCount, storyWindow, wordProblem } from './rules.ts';
import type { IssueContext, StoryWindow } from './rules.ts';
import {
  DISC_GOLF_WORDS,
  DRILL_STEPS,
  DRILL_WORDS,
  ISSUE_WORDS,
  ITEM_WINDOW_DAYS,
  LEAD_PARAGRAPHS,
  LEAD_WORDS,
  MAX_EVENTS,
  QUICK_HIT_SENTENCES,
  QUICK_HIT_WORDS,
  RULE_REFERENCE,
  RULE_SOURCES,
  RULE_WORDS,
  STEP_WORDS,
  TAKE_WORDS,
} from './sources.ts';
import type { WordRange } from './sources.ts';
import type { Candidate, CandidateFile } from './types.ts';
import { isRecord } from '../src/lib/guards.ts';
import { drawingProblems } from '../src/lib/sundayDrawingRules.ts';
import { QUICK_HITS, isLongIssue, isStoredLongIssue } from '../src/lib/sundayIssue.ts';
import type { SundayLongIssue, SundayPage, SundayQuickHit, SundaySectionKey, SundaySource } from '../src/types/sunday.ts';
import type { SundayDrawing } from '../src/types/sundayDrawing.ts';
import { aiTellsIn } from '../src/utils/aiTells.ts';

export interface LongIssueReview {
  issue: SundayLongIssue | null;
  problems: readonly string[];
}

interface WrittenText {
  label: string;
  text: string;
}

interface SourcedText extends WrittenText {
  source: SundaySource;
}

interface Story extends SourcedText {
  section: SundaySectionKey | null;
}

type DrawnPart = 'rule' | 'drill';

const LONG_SHAPE: string = 'the issue must follow SundayLongIssue in src/types/sunday.ts: "format": "long", exactly its fields, written text in every part and 3 to 5 quick hits';

function joined(parts: readonly string[]): string {
  return parts.join(' ');
}

function drawingText(drawing: SundayDrawing): string {
  const labels = drawing.shapes.flatMap((shape) => (shape.kind === 'label' ? [shape.text] : []));
  return joined([drawing.title, drawing.alt, drawing.caption, ...labels]);
}

function leadText(issue: SundayLongIssue): string {
  return joined([issue.lead.headline, ...issue.lead.paragraphs, issue.lead.take]);
}

function ruleText(issue: SundayLongIssue): string {
  return joined([issue.rule.headline, ...issue.rule.paragraphs]);
}

function drillText(issue: SundayLongIssue): string {
  return joined([issue.drill.headline, ...issue.drill.paragraphs, ...issue.drill.steps]);
}

function hitLabel(hit: SundayQuickHit): string {
  return `the quick hit "${hit.headline}"`;
}

function hitText(hit: SundayQuickHit): string {
  return joined([hit.headline, hit.line]);
}

function sourcedTexts(issue: SundayLongIssue): readonly SourcedText[] {
  return [
    { label: 'the lead', text: leadText(issue), source: issue.lead.source },
    { label: 'the rule', text: ruleText(issue), source: issue.rule.source },
    ...issue.quickHits.map((hit) => ({ label: hitLabel(hit), text: hitText(hit), source: hit.source })),
  ];
}

function writtenTexts(issue: SundayLongIssue): readonly WrittenText[] {
  return [
    { label: 'the page title', text: issue.pageTitle },
    { label: 'the summary', text: issue.summary },
    ...sourcedTexts(issue),
    { label: 'the rule drawing', text: drawingText(issue.rule.drawing) },
    { label: 'the drill', text: drillText(issue) },
    { label: 'the drill drawing', text: drawingText(issue.drill.drawing) },
    ...issue.events.map((event) => ({ label: `the event "${event.name}"`, text: joined([event.name, event.dates, event.venue]) })),
  ];
}

function coreWords(issue: SundayLongIssue): number {
  return wordCount(joined([leadText(issue), ruleText(issue), drillText(issue)]));
}

export function issueWords(issue: SundayLongIssue): number {
  return coreWords(issue) + issue.quickHits.reduce((sum, hit) => sum + wordCount(hitText(hit)), 0);
}

function wordsAfterCheck(issue: SundayLongIssue): number {
  const shortest = issue.quickHits.map((hit) => wordCount(hitText(hit))).sort((a, b) => a - b).slice(0, QUICK_HITS.min);
  return coreWords(issue) + shortest.reduce((sum, words) => sum + words, 0);
}

function issueLengthProblems(issue: SundayLongIssue): string[] {
  const total = issueWords(issue);
  if (total > ISSUE_WORDS.max) return [`the issue has ${total} words; ${ISSUE_WORDS.min} to ${ISSUE_WORDS.max} allowed`];
  const kept = wordsAfterCheck(issue);
  if (kept >= ISSUE_WORDS.min) return [];
  return [`the issue has ${kept} words with only its ${QUICK_HITS.min} shortest quick hits, which is all the check may keep; at least ${ISSUE_WORDS.min} needed`];
}

function countProblem(count: number, range: WordRange, label: string, unit: string): string[] {
  return count < range.min || count > range.max ? [`${label} has ${count} ${unit}; ${range.min} to ${range.max} allowed`] : [];
}

function headerProblems(issue: SundayLongIssue, context: IssueContext): string[] {
  const problems = numberingProblems(issue, context);
  if (issue.editorNote !== null) problems.push("editorNote must be null: the lead's take is the issue's own voice");
  return problems;
}

function lengthProblems(issue: SundayLongIssue): string[] {
  return [
    ...countProblem(issue.lead.paragraphs.length, LEAD_PARAGRAPHS, 'the lead', 'paragraphs'),
    ...wordProblem(joined(issue.lead.paragraphs), LEAD_WORDS, 'the lead'),
    ...wordProblem(issue.lead.take, TAKE_WORDS, "the lead's take"),
    ...wordProblem(joined(issue.rule.paragraphs), RULE_WORDS, 'the rule'),
    ...wordProblem(joined(issue.drill.paragraphs), DRILL_WORDS, 'the drill'),
    ...countProblem(issue.drill.steps.length, DRILL_STEPS, 'the drill', 'steps'),
    ...issue.drill.steps.flatMap((step, at) => wordProblem(step, STEP_WORDS, `drill step ${at + 1}`)),
    ...issue.quickHits.flatMap((hit) => [
      ...wordProblem(hit.line, QUICK_HIT_WORDS, hitLabel(hit)),
      ...countProblem(sentenceCount(hit.line), QUICK_HIT_SENTENCES, hitLabel(hit), 'sentences'),
    ]),
    ...issueLengthProblems(issue),
  ];
}

function ruleProblems(issue: SundayLongIssue, earlierIssues: readonly SundayPage[]): string[] {
  const { reference, source } = issue.rule;
  const problems: string[] = [];
  if (!RULE_REFERENCE.test(reference)) problems.push(`the rule reference "${reference}" must read like "Rule 17.1d"`);
  const used = earlierIssues.filter(isLongIssue).find((earlier) => earlier.rule.reference === reference);
  if (used !== undefined) problems.push(`${reference} was already the rule of the week on ${used.slug}`);
  const host = URL.parse(source.url)?.host;
  const official = RULE_SOURCES.find((rules) => rules.host === host);
  if (official === undefined || cleanHttps(source.url) === null) problems.push(`the rule must link the official rules at ${RULE_SOURCES.map((rules) => rules.host).join(' or ')}`);
  else if (source.label !== official.label) problems.push(`the rule must credit "${official.label}"`);
  if (source.published !== null) problems.push('the rule source is the rule book, so its published date must be null');
  return problems;
}

function stories(issue: SundayLongIssue): readonly Story[] {
  return [
    { label: 'the lead', text: leadText(issue), source: issue.lead.source, section: 'golf' },
    ...issue.quickHits.map((hit) => ({ label: hitLabel(hit), text: hitText(hit), source: hit.source, section: null })),
  ];
}

function candidateProblems(story: Story, candidate: Candidate, window: StoryWindow): string[] {
  const { label, source } = story;
  const problems: string[] = [];
  if (story.section !== null && candidate.section !== story.section) problems.push(`${label} must be a golf story, not one from ${candidate.sourceName}`);
  if (candidate.section === 'golf' && DISC_GOLF_WORDS.test(story.text)) problems.push(`${label} names disc golf, but its story comes from a golf feed`);
  if (source.label !== candidate.sourceName) problems.push(`${label} must credit "${candidate.sourceName}"`);
  const published = new Date(candidate.published);
  if (!(published >= window.from && published < window.to)) problems.push(`${label} was published ${candidate.published}, outside the ${ITEM_WINDOW_DAYS} days before the issue`);
  const day = madridDay(published).date;
  if (source.published !== day) problems.push(`${label} must carry its source's date, ${day}`);
  const sourceText = joined([candidate.title, candidate.excerpt, source.preview?.title ?? '', source.preview?.description ?? '']);
  const copied = copiedRun(story.text, sourceText);
  if (copied !== null) problems.push(`${label} copies its source word for word: "${copied}"`);
  return problems;
}

function storyProblems(issue: SundayLongIssue, candidates: CandidateFile): string[] {
  const byUrl = new Map(candidates.candidates.map((candidate) => [candidate.link, candidate]));
  const window = storyWindow(issue.slug);
  const seen = new Set<string>();
  const problems: string[] = [];
  for (const story of stories(issue)) {
    if (seen.has(story.source.url)) problems.push(`${story.label} repeats a source`);
    seen.add(story.source.url);
    const candidate = byUrl.get(story.source.url);
    if (candidate === undefined) problems.push(`${story.label} links ${story.source.url}, which is not one of this week's collected stories`);
    else problems.push(...candidateProblems(story, candidate, window));
  }
  return problems;
}

function sourceProblems(issue: SundayLongIssue): string[] {
  return sourcedTexts(issue).flatMap(({ label, text, source }) => {
    const credited = creditedName(text, [source.label, source.preview?.siteName ?? '']);
    return [
      ...(source.preview !== null && !previewShown(source.preview) ? [`${label} has a preview code would not fill`] : []),
      ...(credited === undefined ? [] : [`${label} credits ${credited} in its text; its source card already names it`]),
    ];
  });
}

function eventProblems(issue: SundayLongIssue): string[] {
  const urls = issue.events.map((event) => event.url);
  return [
    ...(issue.events.length > MAX_EVENTS ? [`${issue.events.length} events; at most ${MAX_EVENTS} allowed`] : []),
    ...issue.events.flatMap((event, at) => [
      ...(cleanHttps(event.url) === event.url ? [] : [`the event "${event.name}" must link a plain https page`]),
      ...(urls.indexOf(event.url) === at ? [] : [`the event "${event.name}" repeats a link`]),
    ]),
  ];
}

export function longTellProblems(issue: SundayLongIssue): string[] {
  return writtenTexts(issue).flatMap(({ label, text }) => aiTellsIn(text).map((tell) => `${label} keeps ${tell}`));
}

function copyProblems(issue: SundayLongIssue): string[] {
  const texts = [issue.title, ...writtenTexts(issue).map((written) => written.text)];
  const golfOnly = [issue.title, issue.pageTitle, issue.summary, leadText(issue), ruleText(issue), drillText(issue), drawingText(issue.rule.drawing), drawingText(issue.drill.drawing)];
  const discGolf = golfOnly.some((text) => DISC_GOLF_WORDS.test(text)) ? ['names disc golf outside a quick hit from a disc golf feed or an event'] : [];
  return [...copyReasons(texts), ...discGolf].map((reason) => `the copy ${reason}`);
}

export function longIssueProblems(issue: SundayLongIssue, context: IssueContext): readonly string[] {
  return [
    ...headerProblems(issue, context),
    ...lengthProblems(issue),
    ...ruleProblems(issue, context.earlierIssues),
    ...storyProblems(issue, context.candidates),
    ...sourceProblems(issue),
    ...eventProblems(issue),
    ...copyProblems(issue),
    ...longTellProblems(issue),
  ];
}

function drawingOf(json: unknown, part: DrawnPart): unknown {
  const value = isRecord(json) ? json[part] : undefined;
  return isRecord(value) ? value.drawing : undefined;
}

export function reviewLongIssueFile(json: unknown, context: IssueContext): LongIssueReview {
  if (isStoredLongIssue(json)) return { issue: json, problems: longIssueProblems(json, context) };
  const drawings = [...drawingProblems(drawingOf(json, 'rule'), 'the rule drawing'), ...drawingProblems(drawingOf(json, 'drill'), 'the drill drawing')];
  return { issue: null, problems: [...drawings, LONG_SHAPE] };
}
