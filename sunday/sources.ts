import type { FeedSource } from './types.ts';

export const SUNDAY_SOURCES: readonly FeedSource[] = [
  { name: 'GOLF.com', feedUrl: 'https://golf.com/feed/', section: 'golf' },
  { name: 'Golf Monthly', feedUrl: 'https://www.golfmonthly.com/feeds.xml', section: 'golf' },
  { name: 'National Club Golfer', feedUrl: 'https://www.nationalclubgolfer.com/feed/', section: 'golf' },
  { name: 'BBC Sport', feedUrl: 'https://feeds.bbci.co.uk/sport/golf/rss.xml', section: 'golf' },
  { name: 'Sky Sports', feedUrl: 'https://www.skysports.com/rss/12176', section: 'golf' },
  { name: 'ESPN', feedUrl: 'https://www.espn.com/espn/rss/golf/news', section: 'golf' },
  { name: 'PDGA', feedUrl: 'https://www.pdga.com/frontpage/feed', section: 'tracer' },
  { name: 'DGPT', feedUrl: 'https://www.dgpt.com/feed/', section: 'tracer' },
];

export const PILOT_ISSUES: number = 4;
export const MIN_DRAFT_QUICK_HITS: number = 3;
export const MIN_CHECKED_QUICK_HITS: number = 2;
export const MAX_QUICK_HITS: number = 5;

export interface Range {
  min: number;
  max: number;
}

export const LEAD_WORDS: Range = { min: 280, max: 420 };
export const TAKE_WORDS: Range = { min: 70, max: 140 };
export const RULE_WORDS: Range = { min: 140, max: 240 };
export const DRILL_WORDS: Range = { min: 90, max: 180 };
export const STEP_WORDS: Range = { min: 4, max: 25 };
export const DRILL_STEPS: Range = { min: 3, max: 5 };
export const QUICK_HIT_WORDS: Range = { min: 35, max: 80 };
export const ISSUE_WORDS: Range = { min: 850, max: 1300 };
export const CAPTION_WORDS: Range = { min: 6, max: 35 };
export const ALT_WORDS: Range = { min: 6, max: 40 };
export const DRAWING_SHAPES: Range = { min: 4, max: 40 };
export const MAX_DRAWING_LABELS: number = 6;
export const LABEL_CHARS: number = 24;
export const RULE_NUMBER: RegExp = /^Rule \d{1,2}(?:\.\d{1,2}[a-z]?)?$/;

export const RULE_SOURCES: Readonly<Record<string, string>> = {
  'www.randa.org': 'R&A',
  'randa.org': 'R&A',
  'www.usga.org': 'USGA',
  'usga.org': 'USGA',
};

export const DRILL_SOURCES: Readonly<Record<string, string>> = {
  ...RULE_SOURCES,
  'golf.com': 'GOLF.com',
  'www.golfmonthly.com': 'Golf Monthly',
  'www.nationalclubgolfer.com': 'National Club Golfer',
};

export const COPIED_RUN_WORDS: number = 8;
export const ITEM_WINDOW_DAYS: number = 7;
export const EXCERPT_CHARS: number = 280;
export const SITE_ORIGIN: string = 'https://sundaystroke.com';
export const SITE_REPO: string = 'ivkinlabs/sundaystroke-site';
export const FACTORY_RUNTIME: string = '/Users/ivkin/my/factory-runtime';
export const FIRST_AUTOMATED_ISSUE: string = '2026-11-15';
export const CHECKER_MODEL: string = 'claude-opus-5-5';
export const DISC_GOLF_WORDS: RegExp = /disc\s*golf|\bPDGA\b|\bDGPT\b/i;

export interface CopyRule {
  pattern: RegExp;
  reason: string;
}

export const COPY_RULES: readonly CopyRule[] = [
  { pattern: /baseball/i, reason: 'names baseball' },
  { pattern: /shot\s*tracer/i, reason: 'puts "shot" before "tracer"' },
  { pattern: /\b(?:measures?|measuring|calculates?|calculating|tracks?|tracking)\b[^.]{0,40}\bdistance/i, reason: 'claims something measures distance' },
];
