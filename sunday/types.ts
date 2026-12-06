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

export interface ItemVerdict {
  sourceUrl: string;
  verdict: VerdictKind;
  reason: string;
}

export type NoteVerdict = Omit<ItemVerdict, 'sourceUrl'>;

export interface CheckReply {
  editorNote: NoteVerdict;
  verdicts: readonly ItemVerdict[];
}

export interface LongCheckReply {
  lead: NoteVerdict;
  rule: NoteVerdict;
  drill: NoteVerdict;
  quickHits: readonly ItemVerdict[];
  events: readonly ItemVerdict[];
}

export interface CheckRecord {
  issueDate: string;
  issueHash: string;
  checkedAt: string;
  verdicts: readonly ItemVerdict[];
}

export interface CheckedHash {
  issueDate: string;
  issueHash: string;
}

export interface LongCheckRecord extends CheckedHash {
  checkedAt: string;
  lead: NoteVerdict;
  rule: NoteVerdict;
  drill: NoteVerdict;
  links: readonly ItemVerdict[];
}

export type FactCheckPart = 'text' | 'alt';

export interface FactCheckFact {
  part: FactCheckPart;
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

export const STEPS: readonly Step[] = ['find', 'write', 'check', 'open-pr', 'report'];

export interface StopRecord {
  issueDate: string;
  step: Step;
  reason: string;
  at: string;
}

export interface RunAlerts {
  failedSteps: readonly Step[];
  liveAnnounced: boolean;
}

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
