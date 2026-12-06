import { addDays, displaySunday, isSunday, madridDay, madridMidnight } from './calendar.ts';
import { copiedRun, wordCount } from './originality.ts';
import { promotionReasons } from './promotion.ts';
import { BODY_WORDS, COPY_RULES, DISC_GOLF_WORDS, ITEM_WINDOW_DAYS, MAX_ITEMS, NOTE_WORDS, WHY_WORDS } from './sources.ts';
import type { WordRange } from './sources.ts';
import type { Candidate, CandidateFile } from './types.ts';
import { hasExactKeys, isRecord } from '../src/lib/guards.ts';
import { SUNDAY_SECTION_HEADINGS } from '../src/lib/sundayIssue.ts';
import type { SundayIssue, SundayItem, SundayPage, SundayPreview, SundaySection } from '../src/types/sunday.ts';
import { aiTellsIn } from '../src/utils/aiTells.ts';

export interface IssueContext {
  earlierIssues: readonly SundayPage[];
  candidates: CandidateFile;
}

export interface RuleContext extends IssueContext {
  minItems: number;
}

export interface StoryWindow {
  from: Date;
  to: Date;
}

type IssueHeader = Pick<SundayPage, 'slug' | 'number' | 'date' | 'title' | 'pageTitle' | 'summary'>;

