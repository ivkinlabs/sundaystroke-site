import { describe, expect, it } from 'vitest';
import { aiTells } from './aiTells.ts';

describe('aiTells', () => {
  it('passes plain golf writing', () => {
    const plain = "Penge started the last round three behind. He made seven birdies, holed a ten-footer in the playoff and kept his card. Fleetwood's caddie said the wind dropped after lunch, so the back nine played short. If you play a knockout this winter, it's worth knowing who putts first.";
    expect(aiTells(plain)).toEqual([]);
  });

  it.each([
    ['It was not just a win, but a statement.', 'a "not X but Y" contrast'],
    ["It's not luck, it's practice.", 'a "not X but Y" contrast'],
    ['This does not mean you should lay up.', 'a "not X but Y" contrast'],
    ['Penge won. That is the real win.', 'a one-line closer'],
    ['Let that sink in.', 'a one-line closer'],
    ['It was a lesson in patience.', 'a one-line closer'],
    ['Ultimately, the putter decided it.', 'a one-line closer'],
    ['At its core, golf is a patient game.', 'a saying that sounds deep'],
    ['The real question is whether he can repeat it.', 'a saying that sounds deep'],
    ["Let's dive into the week.", 'a staged run-up'],
    ["Here's the thing about wedges.", 'a staged run-up'],
    ['The hard part is the wind.', 'a staged run-up'],
    ["Don't get me wrong, he played well.", 'an argument with no one'],
    ['To be clear, the rule changed.', 'an argument with no one'],
    ['He won — again — on Sunday.', 'a dash'],
    ['He won -- again.', 'a dash'],
    ['A pivotal week for the tour.', 'a stock AI word ("pivotal")'],
    ['The win underscores his form.', 'a stock AI word ("underscores")'],
    ['Additionally, the course was wet.', 'a stock AI word ("additionally")'],
    ['His round was a testament to grit.', 'a stock AI word ("testament")'],
    ['The future looks bright for Penge.', 'inflated significance'],
    ['A win setting the stage for next year.', 'inflated significance'],
    ['The course, nestled in the hills, is stunning.', 'sales language'],
    ['The 18th serves as the toughest hole.', 'an "is" dressed up'],
    ['He birdied the last, cementing his card.', 'a shallow -ing phrase'],
    ['I hope this helps your game.', 'chatbot residue'],
    ['The result? A four-shot win.', 'a question the writer answers'],
    ["Whether you're a beginner or a scratch player, this helps.", 'a staged run-up'],
    ["In today's game, power wins.", 'a staged run-up'],
    ['No wind. No nerves. No mercy.', 'a row of fragments'],
    ['Penge won. Penge cried. Penge flew home.', 'three sentences in a row that start the same way'],
  ])('flags %s', (text, tell) => {
    expect(aiTells(text)).toContain(tell);
  });

  it('reports each tell once', () => {
    expect(aiTells('A pivotal week. A pivotal putt.')).toEqual(['a stock AI word ("pivotal")']);
  });

  it('reads abbreviations and rule numbers as part of their sentence', () => {
    expect(aiTells('It was close at the end. Spaun won the U.S. Open at St. Andrews by a shot. J.J. Spaun won the U.S. Open by a shot. Rule 12.2 lets you lift a twig in a bunker.')).toEqual([]);
  });

  it('lets sentences start with the same article or pronoun', () => {
    expect(aiTells('The ball sat in a footprint. The rule lets you lift the twig beside it. The club still may not touch the sand.')).toEqual([]);
  });

  it('keeps en dashes in scores and ranges', () => {
    expect(aiTells('He won 3–2 and hit wedges from 80–100 yards all week long.')).toEqual([]);
  });

  it('keeps hyphens in words, ranges and scores', () => {
    expect(aiTells('A well-struck 7-iron, a 3-2 win and a 10-foot putt on the par-5 18th.')).toEqual([]);
  });
});
