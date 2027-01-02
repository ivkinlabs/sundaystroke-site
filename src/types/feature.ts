import type { StoreKey, StoreTarget } from './apps';
import type { FaqItem } from './tutorial';

export interface Highlight {
  tag: string;
  title: string;
  body: string;
}

export interface Picture {
  src: string;
  alt: string;
}

export interface PictureCard {
  title: string;
  body: string;
  picture: Picture;
}

export type EffectAccess = 'Free' | 'Premium';

export interface EffectTile {
  name: string;
  access: EffectAccess;
  picture: Picture;
}

export interface EffectGroup {
  title: string;
  body: string;
  tiles: readonly EffectTile[];
}

export interface PlanColumn {
  name: string;
  items: readonly string[];
}

export interface MediaItem extends Picture {
  caption: string;
}

export interface FeaturePageProps {
  pageTitle: string;
  description: string;
  eyebrow: string;
  headline: string;
  accent: string;
  lead: string;
  target: StoreTarget;
  firstStore: StoreKey;
  highlights: readonly PictureCard[];
  plans: readonly PlanColumn[];
  media: readonly MediaItem[];
  faqs: readonly FaqItem[];
}
