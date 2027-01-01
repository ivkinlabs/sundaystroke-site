import { describe, expect, it } from 'vitest';
import { MAC_DOWNLOAD_URL, MAC_FAQS, MAC_FEATURES, MAC_REQUIREMENTS, MAC_SHORTCUTS, MAC_UPDATE_FEED_URL } from './mac';

const MAC_TEXT: string = [
  ...MAC_FEATURES.flatMap((feature) => [feature.title, feature.body]),
  ...MAC_SHORTCUTS.map((shortcut) => shortcut.action),
  ...MAC_FAQS.flatMap((faq) => [faq.question, faq.answer]),
  MAC_REQUIREMENTS.chip,
  MAC_REQUIREMENTS.minimumMacos,
].join('\n');

describe('the Mac download', () => {
  it('is the stable zip the mac release stage overwrites, beside the update feed', () => {
    expect(MAC_DOWNLOAD_URL).toBe('https://pub-a8419a343cb544959b5d5d7eecb9f55d.r2.dev/SundayStroke.zip');
    expect(new URL(MAC_UPDATE_FEED_URL).origin).toBe(new URL(MAC_DOWNLOAD_URL).origin);
    expect(MAC_UPDATE_FEED_URL.endsWith('/appcast.xml')).toBe(true);
  });

  it('names the release build requirements: Apple silicon and macOS 26', () => {
    expect(MAC_REQUIREMENTS.chip).toContain('Apple silicon');
    expect(MAC_REQUIREMENTS.minimumMacos).toBe('macOS 26 or later');
  });

  it('says that an account is optional and that iPhone Premium works after signing in', () => {
    const account = MAC_FAQS.find((faq) => faq.question.includes('account'));
    expect(account?.answer).toMatch(/^No\./);
    const premium = MAC_FAQS.find((faq) => faq.question.includes('carry over'));
    expect(premium?.answer).toMatch(/^Yes\. Sign in with Apple/);
    expect(premium?.answer).toContain('one video a week');
  });

  it('gives every shortcut in the table one action', () => {
    const keys: string[] = MAC_SHORTCUTS.flatMap((shortcut) => shortcut.keys.split(', '));
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('keeps trademark wording and prices out of the copy', () => {
    expect(MAC_TEXT).not.toMatch(/shot\s+tracer/i);
    expect(MAC_TEXT).not.toMatch(/[$€£]\s?\d/);
  });
});
