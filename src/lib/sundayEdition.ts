import { hasExactKeys, isRecord } from './guards.ts';
import type { Fields } from './guards.ts';
import { drawingProblems } from './sundayDrawingRules.ts';
import { isPreview, parseIssue } from './sundayIssue.ts';
import type { SundayEdition, SundayIssue, SundayLongIssue } from '../types/sunday.ts';

const LONG_FORMAT: SundayLongIssue['format'] = 'long';
const ISSUE_FIELDS: readonly string[] = ['format', 'slug', 'number', 'date', 'title', 'pageTitle', 'summary', 'lead', 'rule', 'drill', 'quickHits', 'events'];
const HEADER_TEXTS: readonly string[] = ['slug', 'date', 'title', 'pageTitle', 'summary'];
const LEAD_FIELDS: readonly string[] = ['headline', 'paragraphs', 'take', 'source'];
const RULE_FIELDS: readonly string[] = ['headline', 'ruleNumber', 'ruleUrl', 'paragraphs', 'diagram'];
const DRILL_FIELDS: readonly string[] = ['headline', 'paragraphs', 'steps', 'drawing'];
const QUICK_HIT_FIELDS: readonly string[] = ['headline', 'text', 'source'];
const SOURCE_FIELDS: readonly string[] = ['label', 'url', 'published', 'preview'];
const ISO_DAY: RegExp = /^\d{4}-\d{2}-\d{2}$/;
const EVENT_FIELDS: readonly string[] = ['name', 'dates', 'venue', 'url'];

function textProblems(value: Fields, keys: readonly string[], label: string): string[] {
  return keys.filter((key) => typeof value[key] !== 'string' || value[key].trim() === '').map((key) => `${label} ${key} must be text`);
}

function httpsProblems(value: unknown, label: string): string[] {
  return typeof value === 'string' && URL.parse(value)?.protocol === 'https:' ? [] : [`${label} must be an https link`];
}

function listProblems(value: unknown, label: string): string[] {
  if (!Array.isArray(value) || value.length === 0) return [`${label} must be a list with at least one entry`];
  return value.every((entry) => typeof entry === 'string' && entry.trim() !== '') ? [] : [`${label} must hold text only`];
}

function partProblems(value: unknown, fields: readonly string[], label: string, check: (part: Fields) => string[]): string[] {
  if (!isRecord(value)) return [`${label} is missing`];
  if (!hasExactKeys(value, fields)) return [`${label} fields must be ${fields.join(', ')}`];
  return check(value);
}

function sourceProblems(value: unknown, label: string): string[] {
  return partProblems(value, SOURCE_FIELDS, label, (source) => [
    ...textProblems(source, ['label'], label),
    ...httpsProblems(source.url, `${label} url`),
    ...(source.published === null || (typeof source.published === 'string' && ISO_DAY.test(source.published)) ? [] : [`${label} published must be a yyyy-mm-dd date or null`]),
    ...(source.preview === null || isPreview(source.preview) ? [] : [`${label} preview must be a preview or null`]),
  ]);
}

function leadProblems(value: unknown): string[] {
  return partProblems(value, LEAD_FIELDS, 'the lead story', (lead) => [
    ...textProblems(lead, ['headline', 'take'], 'the lead story'),
    ...listProblems(lead.paragraphs, 'the lead story paragraphs'),
    ...sourceProblems(lead.source, 'the lead story source'),
  ]);
}

function ruleProblems(value: unknown): string[] {
  return partProblems(value, RULE_FIELDS, 'the rule of the week', (rule) => [
    ...textProblems(rule, ['headline', 'ruleNumber'], 'the rule of the week'),
    ...httpsProblems(rule.ruleUrl, 'the rule of the week ruleUrl'),
    ...listProblems(rule.paragraphs, 'the rule of the week paragraphs'),
    ...drawingProblems(rule.diagram, 'rule diagram'),
  ]);
}

function drillProblems(value: unknown): string[] {
  return partProblems(value, DRILL_FIELDS, 'the drill', (drill) => [
    ...textProblems(drill, ['headline'], 'the drill'),
    ...listProblems(drill.paragraphs, 'the drill paragraphs'),
    ...listProblems(drill.steps, 'the drill steps'),
    ...drawingProblems(drill.drawing, 'drill drawing'),
  ]);
}

function entriesProblems(value: unknown, label: string, entryLabel: string, entry: (item: unknown, name: string) => string[]): string[] {
  if (!Array.isArray(value)) return [`${label} must be a list`];
  return value.flatMap((item, at) => entry(item, `${entryLabel} ${at + 1}`));
}

function quickHitProblems(value: unknown, label: string): string[] {
  return partProblems(value, QUICK_HIT_FIELDS, label, (hit) => [...textProblems(hit, ['headline', 'text'], label), ...sourceProblems(hit.source, `${label} source`)]);
}

function eventProblems(value: unknown, label: string): string[] {
  return partProblems(value, EVENT_FIELDS, label, (event) => [...textProblems(event, ['name', 'dates', 'venue'], label), ...httpsProblems(event.url, `${label} url`)]);
}

export function longIssueProblems(value: unknown): readonly string[] {
  if (!isRecord(value)) return ['the issue is not an object'];
  const problems: string[] = [];
  if (!hasExactKeys(value, ISSUE_FIELDS)) problems.push(`the issue has fields it does not use or misses one; fields must be ${ISSUE_FIELDS.join(', ')}`);
  if (value.format !== LONG_FORMAT) problems.push(`the issue format must be ${LONG_FORMAT}`);
  problems.push(...textProblems(value, HEADER_TEXTS, 'the issue'));
  if (!Number.isInteger(value.number) || typeof value.number !== 'number' || value.number < 1) problems.push('the issue number must be a whole number from 1');
  problems.push(
    ...leadProblems(value.lead),
    ...ruleProblems(value.rule),
    ...drillProblems(value.drill),
    ...entriesProblems(value.quickHits, 'quick hits', 'quick hit', quickHitProblems),
    ...entriesProblems(value.events, 'events', 'event', eventProblems),
  );
  return problems;
}

function isLongIssueValue(value: unknown): value is SundayLongIssue {
  return longIssueProblems(value).length === 0;
}

export function isLongIssue(edition: SundayEdition): edition is SundayLongIssue {
  return 'format' in edition && edition.format === LONG_FORMAT;
}

export function parseEdition(json: string, label: string): SundayEdition {
  const value: unknown = JSON.parse(json);
  if (!isRecord(value) || value.format !== LONG_FORMAT) return parseIssue(json, label);
  if (isLongIssueValue(value)) return value;
  throw new Error(`${label} is not a long Sunday issue: ${longIssueProblems(value).join('; ')}`);
}

export function storyIssues(editions: readonly SundayEdition[]): readonly SundayIssue[] {
  return editions.filter((edition): edition is SundayIssue => !isLongIssue(edition));
}
