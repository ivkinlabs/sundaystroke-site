import { aiTells } from './aiTells.ts';
import { addDays, displaySunday, isSunday, madridDay, madridMidnight } from './calendar.ts';
import { copiedRun, wordCount } from './originality.ts';
import { isNews, issueParts } from './parts.ts';
import type { IssuePart } from './parts.ts';
import { promotionReasons } from './promotion.ts';
import {
  ALT_WORDS,
  CAPTION_WORDS,
  COPY_RULES,
  DISC_GOLF_WORDS,
  DRAWING_SHAPES,
  DRILL_SOURCES,
  DRILL_STEPS,
  DRILL_WORDS,
  ISSUE_WORDS,
  ITEM_WINDOW_DAYS,
  LABEL_CHARS,
  LEAD_WORDS,
  MAX_DRAWING_LABELS,
  MAX_QUICK_HITS,
  MIN_CHECKED_QUICK_HITS,
  MIN_DRAFT_QUICK_HITS,
  QUICK_HIT_WORDS,
  RULE_NUMBER,
  RULE_SOURCES,
  RULE_WORDS,
  STEP_WORDS,
  TAKE_WORDS,
} from './sources.ts';
import type { Range } from './sources.ts';
import type { Candidate, CandidateFile, IssueStage } from './types.ts';
import { hasExactKeys, isRecord } from '../src/lib/guards.ts';
import { DRAWING_HEIGHT, DRAWING_WIDTH } from '../src/lib/sundayDrawing.ts';
import { SUNDAY_SECTION_HEADINGS, isQuickHit, isShape } from '../src/lib/sundayIssue.ts';
import { LINE_STYLES, MARKS, SURFACES } from '../src/types/sunday.ts';
import type { SundayIllustration, SundayIssue, SundayLongIssue, SundayPoint, SundayLabel, SundayPreview, SundayShape } from '../src/types/sunday.ts';

export interface RuleContext {
  earlierIssues: readonly SundayIssue[];
  candidates: CandidateFile;
  stage: IssueStage;
}

interface LabelledText {
  label: string;
  text: string;
}

interface ItemWindow {
  from: Date;
  to: Date;
}

const SUMMARY_CHARS: number = 160;
const TITLE_SUFFIX: string = ' | SundayStroke';
const DISC_GOLF_SECTION: string = SUNDAY_SECTION_HEADINGS.tracer;
const ISSUE_FIELDS: readonly string[] = ['slug', 'number', 'date', 'title', 'pageTitle', 'summary', 'format', 'lead', 'rule', 'drill', 'quickHits'];
const LEAD_FIELDS: readonly string[] = ['headline', 'body', 'take', 'sourceLabel', 'sourceUrl', 'published', 'preview'];
const RULE_FIELDS: readonly string[] = ['headline', 'rule', 'body', 'diagram', 'sourceLabel', 'sourceUrl'];
const DRILL_FIELDS: readonly string[] = ['headline', 'body', 'steps', 'drawing', 'sourceLabel', 'sourceUrl'];
const QUICK_HIT_FIELDS: readonly string[] = ['section', 'headline', 'body', 'sourceLabel', 'sourceUrl', 'published', 'preview'];
const PREVIEW_FIELDS: readonly string[] = ['title', 'siteName', 'description', 'image'];
const ILLUSTRATION_FIELDS: readonly string[] = ['alt', 'caption', 'shapes'];
const LABEL_CHAR_WIDTH: number = 7.5;
const LABEL_HEIGHT: number = 12;
const SHAPE_VALUES: Readonly<Record<SundayShape['kind'], string>> = {
  area: `a surface (${SURFACES.join(', ')}) and [x, y] points`,
  mark: `a mark (${MARKS.join(', ')}) and an [x, y] point`,
  line: `a style (${LINE_STYLES.join(', ')}), an arrow of true or false and [x, y] points`,
  label: 'text and an [x, y] point',
};
const SHAPE_FIELDS: Readonly<Record<SundayShape['kind'], readonly string[]>> = {
  area: ['kind', 'surface', 'points'],
  mark: ['kind', 'mark', 'at'],
  line: ['kind', 'style', 'arrow', 'points'],
  label: ['kind', 'at', 'text'],
};

