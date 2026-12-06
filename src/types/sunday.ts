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

export interface SundayIssue {
  slug: string;
  number: number;
  date: string;
  title: string;
  pageTitle: string;
  summary: string;
  editorNote: string | null;
  sections: readonly SundaySection[];
}

export interface SundaySource {
  label: string;
  url: string;
  published: string | null;
  preview: SundayPreview | null;
}

export interface SundayLead {
  headline: string;
  paragraphs: readonly string[];
  take: string;
  source: SundaySource;
}

export interface SundayRule {
  headline: string;
  reference: string;
  paragraphs: readonly string[];
  drawing: SundayDrawing;
  source: SundaySource;
}

export interface SundayDrill {
  headline: string;
  paragraphs: readonly string[];
  steps: readonly string[];
  drawing: SundayDrawing;
}

export interface SundayQuickHit {
  headline: string;
  line: string;
  source: SundaySource;
}

export interface SundayEvent {
  name: string;
  dates: string;
  venue: string;
  url: string;
}

export interface SundayLongIssue {
  format: 'long';
  slug: string;
  number: number;
  date: string;
  title: string;
  pageTitle: string;
  summary: string;
  editorNote: string | null;
  lead: SundayLead;
  rule: SundayRule;
  drill: SundayDrill;
  quickHits: readonly SundayQuickHit[];
  events: readonly SundayEvent[];
}

export type SundayPage = SundayIssue | SundayLongIssue;
