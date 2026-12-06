import type { SundayDrawing } from './sundayDrawing.ts';

export type SundaySectionKey = 'golf' | 'tracer';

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

export interface SundayIssueHeader {
  slug: string;
  number: number;
  date: string;
  title: string;
  pageTitle: string;
  summary: string;
}

export interface SundayIssue extends SundayIssueHeader {
  editorNote: string | null;
  sections: readonly SundaySection[];
}

export interface SundaySource {
  label: string;
  url: string;
  published: string | null;
  preview: SundayPreview | null;
}

export interface SundayLeadStory {
  headline: string;
  paragraphs: readonly string[];
  take: string;
  source: SundaySource;
}

export interface SundayRuleOfWeek {
  headline: string;
  ruleNumber: string;
  ruleUrl: string;
  paragraphs: readonly string[];
  diagram: SundayDrawing;
}

export interface SundayDrill {
  headline: string;
  paragraphs: readonly string[];
  steps: readonly string[];
  drawing: SundayDrawing;
}

export interface SundayQuickHit {
  headline: string;
  text: string;
  source: SundaySource;
}

export interface SundayEvent {
  name: string;
  dates: string;
  venue: string;
  url: string;
}

export interface SundayLongIssue extends SundayIssueHeader {
  format: 'long';
  lead: SundayLeadStory;
  rule: SundayRuleOfWeek;
  drill: SundayDrill;
  quickHits: readonly SundayQuickHit[];
  events: readonly SundayEvent[];
}

export type SundayEdition = SundayIssue | SundayLongIssue;

export interface SundayContentsEntry {
  anchor: string;
  title: string;
}

export interface SundayContentsGroup {
  heading: SundayContentsEntry | null;
  entries: readonly SundayContentsEntry[];
}
