import { hasStrings, isRecord } from './guards.ts';
import { LINE_STYLES, MARKS, SECTION_KEYS, SURFACES } from '../types/sunday.ts';
import type {
  SundayBriefIssue,
  SundayDrill,
  SundayIllustration,
  SundayIssue,
  SundayItem,
  SundayLead,
  SundayLongIssue,
  SundayPoint,
  SundayPreview,
  SundayQuickHit,
  SundayRule,
  SundaySection,
  SundaySectionKey,
  SundayShape,
} from '../types/sunday.ts';

export const SUNDAY_SECTION_HEADINGS: Readonly<Record<SundaySectionKey, string>> = {
  golf: 'Golf',
  tracer: 'Disc golf',
};

function isOneOf(list: readonly string[], value: unknown): boolean {
  return typeof value === 'string' && list.includes(value);
}

type NewItemField = 'whyItMatters' | 'published' | 'preview';
type StoredItem = Omit<SundayItem, NewItemField> & Partial<Pick<SundayItem, NewItemField>>;

interface StoredSection extends Omit<SundaySection, 'items'> {
  items: readonly StoredItem[];
}

interface StoredBriefIssue extends Omit<SundayBriefIssue, 'format' | 'editorNote' | 'sections'>, Partial<Pick<SundayBriefIssue, 'editorNote'>> {
  sections: readonly StoredSection[];
}

const HEADER_STRINGS: readonly string[] = ['slug', 'date', 'title', 'pageTitle', 'summary'];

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
    isOneOf(SECTION_KEYS, value.key) &&
    Array.isArray(value.items) &&
    value.items.every(isItem)
  );
}

function hasHeader(value: Readonly<Record<string, unknown>>): boolean {
  return hasStrings(value, HEADER_STRINGS) && typeof value.number === 'number';
}

function isBriefIssue(value: unknown): value is StoredBriefIssue {
  return (
    isRecord(value) &&
    value.format === undefined &&
    hasHeader(value) &&
    isTextOrMissing(value.editorNote) &&
    Array.isArray(value.sections) &&
    value.sections.every(isSection)
  );
}

function isPoint(value: unknown): value is SundayPoint {
  return Array.isArray(value) && value.length === 2 && value.every((coordinate) => typeof coordinate === 'number' && Number.isFinite(coordinate));
}

function isPoints(value: unknown): value is readonly SundayPoint[] {
  return Array.isArray(value) && value.every(isPoint);
}

export function isShape(value: unknown): value is SundayShape {
  if (!isRecord(value)) return false;
  switch (value.kind) {
    case 'area':
      return isOneOf(SURFACES, value.surface) && isPoints(value.points);
    case 'mark':
      return isOneOf(MARKS, value.mark) && isPoint(value.at);
    case 'line':
      return isOneOf(LINE_STYLES, value.style) && typeof value.arrow === 'boolean' && isPoints(value.points);
    case 'label':
      return typeof value.text === 'string' && isPoint(value.at);
    default:
      return false;
  }
}

function isIllustration(value: unknown): value is SundayIllustration {
  return isRecord(value) && hasStrings(value, ['alt', 'caption']) && Array.isArray(value.shapes) && value.shapes.every(isShape);
}

function isNewsSource(value: Readonly<Record<string, unknown>>): boolean {
  return hasStrings(value, ['sourceLabel', 'sourceUrl', 'published']) && (value.preview === null || isPreview(value.preview));
}

function isLead(value: unknown): value is SundayLead {
  return isRecord(value) && isNewsSource(value) && hasStrings(value, ['headline', 'body', 'take']);
}

function isRule(value: unknown): value is SundayRule {
  return isRecord(value) && hasStrings(value, ['headline', 'rule', 'body', 'sourceLabel', 'sourceUrl']) && isIllustration(value.diagram);
}

function isDrill(value: unknown): value is SundayDrill {
  return (
    isRecord(value) &&
    hasStrings(value, ['headline', 'body', 'sourceLabel', 'sourceUrl']) &&
    Array.isArray(value.steps) &&
    value.steps.every((step) => typeof step === 'string') &&
    isIllustration(value.drawing)
  );
}

export function isQuickHit(value: unknown): value is SundayQuickHit {
  return isRecord(value) && isNewsSource(value) && hasStrings(value, ['headline', 'body']) && isOneOf(SECTION_KEYS, value.section);
}

function isLongIssue(value: unknown): value is SundayLongIssue {
  return (
    isRecord(value) &&
    value.format === 'long' &&
    hasHeader(value) &&
    isLead(value.lead) &&
    isRule(value.rule) &&
    isDrill(value.drill) &&
    Array.isArray(value.quickHits) &&
    value.quickHits.every(isQuickHit)
  );
}

function withNulls(item: StoredItem): SundayItem {
  return { ...item, whyItMatters: item.whyItMatters ?? null, published: item.published ?? null, preview: item.preview ?? null };
}

export function parseIssue(json: string, label: string): SundayIssue {
  const value: unknown = JSON.parse(json);
  if (isLongIssue(value)) return value;
  if (!isBriefIssue(value)) throw new Error(`${label} is not a Sunday issue`);
  return {
    ...value,
    format: 'brief',
    editorNote: value.editorNote ?? null,
    sections: value.sections.map((section) => ({ ...section, items: section.items.map(withNulls) })),
  };
}

export function sortedIssues(issues: readonly SundayIssue[]): readonly SundayIssue[] {
  return [...issues].sort((a, b) => a.number - b.number);
}

export function paragraphs(text: string): readonly string[] {
  return text.split(/\n\s*\n/).map((paragraph) => paragraph.trim()).filter((paragraph) => paragraph !== '');
}
