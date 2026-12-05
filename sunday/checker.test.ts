import { describe, expect, it } from 'vitest';
import { checkerPrompt, replyJson } from './checker.ts';
import { LONG_ISSUE, candidatesFor } from './testIssue.ts';

describe('the source check', () => {
  it('gives the checker the issue and only the stories it uses, after its instructions', () => {
    const candidates = candidatesFor(LONG_ISSUE);
    const extra = { ...candidates.candidates[0], link: 'https://golf.com/unused/', title: 'Unused story' };
    const prompt = checkerPrompt('CHECK THESE', LONG_ISSUE, { ...candidates, candidates: [...candidates.candidates, extra] });
    expect(prompt.startsWith('CHECK THESE')).toBe(true);
    expect(prompt).toContain(LONG_ISSUE.lead.sourceUrl);
    expect(prompt).not.toContain('Unused story');
  });

  it('reads the verdicts from a bare or fenced final message', () => {
    expect(replyJson('  {"a":1}\n')).toBe('{"a":1}');
    expect(replyJson('Checked.\n```json\n{"a":1}\n```\n')).toBe('{"a":1}');
  });
});
