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

export interface CaptionedImage extends TutorialImage {
  caption: string;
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

export interface TutorialSetting {
  name: string;
  value: string;
  when: string;
}

export interface TutorialLink {
  href: string;
  label: string;
}

export type TutorialCategory = 'golf' | 'disc-golf' | 'editing';

export interface TutorialCategoryGroup {
  category: TutorialCategory;
  heading: string;
  intro: string;
}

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

interface TutorialBase {
  slug: string;
  category: TutorialCategory;
  title: string;
  pageTitle: string;
  description: string;
  summary: string;
  sections: readonly TutorialSection[];
  faqs: readonly FaqItem[];
  relatedSlugs: readonly string[];
  productLink: TutorialLink;
}

export interface ClassicTutorial extends TutorialBase {
  shape: 'classic';
  intro: readonly string[];
  hero: CaptionedImage | null;
  clips: readonly Clip[];
  settings: readonly TutorialSetting[];
  troubleshooting: readonly TroubleshootingItem[];
}

export interface WorkedTutorial extends TutorialBase {
  shape: 'worked';
  answer: readonly string[];
  clips: BeforeAfterClips;
}

export type Tutorial = ClassicTutorial | WorkedTutorial;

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
