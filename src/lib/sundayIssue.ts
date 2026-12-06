import { hasExactKeys, hasStrings, isRecord } from './guards.ts';
import { isDrawing } from './sundayDrawingRules.ts';
import type { Fields } from './guards.ts';
import type {
  SundayDrill,
  SundayEvent,
  SundayIssue,
  SundayItem,
  SundayLead,
  SundayLongIssue,
  SundayPage,
  SundayPreview,
  SundayQuickHit,
  SundayRule,
  SundaySection,
  SundaySectionKey,
  SundaySource,
} from '../types/sunday.ts';

export const SUNDAY_SECTION_HEADINGS: Readonly<Record<SundaySectionKey, string>> = {
  golf: 'Golf',
  tracer: 'Disc golf',
};

type NewItemField = 'whyItMatters' | 'published' | 'preview';
type StoredItem = Omit<SundayItem, NewItemField> & Partial<Pick<SundayItem, NewItemField>>;

interface StoredSection extends Omit<SundaySection, 'items'> {
  items: readonly StoredItem[];
}

interface StoredIssue extends Omit<SundayIssue, 'editorNote' | 'sections'>, Partial<Pick<SundayIssue, 'editorNote'>> {
  sections: readonly StoredSection[];
}

function isTextOrMissing(value: unknown): boolean {
  return value === undefined || value === null || typeof value === 'string';
}

function isPreview(value: unknown): value is SundayPreview {
  return isRecord(value) && hasStrings(value, ['title', 'siteName', 'description']) && (value.image === null || typeof value.image === 'string');
}

function isItem(value: unknown): value is StoredItem {
  return (
    isRecord(value) &&
    hasStrings(value, ['headline', 'body', 'sourceLabel', 'sourceUrl']) &&
    isTextOrMissing(value.whyItMatters) &&
    isTextOrMissing(value.published) &&
    (value.preview === undefined || value.preview === null || isPreview(value.preview))
  );
}

function isSection(value: unknown): value is StoredSection {
  return (
    isRecord(value) &&
    (value.key === 'golf' || value.key === 'tracer') &&
    Array.isArray(value.items) &&
    value.items.every(isItem)
  );
}

export function isSundayIssue(value: unknown): value is StoredIssue {
  return (
    isRecord(value) &&
    hasStrings(value, ['slug', 'date', 'title', 'pageTitle', 'summary']) &&
    typeof value.number === 'number' &&
    isTextOrMissing(value.editorNote) &&
    Array.isArray(value.sections) &&
    value.sections.every(isSection)
  );
}

function withNulls(item: StoredItem): SundayItem {
  return { ...item, whyItMatters: item.whyItMatters ?? null, published: item.published ?? null, preview: item.preview ?? null };
}

function classicIssue(value: StoredIssue): SundayIssue {
  return { ...value, editorNote: value.editorNote ?? null, sections: value.sections.map((section) => ({ ...section, items: section.items.map(withNulls) })) };
}

export function parseIssue(json: string, label: string): SundayIssue {
  const value: unknown = JSON.parse(json);
  if (!isSundayIssue(value)) throw new Error(`${label} is not a Sunday issue`);
  return classicIssue(value);
}

const LONG_ISSUE_FIELDS: readonly string[] = ['format', 'slug', 'number', 'date', 'title', 'pageTitle', 'summary', 'editorNote', 'lead', 'rule', 'drill', 'quickHits', 'events'];

export const QUICK_HITS: Readonly<{ min: number; max: number }> = { min: 3, max: 5 };

function isWritten(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== '';
}

function hasWritten(value: Fields, keys: readonly string[]): boolean {
  return keys.every((key) => isWritten(value[key]));
}

function isTextList(value: unknown): value is readonly string[] {
  return Array.isArray(value) && value.length > 0 && value.every(isWritten);
}

function isListOf<T>(value: unknown, guard: (entry: unknown) => entry is T): value is readonly T[] {
  return Array.isArray(value) && value.every(guard);
}

function isTextOrNull(value: unknown): boolean {
  return value === null || typeof value === 'string';
}

function isExact(value: unknown, keys: readonly string[], written: readonly string[]): value is Fields {
  return isRecord(value) && hasExactKeys(value, keys) && hasWritten(value, written);
}

function isSourcePreview(value: unknown): value is SundayPreview {
  return isExact(value, ['title', 'siteName', 'description', 'image'], ['title', 'siteName']) && typeof value.description === 'string' && isTextOrNull(value.image);
}

function isSource(value: unknown): value is SundaySource {
  return (
    isExact(value, ['label', 'url', 'published', 'preview'], ['label', 'url']) &&
    isTextOrNull(value.published) &&
    (value.preview === null || isSourcePreview(value.preview))
  );
}

function isLead(value: unknown): value is SundayLead {
  return isExact(value, ['headline', 'paragraphs', 'take', 'source'], ['headline', 'take']) && isTextList(value.paragraphs) && isSource(value.source);
}

function isRule(value: unknown): value is SundayRule {
  return (
    isExact(value, ['headline', 'reference', 'paragraphs', 'drawing', 'source'], ['headline', 'reference']) &&
    isTextList(value.paragraphs) &&
    isDrawing(value.drawing) &&
    isSource(value.source)
  );
}

function isDrill(value: unknown): value is SundayDrill {
  return isExact(value, ['headline', 'paragraphs', 'steps', 'drawing'], ['headline']) && isTextList(value.paragraphs) && isTextList(value.steps) && isDrawing(value.drawing);
}

function isQuickHit(value: unknown): value is SundayQuickHit {
  return isExact(value, ['headline', 'line', 'source'], ['headline', 'line']) && isSource(value.source);
}

function isEvent(value: unknown): value is SundayEvent {
  return isExact(value, ['name', 'dates', 'venue', 'url'], ['name', 'dates', 'venue', 'url']);
}

export function isStoredLongIssue(value: unknown): value is SundayLongIssue {
  return (
    isExact(value, LONG_ISSUE_FIELDS, ['slug', 'date', 'title', 'pageTitle', 'summary']) &&
    value.format === 'long' &&
    typeof value.number === 'number' &&
    isTextOrNull(value.editorNote) &&
    isLead(value.lead) &&
    isRule(value.rule) &&
    isDrill(value.drill) &&
    isListOf(value.quickHits, isQuickHit) &&
    value.quickHits.length >= QUICK_HITS.min &&
    value.quickHits.length <= QUICK_HITS.max &&
    isListOf(value.events, isEvent)
  );
}

export function isLongIssue(page: SundayPage): page is SundayLongIssue {
  return 'format' in page;
}

export function parsePage(json: string, label: string): SundayPage {
  const value: unknown = JSON.parse(json);
  if (isStoredLongIssue(value)) return value;
  if (isRecord(value) && value.format === undefined && isSundayIssue(value)) return classicIssue(value);
  throw new Error(`${label} is not a Sunday issue`);
}

export function sortedIssues<T extends SundayPage>(issues: readonly T[]): readonly T[] {
  return [...issues].sort((a, b) => a.number - b.number);
}

export function pagesFromFiles(files: Readonly<Record<string, string>>): readonly SundayPage[] {
  return sortedIssues(Object.entries(files).map(([path, json]) => parsePage(json, path)));
}

export function classicIssues(pages: readonly SundayPage[]): readonly SundayIssue[] {
  return pages.filter((page): page is SundayIssue => !isLongIssue(page));
}
