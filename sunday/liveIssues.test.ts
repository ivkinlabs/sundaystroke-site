import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { liveIssueReads } from './liveIssues.ts';

const LIVE_FOLDER: string = ['src', 'data', 'sunday'].join('/');
const STATE_FOLDER_NAME: string = ['ISSUES', 'DIR'].join('_');

describe('the site tests', () => {
  it('never read the live issues folder: they use the frozen issues in sunday/fixtures', () => {
    expect(liveIssueReads()).toEqual([]);
  });
});

describe('liveIssueReads', () => {
  function tree(files: Readonly<Record<string, string>>): string {
    const root = mkdtempSync(join(tmpdir(), 'live-issues-'));
    for (const [path, text] of Object.entries(files)) {
      mkdirSync(join(root, path, '..'), { recursive: true });
      writeFileSync(join(root, path), text);
    }
    return root;
  }

  it('flags a test that lists the live folder itself', () => {
    const root = tree({ 'a.test.ts': `readdirSync('${LIVE_FOLDER}');` });
    expect(liveIssueReads([root]).map((read) => read.via)).toEqual([[]]);
  });

  it('flags a test that names the folder the state module points at', () => {
    const root = tree({ 'a.test.ts': `import { ${STATE_FOLDER_NAME} } from './state.ts';\nreaddirSync(${STATE_FOLDER_NAME});` });
    expect(liveIssueReads([root])).toHaveLength(1);
  });

  it('passes a test that names one issue file as a label', () => {
    const root = tree({ 'a.test.ts': `const page = '${LIVE_FOLDER}/2026-11-15.json';` });
    expect(liveIssueReads([root])).toEqual([]);
  });

  it('flags a test that imports the live issues module through a helper', () => {
    const root = tree({
      'sunday/a.test.ts': "import { EARLIER } from './helper.ts';",
      'sunday/helper.ts': `export { SUNDAY_PAGES as EARLIER } from '../${LIVE_FOLDER}.ts';`,
      'src/data/sunday.ts': 'export const SUNDAY_PAGES = [];',
    });
    const [read] = liveIssueReads([join(root, 'sunday')], join(root, 'src', 'data', 'sunday.ts'));
    expect(read?.via.map((file) => file.split('/').slice(-2).join('/'))).toEqual(['sunday/helper.ts', 'data/sunday.ts']);
  });

  it('skips the frozen fixtures', () => {
    const root = tree({ 'fixtures/a.test.ts': `readdirSync('${LIVE_FOLDER}');` });
    expect(liveIssueReads([root])).toEqual([]);
  });
});
