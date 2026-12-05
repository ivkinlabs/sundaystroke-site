const LITERAL: RegExp = /"([A-Z][^"\\\n]*)"/g;
const LOG_CALL: RegExp = /\b(?:log|print|debugPrint|report|fatalError|assert|assertionFailure|precondition|preconditionFailure|debug|info|notice|warning|error|fault|trace)\s*\(/g;
const IDENTIFIER: RegExp = /^(?:(?=\S{4,}$)[A-Z][a-z0-9]*[A-Z]\S*|[0-9A-F]{6}|[A-Z]+:.*)$/;
const MOST_WORDS = 5;
const MOST_CHARACTERS = 40;

export const SENTINEL_STRINGS: readonly string[] = ['Trace a shot', 'Record a shot', 'Next', 'Export', 'Track Disc', 'Reset trace'];

function isUiString(value: string): boolean {
  return value.length <= MOST_CHARACTERS && value.trim() === value && value.split(/\s+/).length <= MOST_WORDS && !IDENTIFIER.test(value);
}

function stringEnd(source: string, start: number): number {
  let index: number = start + 1;
  while (index < source.length && source[index] !== '"' && source[index] !== '\n') index += source[index] === '\\' ? 2 : 1;
  return Math.min(index + 1, source.length);
}

function blockCommentEnd(source: string, start: number): number {
  let depth = 0;
  let index: number = start;
  while (index < source.length) {
    const pair: string = source.slice(index, index + 2);
    if (pair === '/*') {
      depth += 1;
      index += 2;
    } else if (pair === '*/') {
      depth -= 1;
      index += 2;
      if (depth === 0) return index;
    } else {
      index += 1;
    }
  }
  return source.length;
}

export function withoutComments(source: string): string {
  let code = '';
  let index = 0;
  while (index < source.length) {
    const pair: string = source.slice(index, index + 2);
    if (source[index] === '"') {
      const end: number = stringEnd(source, index);
      code += source.slice(index, end);
      index = end;
    } else if (pair === '//') {
      const end: number = source.indexOf('\n', index);
      index = end === -1 ? source.length : end;
    } else if (pair === '/*') {
      index = blockCommentEnd(source, index);
    } else {
      code += source[index];
      index += 1;
    }
  }
  return code;
}

function argumentsEnd(code: string, open: number): number {
  let depth = 0;
  let index: number = open;
  while (index < code.length) {
    const char: string = code[index];
    if (char === '"') {
      index = stringEnd(code, index);
      continue;
    }
    if (char === '(') depth += 1;
    if (char === ')') {
      depth -= 1;
      if (depth === 0) return index + 1;
    }
    index += 1;
  }
  return code.length;
}

export function withoutLogCalls(code: string): string {
  let kept = '';
  let from = 0;
  for (const match of code.matchAll(LOG_CALL)) {
    if (match.index < from) continue;
    const open: number = match.index + match[0].length - 1;
    kept += code.slice(from, open);
    from = argumentsEnd(code, open);
  }
  return kept + code.slice(from);
}

export function uiStringsIn(source: string): readonly string[] {
  return [...withoutLogCalls(withoutComments(source)).matchAll(LITERAL)].map((match) => match[1]).filter(isUiString);
}

export function missingSentinels(strings: readonly string[]): readonly string[] {
  return SENTINEL_STRINGS.filter((sentinel) => !strings.includes(sentinel));
}
