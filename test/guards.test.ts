import { mkdtempSync, readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import { liveIssueChain, liveIssueImports } from './liveIssueImports.ts';
import { LIVE_ISSUES_FOLDER, REPO_ROOT } from './liveIssues.ts';

function scratch(files: Readonly<Record<string, string>>): string {
  const root = mkdtempSync(join(tmpdir(), 'live-issues-'));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(root, path, '..'), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}

const liveModule = relative(REPO_ROOT, `${LIVE_ISSUES_FOLDER}.ts`);

describe('no test reaches the live Sunday issues', () => {
  it('finds no test whose imports lead to src/data/sunday', () => {
    expect(liveIssueImports(REPO_ROOT)).toEqual([]);
  });

  it('refuses to read the live issues folder or a file in it, by path or by URL', () => {
    expect(() => readdirSync('src/data/sunday')).toThrow('must not read the live Sunday issues');
    expect(() => readFileSync(join(LIVE_ISSUES_FOLDER, '2026-11-01.json'), 'utf8')).toThrow('must not read the live Sunday issues');
    expect(() => readFileSync(new URL('../src/data/sunday/2026-11-01.json', import.meta.url))).toThrow('must not read the live Sunday issues');
    expect(() => readFile('src/data/sunday/2026-11-01.json')).toThrow('must not read the live Sunday issues');
  });

  it('still reads the frozen copies', () => {
    expect(readdirSync('sunday/fixtures/issues').length).toBeGreaterThan(0);
  });
});

describe('liveIssueChain', () => {
  it('follows a helper that imports the live issues module', () => {
    const root = scratch({ 'a.test.ts': "import { x } from './helper.ts';", 'helper.ts': `import { SUNDAY_PAGES } from '${join(REPO_ROOT, liveModule)}';` });
    expect(liveIssueChain(join(root, 'a.test.ts'))?.map((path) => path.split('/').pop())).toEqual(['a.test.ts', 'helper.ts', 'sunday.ts']);
  });

  it('catches an import without an extension, a dynamic import and a glob of the folder', () => {
    const live = join(REPO_ROOT, 'src/data/sunday');
    const root = scratch({
      'bare.test.ts': `import '${live}';`,
      'dynamic.test.ts': `const pages = await import('${live}.ts');`,
      'glob.test.ts': `const files = import.meta.glob<string>(['${live}/*.json'], { eager: true });`,
    });
    for (const name of ['bare.test.ts', 'dynamic.test.ts', 'glob.test.ts']) expect(liveIssueChain(join(root, name)), name).not.toBeNull();
  });

  it('passes a test that imports only the frozen copies and packages', () => {
    const root = scratch({ 'ok.test.ts': "import { describe } from 'vitest';\nimport { FROZEN } from './fixtures.ts';", 'fixtures.ts': "const files = import.meta.glob('./fixtures/issues/*.json');" });
    expect(liveIssueImports(root)).toEqual([]);
  });
});
