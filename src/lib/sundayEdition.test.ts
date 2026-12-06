import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { isLongIssue, longIssueProblems, parseEdition } from './sundayEdition.ts';

const FIXTURE: string = readFileSync(join(import.meta.dirname, 'fixtures/longIssue.json'), 'utf8');
const ISSUES_DIR: string = join(import.meta.dirname, '../data/sunday');

function fixtureWith(change: (issue: Record<string, unknown>) => Record<string, unknown>): unknown {
  const parsed: unknown = JSON.parse(FIXTURE);
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) throw new Error('fixture is not an object');
  return change({ ...parsed });
}

describe('parseEdition', () => {
  it('reads a long issue with its lead, rule, drill, quick hits and events', () => {
    const edition = parseEdition(FIXTURE, 'longIssue.json');
    if (!isLongIssue(edition)) throw new Error('not read as a long issue');
    expect(edition.lead.take).toBe('What a club golfer can take from it.');
    expect(edition.rule.diagram.shapes).toHaveLength(4);
    expect(edition.drill.steps).toHaveLength(2);
    expect(edition.quickHits[0]?.source.label).toBe('Example News');
    expect(edition.events[0]?.venue).toBe('A club, a town');
  });

  it('keeps reading every published issue in the story layout', () => {
    for (const name of readdirSync(ISSUES_DIR)) {
      const edition = parseEdition(readFileSync(join(ISSUES_DIR, name), 'utf8'), name);
      expect(isLongIssue(edition), name).toBe(false);
    }
  });

  it('names what is wrong with a long issue instead of guessing', () => {
    expect(() => parseEdition(JSON.stringify(fixtureWith((issue) => ({ ...issue, quickHits: 'none' }))), 'bad.json')).toThrow('bad.json is not a long Sunday issue: quick hits must be a list');
  });
});

describe('longIssueProblems', () => {
  it('accepts the fixture', () => {
    expect(longIssueProblems(JSON.parse(FIXTURE))).toEqual([]);
  });

  it('passes drawing problems through with the part they belong to', () => {
    const photo = fixtureWith((issue) => {
      const drill = issue.drill;
      if (typeof drill !== 'object' || drill === null) throw new Error('no drill');
      return { ...issue, drill: { ...drill, drawing: { title: 'x', alt: 'x', caption: 'x', shapes: [{ kind: 'photo' }, { kind: 'ball', at: { x: 100, y: 100 } }, { kind: 'ball', at: { x: 120, y: 120 } }] } } };
    });
    expect(longIssueProblems(photo)).toEqual(['drill drawing shape 1: photo is not a drawing shape']);
  });

  it('rejects a source published date that is not yyyy-mm-dd', () => {
    const spelled = fixtureWith((issue) => {
      const lead = issue.lead;
      if (typeof lead !== 'object' || lead === null || !('source' in lead) || typeof lead.source !== 'object') throw new Error('no lead');
      return { ...issue, lead: { ...lead, source: { ...lead.source, published: '10 December 2026' } } };
    });
    expect(longIssueProblems(spelled)).toEqual(['the lead story source published must be a yyyy-mm-dd date or null']);
  });

  it('rejects a source link that is not https and an unknown field', () => {
    const insecure = fixtureWith((issue) => ({
      ...issue,
      note: 'extra',
      quickHits: [{ headline: 'h', text: 't', source: { label: 'L', url: 'http://example.com', published: null, preview: null } }],
    }));
    expect(longIssueProblems(insecure)).toEqual([
      'the issue has fields it does not use or misses one; fields must be format, slug, number, date, title, pageTitle, summary, lead, rule, drill, quickHits, events',
      'quick hit 1 source url must be an https link',
    ]);
  });
});
