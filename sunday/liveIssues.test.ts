import { mkdirSync, mkdtempSync, readdirSync, writeFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { liveIssueReads } from './liveIssues.ts';

const LIVE_FOLDER: string = ['src', 'data', 'sunday'].join('/');

describe('the site tests', () => {
  it('never import the live issues: they use the frozen issues in sunday/fixtures/issues', () => {
    expect(liveIssueReads()).toEqual([]);
  });

  it('cannot read a file in the live issues folder, by any path', async () => {
    expect(() => readdirSync(LIVE_FOLDER)).toThrow('a test read the live issues folder');
    expect(() => readdirSync(new URL(`../${LIVE_FOLDER}/`, import.meta.url))).toThrow('a test read the live issues folder');
    await expect(readFile(`${LIVE_FOLDER}/2026-12-06.json`, 'utf8')).rejects.toThrow('a test read the live issues folder');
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

  function readsIn(root: string): readonly string[][] {
    return liveIssueReads([join(root, 'sunday')], join(root, 'src', 'data', 'sunday.ts')).map((read) => read.via.map((file) => file.split('/').slice(-2).join('/')));
  }

  it('follows a helper to the live issues module, with or without the extension', () => {
    for (const target of [`../${LIVE_FOLDER}.ts`, `../${LIVE_FOLDER}`]) {
      const root = tree({ 'sunday/a.test.ts': "import { EARLIER } from './helper';", 'sunday/helper.ts': `export { SUNDAY_PAGES as EARLIER } from '${target}';` });
      expect(readsIn(root)).toEqual([['sunday/helper.ts', 'data/sunday.ts']]);
    }
  });

  it('flags a side-effect import of one live issue', () => {
    const root = tree({ 'sunday/a.spec.ts': `import '../${LIVE_FOLDER}/2026-12-06.json';` });
    expect(readsIn(root)).toHaveLength(1);
  });

  it('passes a test that imports only frozen helpers', () => {
    const root = tree({ 'sunday/a.test.ts': "import { FROZEN } from './frozen.ts';", 'sunday/frozen.ts': 'export const FROZEN = [];' });
    expect(readsIn(root)).toEqual([]);
  });
});
