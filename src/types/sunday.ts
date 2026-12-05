export const SECTION_KEYS = ['golf', 'tracer'] as const;

export type SundaySectionKey = (typeof SECTION_KEYS)[number];

export interface SundayPreview {
  title: string;
  siteName: string;
  description: string;
  image: string | null;
}

export interface SundayItem {
  headline: string;
  body: string;
  whyItMatters: string | null;
  sourceLabel: string;
  sourceUrl: string;
  published: string | null;
  preview: SundayPreview | null;
}

export interface SundaySection {
  key: SundaySectionKey;
  items: readonly SundayItem[];
}

interface SundayIssueHeader {
  slug: string;
  number: number;
  date: string;
  title: string;
  pageTitle: string;
  summary: string;
}

export interface SundayBriefIssue extends SundayIssueHeader {
  format: 'brief';
  editorNote: string | null;
  sections: readonly SundaySection[];
}

export type SundayPoint = readonly [number, number];

export const SURFACES = ['fairway', 'rough', 'green', 'bunker', 'water', 'tee'] as const;

export const MARKS = ['ball', 'flag', 'peg', 'target', 'player'] as const;

export const LINE_STYLES = ['flight', 'roll', 'aim', 'measure'] as const;

export type SundaySurface = (typeof SURFACES)[number];

export type SundayMarkKind = (typeof MARKS)[number];

export type SundayLineStyle = (typeof LINE_STYLES)[number];

export interface SundayArea {
  kind: 'area';
  surface: SundaySurface;
  points: readonly SundayPoint[];
}

export interface SundayMark {
  kind: 'mark';
  mark: SundayMarkKind;
  at: SundayPoint;
}

export interface SundayLine {
  kind: 'line';
  style: SundayLineStyle;
  arrow: boolean;
  points: readonly SundayPoint[];
}

export interface SundayLabel {
  kind: 'label';
  at: SundayPoint;
  text: string;
}

export type SundayShape = SundayArea | SundayMark | SundayLine | SundayLabel;

export interface SundayIllustration {
  alt: string;
  caption: string;
  shapes: readonly SundayShape[];
}

export interface SundaySource {
  sourceLabel: string;
  sourceUrl: string;
}

export interface SundayNewsSource extends SundaySource {
  published: string;
  preview: SundayPreview | null;
}

export interface SundayLead extends SundayNewsSource {
  headline: string;
  body: string;
  take: string;
}

export interface SundayRule extends SundaySource {
  headline: string;
  rule: string;
  body: string;
  diagram: SundayIllustration;
}

export interface SundayDrill extends SundaySource {
  headline: string;
  body: string;
  steps: readonly string[];
  drawing: SundayIllustration;
}

export interface SundayQuickHit extends SundayNewsSource {
  section: SundaySectionKey;
  headline: string;
  body: string;
}

export interface SundayLongIssue extends SundayIssueHeader {
  format: 'long';
  lead: SundayLead;
  rule: SundayRule;
  drill: SundayDrill;
  quickHits: readonly SundayQuickHit[];
}

export type SundayIssue = SundayBriefIssue | SundayLongIssue;

export type SundayCitation = Pick<SundayItem, 'sourceLabel' | 'sourceUrl' | 'published' | 'preview'>;
