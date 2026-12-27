export interface Clip {
  src: string;
  poster: string;
  label: string;
}

export interface BeforeAfterClips {
  before: Clip;
  after: Clip;
}

export interface TutorialImage {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface ScreenMark {
  x: number;
  y: number;
  label: string;
}

export interface MarkedScreenshot {
  image: TutorialImage;
  caption: string;
  marks: readonly ScreenMark[];
}

export interface TutorialLink {
  href: string;
  label: string;
}

export type TutorialCategory = 'golf' | 'disc-golf' | 'editing';

export interface ParagraphBlock {
  kind: 'paragraph';
  text: string;
}

export interface SubheadingBlock {
  kind: 'subheading';
  text: string;
}

export interface StepsBlock {
  kind: 'steps';
  items: readonly string[];
}

export interface TipsBlock {
  kind: 'tips';
  items: readonly string[];
}

export interface LinkedBlock {
  kind: 'linked';
  before: string;
  link: TutorialLink;
  after: string;
}

export interface ScreenshotBlock {
  kind: 'screenshot';
  shot: MarkedScreenshot;
}

export interface FigureRow {
  label: string;
  value: string;
}

export interface FiguresBlock {
  kind: 'figures';
  rows: readonly FigureRow[];
}

export type TutorialBlock = ParagraphBlock | SubheadingBlock | StepsBlock | TipsBlock | LinkedBlock | ScreenshotBlock | FiguresBlock;

export interface TutorialSection {
  heading: string;
  blocks: readonly TutorialBlock[];
}

export interface TroubleshootingItem {
  problem: string;
  cause: string;
  fix: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface Tutorial {
  slug: string;
  category: TutorialCategory;
  title: string;
  pageTitle: string;
  description: string;
  summary: string;
  answer: readonly string[];
  clips: BeforeAfterClips;
  card: TutorialImage;
  sections: readonly TutorialSection[];
  faqs: readonly FaqItem[];
  relatedSlugs: readonly string[];
  productLink: TutorialLink;
}

export interface MovedGuide {
  slug: string;
  target: string;
}

export interface TracingModeRow {
  clip: string;
  mode: string;
  guideSlug: string;
  guideLabel: string;
}

export interface ShotTypeRow {
  shotType: string;
  use: string;
  tracking: string;
}

export interface CorrectionToolRow {
  tool: string;
  effect: string;
  useWhen: string;
}

export interface ThrowRow {
  throwType: string;
  expectedLine: string;
  lookClosely: string;
}

export interface FilmingPositionRow {
  shot: string;
  stand: string;
  keepInFrame: string;
}
