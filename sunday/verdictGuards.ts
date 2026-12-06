import { hasExactKeys, hasStrings, isRecord } from '../src/lib/guards.ts';
import type { ItemVerdict, NoteVerdict } from './types.ts';

const ITEM_KEYS: readonly string[] = ['sourceUrl', 'verdict', 'reason'];
const NOTE_KEYS: readonly string[] = ['verdict', 'reason'];
const ONE_LINE: RegExp = /^[^\r\n]*\S[^\r\n]*$/;

function isVerdictOf(value: unknown, keys: readonly string[]): boolean {
  return (
    isRecord(value) &&
    hasExactKeys(value, keys) &&
    hasStrings(value, keys) &&
    (value.verdict === 'confirmed' || value.verdict === 'rejected') &&
    ONE_LINE.test(String(value.reason))
  );
}

export function isItemVerdict(value: unknown): value is ItemVerdict {
  return isVerdictOf(value, ITEM_KEYS);
}

export function isNoteVerdict(value: unknown): value is NoteVerdict {
  return isVerdictOf(value, NOTE_KEYS);
}

export function isItemVerdicts(value: unknown): value is readonly ItemVerdict[] {
  return Array.isArray(value) && value.every(isItemVerdict);
}

export function requireOneVerdictEach(answered: readonly ItemVerdict[], urls: readonly string[], kind: string): void {
  const given = answered.map((verdict) => verdict.sourceUrl);
  const twice = given.filter((url, at) => given.indexOf(url) !== at);
  const missing = urls.filter((url) => !given.includes(url));
  const extra = given.filter((url) => !urls.includes(url));
  if (twice.length > 0) throw new Error(`the check answered twice for the ${kind} ${twice.join(', ')}`);
  if (missing.length > 0) throw new Error(`the check gave no verdict for the ${kind} ${missing.join(', ')}`);
  if (extra.length > 0) throw new Error(`the check answered for ${kind}s the issue doesn't have: ${extra.join(', ')}`);
}
