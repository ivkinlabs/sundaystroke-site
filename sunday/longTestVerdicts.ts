import { LONG_DRAFT } from './longTestIssue.ts';
import type { ItemVerdict, NoteVerdict } from './types.ts';

export const HIT_URLS: readonly string[] = LONG_DRAFT.quickHits.map((hit) => hit.source.url);
export const EVENT_URL: string = LONG_DRAFT.events[0]?.url ?? '';
export const CONFIRMED: NoteVerdict = { verdict: 'confirmed', reason: 'matches the page' };
export const REJECTED: NoteVerdict = { verdict: 'rejected', reason: 'the page says 2027' };

export function confirmedAt(sourceUrl: string): ItemVerdict {
  return { sourceUrl, ...CONFIRMED };
}

export function rejectedAt(sourceUrl: string): ItemVerdict {
  return { sourceUrl, ...REJECTED };
}

export interface LongAnswer {
  issueDate: string;
  lead: NoteVerdict;
  rule: NoteVerdict;
  drill: NoteVerdict;
  quickHits: readonly ItemVerdict[];
  events: readonly ItemVerdict[];
}

export function longAnswer(changes: Partial<LongAnswer> = {}): string {
  const confirmedAll: LongAnswer = { issueDate: LONG_DRAFT.slug, lead: CONFIRMED, rule: CONFIRMED, drill: CONFIRMED, quickHits: HIT_URLS.map(confirmedAt), events: [confirmedAt(EVENT_URL)] };
  return JSON.stringify({ ...confirmedAll, ...changes });
}
