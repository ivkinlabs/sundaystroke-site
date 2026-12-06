import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, normalize, relative, sep } from 'node:path';

export const LIVE_ISSUES_MODULE: string = join('src', 'data', 'sunday.ts');
const TEST_ROOTS: readonly string[] = ['src', 'sunday', 'scripts'];
const TEST_FILE = /\.(?:test|spec)\.(?:ts|tsx|mts|mjs|js)$/;
const LOCAL_IMPORT = /\bfrom\s*['"](\.{1,2}\/[^'"]+)['"]|\bimport\s*\(?\s*['"](\.{1,2}\/[^'"]+)['"]/g;
const SOURCE_EXTENSIONS: readonly string[] = ['', '.ts', '.tsx', '.mts', '.mjs', '.js', '.astro'];
const INDEX_FILES: readonly string[] = ['index.ts', 'index.js'];

export interface LiveRead {
  test: string;
  via: readonly string[];
}

interface LiveTarget {
  module: string;
  folder: string;
}

function testFiles(root: string, live: LiveTarget): string[] {
  if (!existsSync(root)) return [];
  return readdirSync(root).flatMap((name) => {
    const path = join(root, name);
    if (name === 'node_modules' || insideFolder(normalize(path), live.folder)) return [];
    if (statSync(path).isDirectory()) return testFiles(path, live);
    return TEST_FILE.test(name) ? [path] : [];
  });
}

function insideFolder(path: string, folder: string): boolean {
  return path === folder || path.startsWith(`${folder}${sep}`);
}

function resolveImport(base: string, live: LiveTarget): string | null {
  const candidates = [...SOURCE_EXTENSIONS.map((extension) => `${base}${extension}`), ...INDEX_FILES.map((name) => join(base, name))];
  const liveHit = candidates.find((candidate) => candidate === live.module) ?? candidates.find((candidate) => insideFolder(candidate, live.folder));
  if (liveHit !== undefined) return liveHit;
  return candidates.find((candidate) => existsSync(candidate) && statSync(candidate).isFile()) ?? null;
}

function localImports(file: string, live: LiveTarget): string[] {
  const text = readFileSync(file, 'utf8');
  return [...text.matchAll(LOCAL_IMPORT)].flatMap((match) => {
    const target = match[1] ?? match[2];
    if (target === undefined) return [];
    const resolved = resolveImport(normalize(join(dirname(file), target)), live);
    return resolved === null ? [] : [resolved];
  });
}

function liveChain(test: string, live: LiveTarget): readonly string[] | null {
  const seen = new Set<string>([test]);
  const queue: string[][] = [[test]];
  while (queue.length > 0) {
    const chain = queue.shift() ?? [];
    const file = chain.at(-1) ?? test;
    if (file === live.module || insideFolder(file, live.folder)) return chain;
    for (const next of localImports(file, live)) {
      if (seen.has(next)) continue;
      seen.add(next);
      queue.push([...chain, next]);
    }
  }
  return null;
}

export function liveIssueReads(roots: readonly string[] = TEST_ROOTS, liveModule: string = LIVE_ISSUES_MODULE): readonly LiveRead[] {
  const module = normalize(liveModule);
  const live: LiveTarget = { module, folder: module.replace(/\.ts$/, '') };
  return roots.flatMap((root) => testFiles(root, live)).flatMap((test) => {
    const chain = liveChain(normalize(test), live);
    return chain === null ? [] : [{ test: relative('.', test), via: chain.slice(1).map((file) => relative('.', file)) }];
  });
}
