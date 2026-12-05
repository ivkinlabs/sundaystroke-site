import type { AiTell } from '../types/aiTell';

function words(name: string, list: readonly string[]): AiTell {
  return { name, pattern: new RegExp(`\\b(?:${list.join('|')})(?!\\w)`, 'i') };
}

const AI_TELLS: readonly AiTell[] = [
  { name: 'an em or en dash', pattern: /[–—]|\s--\s/ },
  { name: 'a curly quote', pattern: /[‘’“”]/ },
  { name: 'a contrast reveal', pattern: /\b(?:not just|not only|not merely|isn't just|is not just|it's not about)\b/i },
  words('an AI vocabulary word', [
    'actually',
    'additionally',
    'align(?:s|ed)? with',
    'bolster(?:s|ed)?',
    'crucial',
    'deep dive',
    'delve[sd]?',
    'delving',
    'enduring',
    'enhanc(?:e|es|ed|ing)',
    'garner(?:s|ed)?',
    'highlight(?:s|ed|ing)?',
    'interplay',
    'intricate',
    'key(?! points?\\b)',
    'landscape',
    'meticulous(?:ly)?',
    'pivotal',
    'quietly',
    'robust',
    'showcas(?:e|es|ed|ing)',
    'tapestry',
    'testament',
    'underscor(?:e|es|ed|ing)',
    'valuable',
    'vibrant',
  ]),
  words('an inflated significance phrase', [
    'plays? a (?:vital|significant|crucial|pivotal) role',
    'stands? as a',
    'serves? as a',
    'marks? a (?:pivotal|significant) moment',
    'a testament to',
    'game[- ]changer',
    'evolving landscape',
    'indelible mark',
  ]),
  words('an -ing tack-on', ['ensuring', 'fostering', 'emphasizing', 'reflecting', 'symbolizing', 'contributing to']),
  words('a sales word', ['nestled', 'stunning', 'breathtaking', 'renowned', 'seamless(?:ly)?', 'effortless(?:ly)?', 'elevate', 'unleash', 'unlock']),
  words('a puffed-up verb', ['boasts?', 'utiliz(?:e|es|ed|ing)', 'leverag(?:e|es|ed|ing)', 'empower(?:s|ed)?']),
  words('a stock saying', ['at its core', 'the real question', 'what really matters', 'at the end of the day', "here's the thing", 'the result\\?', 'in today\'s', 'whether you\'re', 'whether you are']),
  words('chatbot residue', ['i hope this helps', 'let me know', 'happy (?:tracing|filming|golfing)', 'great question', 'in conclusion', 'in summary']),
  words('the page describing itself', ['this guide', 'this page', 'this article', 'this tutorial', 'below is', 'the clip below', 'the video below', 'read on']),
  words('a filler word', ['very', 'really', 'just', 'basically', 'simply', 'truly', 'literally']),
];

export function aiTellsIn(text: string): readonly string[] {
  return AI_TELLS.flatMap((tell) => {
    const match = text.match(tell.pattern);
    return match === null ? [] : [`${tell.name} ("${match[0]}")`];
  });
}
