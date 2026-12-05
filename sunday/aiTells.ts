interface TellRule {
  pattern: RegExp;
  tell: string;
}

const STOCK_WORDS: readonly string[] = [
  'actually', 'additionally', 'align with', 'aligns with', 'bolstered', 'crucial', 'deep dive', 'delve', 'delves', 'delving',
  'enduring', 'enhance', 'enhances', 'enhanced', 'foster', 'fosters', 'garner', 'garnered', 'interplay', 'intricate', 'intricacies',
  'landscape', 'meticulous', 'meticulously', 'pivotal', 'quietly', 'robust', 'showcase', 'showcases', 'showcased', 'tapestry',
  'testament', 'underscore', 'underscores', 'underscored', 'utilize', 'utilise', 'valuable', 'vibrant', 'paradigm', 'game-changer',
];

const TELL_RULES: readonly TellRule[] = [
  { pattern: /\bnot (?:just|only|merely|simply)\b[^.!?]{1,80}?\bbut\b/i, tell: 'a "not X but Y" contrast' },
  { pattern: /\b(?:it|this|that|he|she|they)(?:'s|’s| is| was) not [^.!?,]{1,40}, (?:it|this|that|he|she|they)(?:'s|’s| is| was)\b/i, tell: 'a "not X but Y" contrast' },
  { pattern: /\b(?:this|that|it) (?:does not|doesn't|doesn’t) mean\b/i, tell: 'a "not X but Y" contrast' },
  { pattern: /\bthat(?:'s|’s| is| was) the (?:real )?(?:win|point|lesson|story|difference)\s*[.!]/i, tell: 'a one-line closer' },
  { pattern: /\b(?:let that sink in|read that again|the message was clear|it was a lesson in|a lesson in patience)\b/i, tell: 'a one-line closer' },
  { pattern: /(?:^|[.!?]\s+)(?:Overall|Ultimately|In the end|In short),/, tell: 'a one-line closer' },
  { pattern: /\b(?:the real question is|at its core|what really matters|the heart of the matter|fundamentally|the deeper issue)\b/i, tell: 'a saying that sounds deep' },
  { pattern: /\b(?:let(?:'s|’s) (?:dive|explore|break)|here(?:'s|’s) (?:what you need to know|the thing|the deal)|without further ado|the thing is|let(?:'s|’s) be honest|real talk|the (?:hard|tricky|best|new|key) part (?:is|was))\b/i, tell: 'a staged run-up' },
  { pattern: /\b(?:don(?:'t|’t) get me wrong|to be clear|this is not to say|i(?:'m|’m) not saying|one might be tempted)\b/i, tell: 'an argument with no one' },
  { pattern: /—|(?<!\d)–|–(?!\d)|\s--\s/, tell: 'a dash' },
  { pattern: /(?:^|[.!?]\s+)(?:The|And the|So the|What|Why|How) ?[\w ]{0,20}\? [A-Z]/, tell: 'a question the writer answers' },
  { pattern: /\b(?:whether you(?:'re|’re| are)|in today(?:'s|’s)|in a world where|when it comes to)\b/i, tell: 'a staged run-up' },
  { pattern: /\b(?:stands as a testament|a (?:pivotal|crucial|defining) moment|plays? a key role|setting the stage for|evolving landscape|indelible mark|the future looks bright|exciting times ahead|a step in the right direction|lasting legacy|marking a new chapter)\b/i, tell: 'inflated significance' },
  { pattern: /\b(?:nestled|in the heart of|breathtaking|must-visit|stunning|renowned|diverse array|groundbreaking|world-class)\b/i, tell: 'sales language' },
  { pattern: /\b(?:serves as|stands as|functions as|boasts)\b/i, tell: 'an "is" dressed up' },
  { pattern: /, (?:highlighting|underscoring|emphasizing|emphasising|reflecting|symbolizing|symbolising|showcasing|fostering|cementing|solidifying|signaling|signalling)\b/i, tell: 'a shallow -ing phrase' },
  { pattern: /\b(?:i hope this helps|great question|let me know|certainly!|of course!|feel free to)\b/i, tell: 'chatbot residue' },
];

const SENTENCE: RegExp = /[^.!?]+[.!?]+/g;
const FRAGMENT_WORDS: number = 3;
const RUN: number = 3;
const COMMON_OPENERS: ReadonlySet<string> = new Set(['the', 'a', 'an', 'he', 'she', 'it', 'they', 'we', 'you', 'i', 'his', 'her', 'their']);

function stockWords(text: string): readonly string[] {
  return STOCK_WORDS.filter((word) => new RegExp(`\\b${word}\\b`, 'i').test(text)).map((word) => `a stock AI word ("${word}")`);
}

function sentences(text: string): readonly string[] {
  return (text.match(SENTENCE) ?? []).map((sentence) => sentence.trim());
}

function words(sentence: string): readonly string[] {
  return sentence.split(/\s+/).filter((word) => word !== '');
}

function hasRun(list: readonly string[], same: (a: string, b: string) => boolean): boolean {
  return list.some((_, at) => at + RUN <= list.length && list.slice(at, at + RUN).every((item, offset, run) => offset === 0 || same(run[0] ?? '', item)));
}

function shapeTells(text: string): readonly string[] {
  const list = sentences(text);
  const tells: string[] = [];
  const short = list.map((sentence) => (words(sentence).length <= FRAGMENT_WORDS ? 'short' : 'long'));
  if (hasRun(short, (a, b) => a === 'short' && b === 'short')) tells.push('a row of fragments');
  const openers = list.map((sentence) => (words(sentence)[0] ?? '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''));
  if (hasRun(openers, (a, b) => a !== '' && !COMMON_OPENERS.has(a) && a === b)) tells.push('three sentences in a row that start the same way');
  return tells;
}

export function aiTells(text: string): readonly string[] {
  const found = [...TELL_RULES.filter((rule) => rule.pattern.test(text)).map((rule) => rule.tell), ...stockWords(text), ...shapeTells(text)];
  return [...new Set(found)];
}
