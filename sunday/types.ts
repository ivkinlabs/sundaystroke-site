import type { SundaySectionKey } from '../src/types/sunday.ts';

export interface FeedSource {
  name: string;
  feedUrl: string;
  section: SundaySectionKey;
}

export interface FeedEntry {
  title: string;
  link: string;
  published: string;
  excerpt: string;
}

export interface Candidate extends FeedEntry {
  sourceName: string;
  section: SundaySectionKey;
}

export interface FeedFailure {
  sourceName: string;
  reason: string;
}

export interface CandidateFile {
  issueDate: string;
  collectedAt: string;
  since: string;
  candidates: readonly Candidate[];
  failures: readonly FeedFailure[];
}

export type VerdictKind = 'confirmed' | 'rejected';

export interface PartVerdict {
  verdict: VerdictKind;
  reason: string;
}

export interface LinkVerdict extends PartVerdict {
  url: string;
}

export interface CheckReply {
  lead: PartVerdict;
  rule: PartVerdict;
  drill: PartVerdict;
  quickHits: readonly LinkVerdict[];
  events: readonly LinkVerdict[];
}

export interface CheckRecord {
  issueDate: string;
  issueHash: string;
  checkedAt: string;
  reply: CheckReply;
}

export interface FactCheckFact {
  part: 'text' | 'alt';
  claim: string;
  source: string;
}

export interface FactCheckPage {
  page: string;
  facts: readonly FactCheckFact[];
}

export interface MadridDay {
  date: string;
  weekday: number;
  hour: number;
}

export type Step = 'find' | 'write' | 'check' | 'open-pr' | 'report';

export type IssueState = 'none' | 'open-pr' | 'merged';

export interface PlanFacts {
  today: MadridDay;
  issueState: IssueState;
  candidatesCollected: boolean;
  publishedIssues: number;
  reportSent: boolean;
}

export interface IssueProgress {
  checked: boolean;
}

export interface Plan {
  issueDate: string;
  steps: readonly Step[];
}
