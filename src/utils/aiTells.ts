import type { AiTell, AiTellScope } from '../types/aiTell';

function words(name: string, scope: AiTellScope, list: readonly string[]): AiTell {
  return { name, scope, pattern: new RegExp(`\\b(?:${list.join('|')})(?!\\w)`, 'i') };
}

const AI_TELLS: readonly AiTell[] = [
  { name: 'an em or en dash', scope: 'guides', pattern: /[–—]|\s--\s/ },
  { name: 'a curly quote', scope: 'guides', pattern: /[‘’“”]/ },
  { name: 'a contrast reveal', scope: 'site', pattern: /\b(?:not just|not only|not merely|isn't just|is not just|it's not about)\b/i },
  words('an AI vocabulary word', 'guides', ['highlight(?:s|ed|ing)?', 'key(?! points?\\b)', 'landscape', 'quietly']),
  words('an AI vocabulary word', 'site', [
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
    'interplay',
    'intricate',
    'meticulous(?:ly)?',
    'pivotal',
    'robust',
    'showcas(?:e|es|ed|ing)',
    'tapestry',
    'testament',
    'underscor(?:e|es|ed|ing)',
    'valuable',
    'vibrant',
  ]),
  words('an inflated significance phrase', 'site', [
    'plays? a (?:vital|significant|crucial|pivotal) role',
    'stands? as a',
    'serves? as a',
    'marks? a (?:pivotal|significant) moment',
    'a testament to',
    'game[- ]changer',
    'evolving landscape',
    'indelible mark',
  ]),
  words('an -ing tack-on', 'site', ['ensuring', 'fostering', 'emphasizing', 'reflecting', 'symbolizing', 'contributing to']),
  words('a sales word', 'guides', ['unlock']),
  words('a sales word', 'site', ['nestled', 'stunning', 'breathtaking', 'renowned', 'seamless(?:ly)?', 'effortless(?:ly)?', 'elevate', 'unleash']),
  words('a puffed-up verb', 'site', ['boasts?', 'utiliz(?:e|es|ed|ing)', 'leverag(?:e|es|ed|ing)', 'empower(?:s|ed)?']),
  words('a stock saying', 'site', ['at its core', 'the real question', 'what really matters', 'at the end of the day', "here's the thing", 'the result\\?', 'in today\'s', 'whether you\'re', 'whether you are']),
  words('chatbot residue', 'guides', ['i hope this helps', 'let me know', 'happy (?:tracing|filming|golfing)', 'great question', 'in conclusion', 'in summary']),
  words('the page describing itself', 'guides', ['this guide', 'this page', 'this article', 'this tutorial', 'below is', 'the clip below', 'the video below', 'read on']),
  words('a filler word', 'site', ['very', 'really', 'just', 'basically', 'simply', 'truly', 'literally']),
];

function foundIn(text: string, tells: readonly AiTell[]): readonly string[] {
  const straightened = text.replaceAll('’', "'");
  return tells.flatMap((tell) => {
    const match = text.match(tell.pattern) ?? straightened.match(tell.pattern);
    return match === null ? [] : [`${tell.name} ("${match[0]}")`];
  });
}

export function aiTellsIn(text: string): readonly string[] {
  return foundIn(text, AI_TELLS);
}

export function siteTellsIn(text: string): readonly string[] {
  return foundIn(text, AI_TELLS.filter((tell) => tell.scope === 'site'));
}
