import { mkdirSync, mkdtempSync, openSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { open, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { liveIssueImports } from './liveIssueImports.ts';
import { LIVE_ISSUES_FOLDER, REPO_ROOT } from './liveIssues.ts';
import IMPORT_CASES from './fixtures/importCases.json';

const REFUSED = 'must not read the live Sunday issues';
const LIVE_ISSUE = 'src/data/sunday/2026-11-01.json';

function scratch(files: Readonly<Record<string, string>>): string {
  const root = mkdtempSync(join(tmpdir(), 'live-issues-'));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text.replaceAll('{LIVE}', LIVE_ISSUES_FOLDER));
  }
  return root;
}

describe('no test reaches the live Sunday issues', () => {
  it('finds no test whose imports lead to src/data/sunday', () => {
    expect(liveIssueImports(REPO_ROOT)).toEqual([]);
  });

  it('refuses to read, open or copy the live issues, by path or by URL', async () => {
    expect(() => readdirSync('src/data/sunday')).toThrow(REFUSED);
    expect(() => readFileSync(join(REPO_ROOT, LIVE_ISSUE), 'utf8')).toThrow(REFUSED);
    expect(() => readFileSync(new URL(`../${LIVE_ISSUE}`, import.meta.url))).toThrow(REFUSED);
    expect(() => openSync(LIVE_ISSUE, 'r')).toThrow(REFUSED);
    expect(() => readFile(LIVE_ISSUE)).toThrow(REFUSED);
    expect(() => open(LIVE_ISSUE)).toThrow(REFUSED);
    await expect(readFile('sunday/fixtures/issues/2026-11-01.json', 'utf8')).resolves.toContain('2026-11-01');
  });

  it('still reads the frozen copies', () => {
    expect(readdirSync('sunday/fixtures/issues').length).toBeGreaterThan(0);
  });
});

describe('liveIssueImports', () => {
  it('flags every way a test can import or glob the live issues, through helpers and pages', () => {
    const root = scratch(IMPORT_CASES.reaching);
    const tests = Object.keys(IMPORT_CASES.reaching).filter((name) => /\.(test|spec)\./.test(name));
    expect(liveIssueImports(root).map((chain) => chain.split(' -> ')[0]).sort()).toEqual([...tests].sort());
  });

  it('passes a test that imports only the frozen copies, packages and a glob that excludes the live folder', () => {
    expect(liveIssueImports(scratch(IMPORT_CASES.safe))).toEqual([]);
  });
});