export function cleanHttps(value: string, base?: string): string | null {
  const url = value === '' ? null : URL.parse(value, base);
  return url?.protocol === 'https:' && url.username === '' && url.password === '' ? url.href : null;
}

export function previewShown(preview: SundayPreview): boolean {
  const text = [preview.title, preview.siteName, preview.description].join(' ');
  const clean = promotionReasons(text).length === 0 && !COPY_RULES.some((rule) => rule.pattern.test(text));
  return preview.title !== '' && clean && (preview.image === null || cleanHttps(preview.image) !== null);
}

function rangeProblem(count: number, range: Range, label: string, unit: string): string[] {
  return count < range.min || count > range.max ? [`${label} has ${count} ${unit}; ${range.min} to ${range.max} allowed`] : [];
}

function wordProblem(text: string, range: Range, label: string): string[] {
  return rangeProblem(wordCount(text), range, label, 'words');
}

function headerTexts(issue: SundayIssue): readonly LabelledText[] {
  return [
    { label: 'the title', text: issue.title },
    { label: 'the page title', text: issue.pageTitle },
    { label: 'the summary', text: issue.summary },
  ];
}

function drawingLabels(illustration: SundayIllustration): readonly string[] {
  return illustration.shapes.flatMap((shape) => (shape.kind === 'label' ? [shape.text] : []));
}

function illustrationTexts(illustration: SundayIllustration, label: string): readonly LabelledText[] {
  const labels = drawingLabels(illustration);
  return [
    { label: `${label}'s caption`, text: illustration.caption },
    { label: `${label}'s description`, text: illustration.alt },
    ...labels.map((text) => ({ label: `${label}'s label "${text}"`, text })),
  ];
}

function golfTexts(issue: SundayLongIssue): readonly LabelledText[] {
  const { lead, rule, drill } = issue;
  return [
    ...headerTexts(issue),
    { label: 'the lead', text: [lead.headline, lead.body].join('\n\n') },
    { label: 'the take', text: lead.take },
    { label: 'the rule', text: [rule.headline, rule.body].join('\n\n') },
    ...illustrationTexts(rule.diagram, 'the diagram'),
    { label: 'the drill', text: [drill.headline, drill.body].join('\n\n') },
    ...drill.steps.map((step, at) => ({ label: `drill step ${at + 1}`, text: step })),
    ...illustrationTexts(drill.drawing, 'the drawing'),
  ];
}

function quickHitTexts(issue: SundayLongIssue): readonly LabelledText[] {
  return issue.quickHits.map((hit) => ({ label: `"${hit.headline}"`, text: [hit.headline, hit.body].join('\n\n') }));
}

function issueTexts(issue: SundayIssue): readonly LabelledText[] {
  if (issue.format === 'long') return [...golfTexts(issue), ...quickHitTexts(issue)];
  return [
    ...headerTexts(issue),
    { label: "the editor's note", text: issue.editorNote ?? '' },
    ...issue.sections.flatMap((section) => section.items.map((item) => ({ label: `"${item.headline}"`, text: [item.headline, item.body, item.whyItMatters ?? ''].join(' ') }))),
  ];
}

export function copyProblems(issue: SundayIssue): readonly string[] {
  const texts = issueTexts(issue).map((entry) => entry.text);
  const broken = COPY_RULES.filter((rule) => texts.some((text) => rule.pattern.test(text))).map((rule) => rule.reason);
  const promoting = [...new Set(texts.flatMap(promotionReasons))];
  return [...broken, ...promoting].map((reason) => `the copy ${reason}`);
}

function aiTellProblems(issue: SundayLongIssue): string[] {
  return issueTexts(issue).flatMap((entry) => aiTells(entry.text).map((tell) => `${entry.label} reads as machine-written: ${tell}`));
}

