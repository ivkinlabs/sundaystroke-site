const ENTITIES: Readonly<Record<string, string>> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  rsquo: '’',
  lsquo: '‘',
  rdquo: '”',
  ldquo: '“',
  ndash: '–',
  mdash: '—',
  hellip: '…',
  rarr: '→',
};

const MAX_CODE_POINT: number = 0x10ffff;

function codePoint(whole: string, code: string): string {
  const value = code.startsWith('#x') || code.startsWith('#X') ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
  return value > 0 && value <= MAX_CODE_POINT ? String.fromCodePoint(value) : whole;
}

export function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole: string, code: string) => {
    if (code.startsWith('#')) return codePoint(whole, code);
    return ENTITIES[code.toLowerCase()] ?? whole;
  });
}
