import { describe, expect, it } from 'vitest';
import { parseIssue } from './sundayIssue.ts';
import { LONG_ISSUE } from '../../sunday/testIssue.ts';

describe('parseIssue', () => {
  it('reads a long issue as it is', () => {
    expect(parseIssue(JSON.stringify(LONG_ISSUE), 'long.json')).toEqual(LONG_ISSUE);
  });

  it('reads an issue without a format as a brief issue, filling the fields it predates', () => {
    const brief = { slug: '2026-11-01', number: 1, date: 'Sunday 1 November 2026', title: 'T', pageTitle: 'P', summary: 'S', sections: [{ key: 'golf', items: [{ headline: 'H', body: 'B', sourceLabel: 'L', sourceUrl: 'https://x/' }] }] };
    expect(parseIssue(JSON.stringify(brief), 'brief.json')).toEqual({ ...brief, format: 'brief', editorNote: null, sections: [{ key: 'golf', items: [{ headline: 'H', body: 'B', sourceLabel: 'L', sourceUrl: 'https://x/', whyItMatters: null, published: null, preview: null }] }] });
  });

  it('refuses a long issue whose drawing has a photo in it', () => {
    const photo = { ...LONG_ISSUE, rule: { ...LONG_ISSUE.rule, diagram: { ...LONG_ISSUE.rule.diagram, shapes: [{ kind: 'photo', src: 'https://x/a.jpg' }] } } };
    expect(() => parseIssue(JSON.stringify(photo), 'photo.json')).toThrow('photo.json is not a Sunday issue');
  });
});
