import { describe, expect, it } from 'vitest';
import { SHARE_CARDS } from './cards';
import { cardFingerprint } from './fingerprint';
import rendered from './rendered.json';

describe('committed share cards', () => {
  it('match their text, layout and pictures (if not, run npm run render:share-cards)', () => {
    expect(rendered).toEqual(Object.fromEntries(SHARE_CARDS.map((card) => [card.file, cardFingerprint(card)])));
  });
});
