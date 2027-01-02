export type CrawlerPurpose = 'search' | 'user' | 'training';

export interface AiCrawler {
  userAgent: string;
  purpose: CrawlerPurpose;
}

export interface PageLink {
  path: string;
  title: string;
  summary: string;
}

export interface StoreLink {
  name: string;
  url: string;
}