function headerProblems(issue: SundayLongIssue, context: RuleContext): string[] {
  const problems: string[] = [];
  const expectedNumber = Math.max(0, ...context.earlierIssues.map((earlier) => earlier.number)) + 1;
  if (!isSunday(issue.slug)) problems.push(`slug ${issue.slug} is not a Sunday`);
  else if (issue.date !== displaySunday(issue.slug)) problems.push(`date must read "${displaySunday(issue.slug)}"`);
  if (issue.slug !== context.candidates.issueDate) problems.push(`the candidates are for ${context.candidates.issueDate}, not ${issue.slug}`);
  if (context.earlierIssues.some((earlier) => earlier.slug === issue.slug)) problems.push(`an issue for ${issue.slug} already exists`);
  if (issue.number !== expectedNumber) problems.push(`number must be ${expectedNumber}`);
  if (issue.title !== `The Sunday post, issue ${expectedNumber}`) problems.push(`title must be "The Sunday post, issue ${expectedNumber}"`);
  if (!issue.pageTitle.endsWith(TITLE_SUFFIX)) problems.push(`pageTitle must end with "${TITLE_SUFFIX}"`);
  if (issue.summary.trim() === '' || issue.summary.length > SUMMARY_CHARS) problems.push(`summary must be 1–${SUMMARY_CHARS} characters`);
  return problems;
}

function lengthProblems(issue: SundayLongIssue, stage: IssueStage): string[] {
  const { lead, rule, drill } = issue;
  const problems = [
    ...wordProblem(lead.body, LEAD_WORDS, 'the lead'),
    ...wordProblem(lead.take, TAKE_WORDS, 'the take'),
    ...wordProblem(rule.body, RULE_WORDS, 'the rule'),
    ...wordProblem(drill.body, DRILL_WORDS, 'the drill'),
    ...rangeProblem(drill.steps.length, DRILL_STEPS, 'the drill', 'steps'),
    ...drill.steps.flatMap((step, at) => wordProblem(step, STEP_WORDS, `drill step ${at + 1}`)),
    ...issue.quickHits.flatMap((hit) => wordProblem(hit.body, QUICK_HIT_WORDS, `"${hit.headline}"`)),
  ];
  const headlines = [lead.headline, rule.headline, drill.headline, ...issue.quickHits.map((hit) => hit.headline)];
  if (headlines.some((headline) => headline.trim() === '')) problems.push('every part needs a headline');
  const prose = [...headlines, lead.body, lead.take, rule.body, drill.body, ...drill.steps, ...issue.quickHits.map((hit) => hit.body)];
  return stage === 'draft' ? [...problems, ...wordProblem(prose.join(' '), ISSUE_WORDS, 'the issue')] : problems;
}

function itemWindow(issueDate: string): ItemWindow {
  return { from: madridMidnight(addDays(issueDate, -ITEM_WINDOW_DAYS)), to: madridMidnight(addDays(issueDate, 1)) };
}

function newsProblems(part: IssuePart, candidate: Candidate | undefined, window: ItemWindow): string[] {
  const label = `the ${part.kind} "${part.headline}"`;
  if (candidate === undefined) return [`${label} links ${part.sourceUrl}, which is not one of this week's collected stories`];
  const problems: string[] = [];
  if (candidate.section !== part.section) problems.push(`${label} comes from ${candidate.sourceName}, which belongs in the ${candidate.section} section`);
  if (part.sourceLabel !== candidate.sourceName) problems.push(`${label} must credit "${candidate.sourceName}"`);
  const published = new Date(candidate.published);
  if (!(published >= window.from && published < window.to)) problems.push(`${label} was published ${candidate.published}, outside the ${ITEM_WINDOW_DAYS} days before the issue`);
  const day = madridDay(published).date;
  if (part.published !== day) problems.push(`${label} must carry its source's date, ${day}`);
  if (part.preview !== null && !previewShown(part.preview)) problems.push(`${label} has a preview code would not fill`);
  const sourceText = [candidate.title, candidate.excerpt, part.preview?.title ?? '', part.preview?.description ?? ''].join(' ');
  const copied = copiedRun(part.claim, sourceText);
  if (copied !== null) problems.push(`${label} copies its source word for word: "${copied}"`);
  return problems;
}

function referenceProblems(part: IssuePart, allowed: Readonly<Record<string, string>>): string[] {
  const label = `the ${part.kind}`;
  const url = cleanHttps(part.sourceUrl);
  const host = url === null ? null : new URL(url).hostname;
  const expected = host === null ? undefined : allowed[host];
  if (expected === undefined) return [`${label} must link a page on ${Object.keys(allowed).join(', ')}`];
  return part.sourceLabel === expected ? [] : [`${label} must credit "${expected}"`];
}

