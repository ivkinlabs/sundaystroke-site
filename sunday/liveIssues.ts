import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, normalize, relative } from 'node:path';

export const LIVE_ISSUES_MODULE: string = join('src', 'data', 'sunday.ts');
const TEST_ROOTS: readonly string[] = ['src', 'sunday', 'scripts'];
const TEST_FILE = /\.test\.(?:ts|tsx|mts|mjs|js)$/;
const LOCAL_IMPORT = /(?:import|export)[^'"`;]*?from\s*['"](\.{1,2}\/[^'"]+)['"]|import\(\s*['"](\.{1,2}\/[^'"]+)['"]\s*\)/g;
const LIVE_FOLDER = new RegExp(`['"\`](?:\\./)?src/data/sunday/?['"\`]|\\bISSUES_DIR\\b|import\\.meta\\.glob[^)]*sunday/\\*`);

export interface LiveRead {
  test: string;
  via: readonly string[];
}

function testFiles(root: string): string[] {
  if (!existsSync(root)) return [];
  return readdirSync(root).flatMap((name) => {
    const path = join(root, name);
    if (name === 'node_modules' || name === 'fixtures') return [];
    if (statSync(path).isDirectory()) return testFiles(path);
    return TEST_FILE.test(name) ? [path] : [];
  });
}

function localImports(file: string): string[] {
  const text = readFileSync(file, 'utf8');
  return [...text.matchAll(LOCAL_IMPORT)].flatMap((match) => {
    const target = match[1] ?? match[2];
    if (target === undefined) return [];
    const path = normalize(join(dirname(file), target));
    return existsSync(path) && statSync(path).isFile() ? [path] : [];
  });
}

function readsLiveFolder(file: string): boolean {
  return LIVE_FOLDER.test(readFileSync(file, 'utf8'));
}

function liveChain(test: string, liveModule: string): readonly string[] | null {
  const seen = new Set<string>([test]);
  const queue: string[][] = [[test]];
  while (queue.length > 0) {
    const chain = queue.shift() ?? [];
    const file = chain.at(-1) ?? test;
    if (file === liveModule || (file === test && readsLiveFolder(file))) return chain;
    for (const next of localImports(file)) {
      if (seen.has(next)) continue;
      seen.add(next);
      queue.push([...chain, next]);
    }
  }
  return null;
}

export function liveIssueReads(roots: readonly string[] = TEST_ROOTS, liveModule: string = LIVE_ISSUES_MODULE): readonly LiveRead[] {
  const live = normalize(liveModule);
  return roots.flatMap(testFiles).flatMap((test) => {
    const chain = liveChain(normalize(test), live);
    return chain === null ? [] : [{ test: relative('.', test), via: chain.slice(1).map((file) => relative('.', file)) }];
  });
}
