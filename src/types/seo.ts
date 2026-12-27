import type { AppKey } from './apps';
import type { FaqItem } from './tutorial';

export type PageSeo =
  | { kind: 'page' }
  | { kind: 'home' }
  | { kind: 'app'; app: AppKey }
  | { kind: 'collection' }
  | { kind: 'pricing' }
  | { kind: 'notFound' }
  | { kind: 'article'; headline: string; published: string; modified: string };

export type SocialImageType = 'image/jpeg' | 'image/png';

export interface SocialImage {
  path: string;
  type: SocialImageType;
  alt: string;
  width: number;
  height: number;
}

export interface AppRequirements {
  minimumIos: string;
  downloadSize: string;
}

export interface AppEntity {
  name: string;
  description: string;
  category: string;
  pagePath: string;
  image: SocialImage;
  requirements: AppRequirements;
}

export interface Crumb {
  name: string;
  path: string;
}

export interface PageFacts {
  path: string;
  title: string;
  description: string;
  image: SocialImage;
  seo: PageSeo;
  faqs: readonly FaqItem[];
}

export type JsonLdValue = string | number | boolean | readonly JsonLdValue[] | JsonLdObject;

export interface JsonLdObject {
  readonly [key: string]: JsonLdValue;
}