const ABBREVIATIONS: RegExp = /\b(?:Mr|Mrs|Ms|Dr|St|Jr|Sr|vs|No|U\.S|U\.K|a\.m|p\.m|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec|[A-Z])\./g;
const SENTENCE_END: RegExp = /[.!?…]+["”’)]*(?=\s|$)/g;
const SUMMARY_CHARS: number = 160;
const TITLE_SUFFIX: string = ' | SundayStroke';
const SECTION_ORDER: readonly string[] = Object.keys(SUNDAY_SECTION_HEADINGS);
const ISSUE_FIELDS: readonly string[] = ['slug', 'number', 'date', 'title', 'pageTitle', 'summary', 'editorNote', 'sections'];
const SECTION_FIELDS: readonly string[] = ['key', 'items'];
const ITEM_FIELDS: readonly string[] = ['headline', 'body', 'whyItMatters', 'sourceLabel', 'sourceUrl', 'published', 'preview'];
const PREVIEW_FIELDS: readonly string[] = ['title', 'siteName', 'description', 'image'];
const DISC_GOLF_SECTION: string = SUNDAY_SECTION_HEADINGS.tracer;

export function cleanHttps(value: string, base?: string): string | null {
  const url = value === '' ? null : URL.parse(value, base);
  return url?.protocol === 'https:' && url.username === '' && url.password === '' ? url.href : null;
}

export function previewShown(preview: SundayPreview): boolean {
  const text = [preview.title, preview.siteName, preview.description].join(' ');
  const clean = promotionReasons(text).length === 0 && !COPY_RULES.some((rule) => rule.pattern.test(text));
  return preview.title !== '' && clean && (preview.image === null || cleanHttps(preview.image) !== null);
}

function withoutAbbreviations(text: string): string {
  const end = text.trimEnd().length;
  return text.replace(ABBREVIATIONS, (abbreviation: string, at: number) => (at + abbreviation.length >= end ? abbreviation : 'ABBR'));
}

export function sentenceCount(text: string): number {
  return (withoutAbbreviations(text).trim().match(SENTENCE_END) ?? []).length;
}

function itemText(item: SundayItem): string {
  return [item.headline, item.body, item.whyItMatters ?? ''].join(' ');
}

function sectionText(section: SundaySection): string {
  return section.items.map(itemText).join(' ');
}

export function rangeProblem(count: number, range: WordRange, label: string, unit: string): string[] {
  return count < range.min || count > range.max ? [`${label} has ${count} ${unit}; ${range.min} to ${range.max} allowed`] : [];
}

export function wordProblem(text: string, range: WordRange, label: string): string[] {
  return rangeProblem(wordCount(text), range, label, 'words');
}

export function numberingProblems(issue: IssueHeader, context: IssueContext): string[] {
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

function headerProblems(issue: SundayIssue, context: RuleContext): string[] {
  const problems = numberingProblems(issue, context);
  if (issue.editorNote === null) problems.push("the issue has no editor's note");
  else problems.push(...wordProblem(issue.editorNote, NOTE_WORDS, "the editor's note"));
  const outsideDiscGolf = [issue.title, issue.pageTitle, issue.summary, issue.editorNote ?? ''];
  if (outsideDiscGolf.some((text) => DISC_GOLF_WORDS.test(text))) problems.push(`disc golf is named outside the ${DISC_GOLF_SECTION} section`);
  return problems;
}

export function storyWindow(issueDate: string): StoryWindow {
  if (!isSunday(issueDate)) return { from: new Date(0), to: new Date(0) };
  return { from: madridMidnight(addDays(issueDate, -ITEM_WINDOW_DAYS)), to: madridMidnight(addDays(issueDate, 1)) };
}

function itemProblems(section: SundaySection, byUrl: ReadonlyMap<string, Candidate>, seen: Set<string>, window: StoryWindow): string[] {
  const problems: string[] = [];
  if (section.items.length === 0) problems.push(`the ${section.key} section is empty; drop it`);
  if (section.key === 'golf' && DISC_GOLF_WORDS.test(sectionText(section))) problems.push('disc golf is named in the Golf section');
  for (const item of section.items) {
    const label = `"${item.headline}"`;
    if (item.headline.trim() === '') problems.push('an item has no headline');
    problems.push(...wordProblem(item.body, BODY_WORDS, label));
    if (item.whyItMatters === null) problems.push(`${label} has no line on why it matters`);
    else {
      const sentences = sentenceCount(item.whyItMatters);
      if (sentences !== 1) problems.push(`${label} says why it matters in ${sentences} sentences; one allowed`);
      problems.push(...wordProblem(item.whyItMatters, WHY_WORDS, `${label}'s line on why it matters`));
    }
    if (item.preview !== null && !previewShown(item.preview)) problems.push(`${label} has a preview code would not fill`);
    if (seen.has(item.sourceUrl)) problems.push(`${label} repeats a source`);
    seen.add(item.sourceUrl);
    const candidate = byUrl.get(item.sourceUrl);
    if (candidate === undefined) {
      problems.push(`${label} links ${item.sourceUrl}, which is not one of this week's collected stories`);
      continue;
    }
    if (candidate.section !== section.key) problems.push(`${label} comes from ${candidate.sourceName}, which belongs in the ${candidate.section} section`);
    if (item.sourceLabel !== candidate.sourceName) problems.push(`${label} must credit "${candidate.sourceName}"`);
    const published = new Date(candidate.published);
    if (!(published >= window.from && published < window.to)) problems.push(`${label} was published ${candidate.published}, outside the ${ITEM_WINDOW_DAYS} days before the issue`);
    const day = madridDay(published).date;
    if (item.published !== day) problems.push(`${label} must carry its source's date, ${day}`);
    const sourceText = [candidate.title, candidate.excerpt, item.preview?.title ?? '', item.preview?.description ?? ''].join(' ');
    const copied = copiedRun(itemText(item), sourceText);
    if (copied !== null) problems.push(`${label} copies its source word for word: "${copied}"`);
  }
  return problems;
}

interface WrittenText {
  label: string;
  text: string;
}

function writtenTexts(issue: SundayIssue): readonly WrittenText[] {
  const header: WrittenText[] = [
    { label: 'the page title', text: issue.pageTitle },
    { label: 'the summary', text: issue.summary },
    { label: "the editor's note", text: issue.editorNote ?? '' },
  ];
  const items = issue.sections.flatMap((section) => section.items.map((item) => ({ label: `"${item.headline}"`, text: itemText(item) })));
  return [...header, ...items];
}

export function tellProblems(issue: SundayIssue): string[] {
  return writtenTexts(issue).flatMap(({ label, text }) => aiTellsIn(text).map((tell) => `${label} keeps ${tell}`));
}

function escaped(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const CREDIT_BEFORE: string = '(?:according to|reported by|read (?:it|more|the full story) (?:at|on))';
const CREDIT_AFTER: string = "(?:'s|’s|'|’)?\\s+(?:report|reports|reported|reporting|story|article|piece|writes|wrote)";

export function creditedName(text: string, names: readonly string[]): string | undefined {
  return names.filter((name) => name.trim() !== '').find((name) => {
    const credit = new RegExp(`(?<!\\w)${CREDIT_BEFORE}\\s+(?:the\\s+)?${escaped(name)}(?!\\w)|(?<!\\w)${escaped(name)}${CREDIT_AFTER}\\b`, 'i');
    return credit.test(text);
  });
}

function creditedSource(item: SundayItem): string | undefined {
  return creditedName(itemText(item), [item.sourceLabel, item.preview?.siteName ?? '']);
}

function sourceNameProblems(issue: SundayIssue): string[] {
  return issue.sections.flatMap((section) =>
    section.items.flatMap((item) => {
      const credited = creditedSource(item);
      return credited === undefined ? [] : [`"${item.headline}" credits ${credited} in its text; its source card already names it`];
    }),
  );
}

export function copyReasons(texts: readonly string[]): string[] {
  const broken = COPY_RULES.filter((rule) => texts.some((text) => rule.pattern.test(text))).map((rule) => rule.reason);
  const promoting = [...new Set(texts.flatMap(promotionReasons))];
  return [...broken, ...promoting];
}

function copyProblems(issue: SundayIssue): string[] {
  const texts = [issue.title, issue.pageTitle, issue.summary, issue.editorNote ?? '', ...issue.sections.map(sectionText)];
  return copyReasons(texts).map((reason) => `the copy ${reason}`);
}

function fieldProblem(value: unknown, fields: readonly string[], label: string): string[] {
  if (isRecord(value) && hasExactKeys(value, fields)) return [];
  return [`${label} must have exactly the fields ${fields.join(', ')}`];
}

export function shapeProblems(value: unknown): readonly string[] {
  const problems = fieldProblem(value, ISSUE_FIELDS, 'the issue');
  const sections = isRecord(value) && Array.isArray(value.sections) ? value.sections : [];
  for (const section of sections) {
    problems.push(...fieldProblem(section, SECTION_FIELDS, 'each section'));
    const items = isRecord(section) && Array.isArray(section.items) ? section.items : [];
    for (const item of items) {
      problems.push(...fieldProblem(item, ITEM_FIELDS, 'each item'));
      const preview = isRecord(item) ? item.preview : null;
      if (preview !== null) problems.push(...fieldProblem(preview, PREVIEW_FIELDS, 'each preview'));
    }
  }
  return [...new Set(problems)];
}

export function issueFileProblems(json: unknown, issue: SundayIssue, context: RuleContext): readonly string[] {
  return [...shapeProblems(json), ...issueProblems(issue, context)];
}

export function issueProblems(issue: SundayIssue, context: RuleContext): readonly string[] {
  const problems = [...headerProblems(issue, context), ...copyProblems(issue), ...tellProblems(issue), ...sourceNameProblems(issue)];
  const keys = issue.sections.map((section) => section.key);
  const ordered = SECTION_ORDER.filter((key) => keys.some((present) => present === key));
  if (new Set(keys).size !== keys.length || keys.join() !== ordered.join()) problems.push(`sections must be Golf, then ${DISC_GOLF_SECTION}, each at most once`);
  const total = issue.sections.reduce((sum, section) => sum + section.items.length, 0);
  if (total < context.minItems || total > MAX_ITEMS) problems.push(`${total} items; ${context.minItems} to ${MAX_ITEMS} allowed`);
  const byUrl = new Map(context.candidates.candidates.map((candidate) => [candidate.link, candidate]));
  const seen = new Set<string>();
  const window = storyWindow(issue.slug);
  for (const section of issue.sections) problems.push(...itemProblems(section, byUrl, seen, window));
  return problems;
}
