import type { UiNameMatch } from '../types/tracerUi';

const UI_NOUNS: readonly string[] = [
  'bar', 'button', 'chip', 'dialog', 'editor', 'menu', 'mode', 'option', 'panel', 'row', 'screen', 'sheet', 'step', 'switch', 'tab', 'tile', 'tool',
];
const NAMES_OUTSIDE_THE_APP: ReadonlySet<string> = new Set(['Photos', 'Tracer', 'SundayStroke', 'SundayStroke Tracer', 'iPhone', 'App Store', 'Subscriptions', 'Cancel Subscription', 'Google Play', 'Payments & subscriptions', 'Cancel subscription']);
const LONGEST_NAME_WORDS = 6;
const NAME_CHARS = String.raw`[^.;:!?()"“”‘’→<>—–/]`;
const NAME_CHARS_NO_COMMA = String.raw`[^.;:!?()"“”‘’→<>—–/,]`;
const ARROW = String.raw`(?:→|\s>\s)`;
const TAP = String.raw`\b[Tt]ap(?:s|ped|ping)?\s+(?:on\s+)?`;
const TAP_CUE: RegExp = new RegExp(`${TAP}(${NAME_CHARS}+)`, 'g');
const QUOTED_TAP_CUE: RegExp = new RegExp(`${TAP}["“‘]([^"”’]+)["”’]`, 'g');
const AFTER_ARROW_CUE: RegExp = new RegExp(String.raw`${ARROW}\s*(${NAME_CHARS_NO_COMMA}+)`, 'g');
const BEFORE_ARROW_CUE: RegExp = new RegExp(String.raw`(${NAME_CHARS_NO_COMMA}+?)\s*${ARROW}`, 'g');
const NOUN_CUE: RegExp = new RegExp(String.raw`\b[Tt]he ([A-Z][\w'’&-]*(?:\s+[\w'’&-]+){0,3}?)\s+(?:${UI_NOUNS.join('|')})\b`, 'g');
const ALTERNATIVES = /\s*,\s*(?:(?:or|and|then)\s+)?(?=[A-Z0-9])|\s+(?:or|and|then)\s+(?=[A-Z0-9])/;
const LEADING_THE = /^the\s+/;

export const RETIRED_TRACER_NAMES: readonly string[] = ['Trace golf', 'Free curve', 'Preview', '3D look', 'Clear style', 'DGPT'];
const NAMES_THAT_ARE_ALSO_PROSE: ReadonlySet<string> = new Set(['Preview', 'DGPT']);
const PROSE_AFTER_TRACE_GOLF = String.raw`(?!\s+(?:balls?|shots?|swings?|videos?|clips?)\b)`;
const RETIRED_ANYWHERE: readonly string[] = RETIRED_TRACER_NAMES.filter((name) => !NAMES_THAT_ARE_ALSO_PROSE.has(name));
const RETIRED_NAME: RegExp = new RegExp(String.raw`\b(?:${RETIRED_ANYWHERE.map(escapeRegExp).join('|')})s?\b${PROSE_AFTER_TRACE_GOLF}`, 'gi');

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function isRetiredName(name: string): boolean {
  return RETIRED_TRACER_NAMES.some((retired) => name === retired || name.startsWith(`${retired} `));
}

function cueMatches(text: string, cue: RegExp): readonly UiNameMatch[] {
  return [...text.matchAll(cue)].map((match) => ({ index: match.index, name: match[1].trim() }));
}

function isNamed(name: string, strings: ReadonlySet<string>): boolean {
  return strings.has(name) || NAMES_OUTSIDE_THE_APP.has(name);
}

function lastName(before: string, strings: ReadonlySet<string>): string | null {
  const words: readonly string[] = before.trim().split(/\s+/).slice(-LONGEST_NAME_WORDS);
  const suffixes: readonly string[] = words.map((_, start) => words.slice(start).join(' '));
  const known: string | undefined = suffixes.find((suffix) => isNamed(suffix, strings));
  if (known !== undefined) return known;
  const capitalised: readonly string[] = suffixes.filter((suffix) => /^[A-Z0-9]/.test(suffix));
  return capitalised.length > 0 ? capitalised[capitalised.length - 1] : null;
}

function forwardNames(text: string): readonly UiNameMatch[] {
  return [TAP_CUE, QUOTED_TAP_CUE, AFTER_ARROW_CUE, NOUN_CUE]
    .flatMap((cue) => cueMatches(text, cue))
    .flatMap((match) => match.name.split(ALTERNATIVES).map((name) => ({ index: match.index, name: name.split(',')[0].trim().replace(LEADING_THE, '') })));
}

export function uiNamesIn(text: string, strings: ReadonlySet<string>): readonly string[] {
  const before: readonly UiNameMatch[] = cueMatches(text, BEFORE_ARROW_CUE).flatMap((match) => {
    const name: string | null = lastName(match.name, strings);
    return name === null ? [] : [{ index: match.index, name }];
  });
  return [
    ...new Set(
      [...forwardNames(text), ...before]
        .sort((a, b) => a.index - b.index)
        .map((match) => match.name)
        .filter((name) => /^[A-Z0-9]/.test(name)),
    ),
  ];
}

function longestKnownLead(words: readonly string[], strings: ReadonlySet<string>): number {
  for (let count = Math.min(words.length, LONGEST_NAME_WORDS); count > 0; count -= 1) {
    if (isNamed(words.slice(0, count).join(' '), strings)) return count;
  }
  return 0;
}

function isKnown(name: string, strings: ReadonlySet<string>): boolean {
  const words: readonly string[] = name.split(/\s+/);
  const lead: number = longestKnownLead(words, strings);
  return lead > 0 && (lead === words.length || !/^[A-Z]/.test(words[lead]));
}

export function missingUiNames(text: string, strings: ReadonlySet<string>): readonly string[] {
  return uiNamesIn(text, strings).filter((name) => isRetiredName(name) || !isKnown(name, strings));
}

export function retiredNamesIn(text: string): readonly string[] {
  return [...new Set([...text.matchAll(RETIRED_NAME)].map((match) => match[0]))];
}