function escaped(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function namesItsSource(part: IssuePart): boolean {
  const name = escaped(part.sourceLabel);
  const mentions = part.claim.match(new RegExp(name, 'gi')) ?? [];
  const credit = new RegExp(`(?:according to|reported by|told|via|per) (?:the )?${name}|${name}(?:'s|’s)? (?:said|says|reported|reports|wrote|writes|understands|revealed)`, 'i');
  return mentions.length > 1 || credit.test(part.claim);
}

function sourceProblems(issue: SundayLongIssue, context: RuleContext): string[] {
  const parts = issueParts(issue);
  const byUrl = new Map(context.candidates.candidates.map((candidate) => [candidate.link, candidate]));
  const window = isSunday(issue.slug) ? itemWindow(issue.slug) : { from: new Date(0), to: new Date(0) };
  const problems = parts.filter(isNews).flatMap((part) => newsProblems(part, byUrl.get(part.sourceUrl), window));
  for (const part of parts) {
    if (part.kind === 'rule') problems.push(...referenceProblems(part, RULE_SOURCES));
    if (part.kind === 'drill') problems.push(...referenceProblems(part, DRILL_SOURCES));
  }
  problems.push(...parts.filter(namesItsSource).map((part) => `the ${part.kind} "${part.headline}" names ${part.sourceLabel} in its text; its source card already credits it`));
  if (!RULE_NUMBER.test(issue.rule.rule)) problems.push(`the rule must be named like "Rule 12.2", not "${issue.rule.rule}"`);
  const urls = parts.map((part) => part.sourceUrl);
  const repeated = [...new Set(urls.filter((url, at) => urls.indexOf(url) !== at))];
  problems.push(...repeated.map((url) => `${url} is used twice; every part needs its own source`));
  return problems;
}

function labelFits(shape: SundayLabel): boolean {
  const [x, y] = shape.at;
  return x + shape.text.length * LABEL_CHAR_WIDTH <= DRAWING_WIDTH && y >= LABEL_HEIGHT;
}

function inCanvas(point: SundayPoint): boolean {
  const [x, y] = point;
  return x >= 0 && x <= DRAWING_WIDTH && y >= 0 && y <= DRAWING_HEIGHT;
}

function shapePoints(shape: SundayShape): readonly SundayPoint[] {
  return shape.kind === 'area' || shape.kind === 'line' ? shape.points : [shape.at];
}

function illustrationProblems(illustration: SundayIllustration, label: string): string[] {
  const { shapes } = illustration;
  const problems = [
    ...wordProblem(illustration.caption, CAPTION_WORDS, `${label}'s caption`),
    ...wordProblem(illustration.alt, ALT_WORDS, `${label}'s description`),
    ...rangeProblem(shapes.length, DRAWING_SHAPES, label, 'shapes'),
  ];
  const labels = drawingLabels(illustration);
  if (!shapes.some((shape) => shape.kind === 'mark')) problems.push(`${label} needs at least one ball, flag, peg, target or player`);
  if (labels.length > MAX_DRAWING_LABELS) problems.push(`${label} has ${labels.length} labels; at most ${MAX_DRAWING_LABELS}`);
  if (labels.some((text) => text.trim() === '' || text.length > LABEL_CHARS)) problems.push(`${label}'s labels must be 1 to ${LABEL_CHARS} characters`);
  if (shapes.some((shape) => shape.kind === 'area' && shape.points.length < 3)) problems.push(`${label} has an area with fewer than 3 points`);
  if (shapes.some((shape) => shape.kind === 'line' && shape.points.length < 2)) problems.push(`${label} has a line with fewer than 2 points`);
  if (!shapes.flatMap(shapePoints).every(inCanvas)) problems.push(`${label} draws outside its ${DRAWING_WIDTH} by ${DRAWING_HEIGHT} canvas`);
  problems.push(...shapes.flatMap((shape) => (shape.kind === 'label' && !labelFits(shape) ? [`${label}'s label "${shape.text}" runs past the edge of the canvas`] : [])));
  return problems;
}

function sectionProblems(issue: SundayLongIssue, context: RuleContext): string[] {
  const problems = rangeProblem(issue.quickHits.length, { min: context.stage === 'draft' ? MIN_DRAFT_QUICK_HITS : MIN_CHECKED_QUICK_HITS, max: MAX_QUICK_HITS }, 'the issue', 'quick hits');
  if (golfTexts(issue).some((entry) => DISC_GOLF_WORDS.test(entry.text))) problems.push(`disc golf is named outside the ${DISC_GOLF_SECTION} quick hits`);
  const golfHits = issue.quickHits.filter((hit) => hit.section === 'golf');
  if (golfHits.some((hit) => DISC_GOLF_WORDS.test([hit.headline, hit.body].join(' ')))) problems.push('disc golf is named in a golf quick hit');
  return problems;
}

export function issueProblems(issue: SundayLongIssue, context: RuleContext): readonly string[] {
  return [
    ...headerProblems(issue, context),
    ...lengthProblems(issue, context.stage),
    ...sectionProblems(issue, context),
    ...sourceProblems(issue, context),
    ...illustrationProblems(issue.rule.diagram, 'the diagram'),
    ...illustrationProblems(issue.drill.drawing, 'the drawing'),
    ...copyProblems(issue),
    ...aiTellProblems(issue),
  ];
}

function fieldProblem(value: unknown, fields: readonly string[], label: string): string[] {
  if (isRecord(value) && hasExactKeys(value, fields)) return [];
  return [`${label} must have exactly the fields ${fields.join(', ')}`];
}

function previewShapeProblems(value: unknown): string[] {
  const preview = isRecord(value) ? value.preview : null;
  return preview === null ? [] : fieldProblem(preview, PREVIEW_FIELDS, 'each preview');
}

function isShapeKind(value: unknown): value is SundayShape['kind'] {
  return typeof value === 'string' && Object.hasOwn(SHAPE_FIELDS, value);
}

function illustrationShapeProblems(value: unknown, label: string): string[] {
  const problems = fieldProblem(value, ILLUSTRATION_FIELDS, label);
  const shapes: readonly unknown[] = isRecord(value) && Array.isArray(value.shapes) ? value.shapes : [];
  for (const shape of shapes) {
    const kind = isRecord(shape) ? shape.kind : undefined;
    if (!isShapeKind(kind)) problems.push(`each shape in ${label} must be an area, mark, line or label`);
    else if (!isRecord(shape) || !hasExactKeys(shape, SHAPE_FIELDS[kind])) problems.push(...fieldProblem(shape, SHAPE_FIELDS[kind], `each ${kind} in ${label}`));
    else if (!isShape(shape)) problems.push(`each ${kind} in ${label} needs ${SHAPE_VALUES[kind]}`);
  }
  return problems;
}

export function shapeProblems(value: unknown): readonly string[] {
  if (!isRecord(value)) return ['the issue must be an object'];
  const problems = fieldProblem(value, ISSUE_FIELDS, 'the issue');
  problems.push(...fieldProblem(value.lead, LEAD_FIELDS, 'the lead'), ...previewShapeProblems(value.lead));
  problems.push(...fieldProblem(value.rule, RULE_FIELDS, 'the rule'));
  if (isRecord(value.rule)) problems.push(...illustrationShapeProblems(value.rule.diagram, 'the diagram'));
  problems.push(...fieldProblem(value.drill, DRILL_FIELDS, 'the drill'));
  if (isRecord(value.drill)) problems.push(...illustrationShapeProblems(value.drill.drawing, 'the drawing'));
  const quickHits: readonly unknown[] = Array.isArray(value.quickHits) ? value.quickHits : [];
  for (const hit of quickHits) problems.push(...fieldProblem(hit, QUICK_HIT_FIELDS, 'each quick hit'), ...previewShapeProblems(hit));
  if (quickHits.some((hit) => isRecord(hit) && hasExactKeys(hit, QUICK_HIT_FIELDS) && !isQuickHit(hit))) problems.push('each quick hit needs a section of golf or tracer, text fields and a published date');
  return [...new Set(problems)];
}
