import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { isLiveIssuesPath } from './liveIssues.ts';

const SPECIFIERS: readonly RegExp[] = [
  /\bfrom\s*['"]([^'"]+)['"]/g,
  /\bimport\s*['"]([^'"]+)['"]/g,
  /\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g,
];
const GLOBS = /\bimport\.meta\.glob(?:<[^>]*>)?\s*\(\s*(\[[^\]]*\]|['"][^'"]+['"])/g;
const QUOTED = /['"]([^'"]+)['"]/g;
const SOURCE_EXTENSIONS: readonly string[] = ['.ts', '.tsx', '.mts', '.js', '.mjs', '.jsx'];
const SKIPPED_FOLDERS: ReadonlySet<string> = new Set(['node_modules', 'dist', '.astro', '.git']);
const TEST_FILE = /\.test\.[cm]?[jt]sx?$/;

function matches(pattern: RegExp, text: string): readonly string[] {
  return [...text.matchAll(pattern)].map((match) => match[1] ?? '');
}

function resolveModule(from: string, specifier: string): string | null {
  if (!specifier.startsWith('.') && !specifier.startsWith('/')) return null;
  const base = resolve(dirname(from), specifier);
  const candidates = [base, ...SOURCE_EXTENSIONS.map((extension) => `${base}${extension}`), ...SOURCE_EXTENSIONS.map((extension) => join(base, `index${extension}`))];
  return candidates.find((candidate) => isLiveIssuesPath(candidate) || (existsSync(candidate) && statSync(candidate).isFile())) ?? null;
}

function globTarget(from: string, pattern: string): string {
  const fixed = pattern.replace(/^!/, '').split(/[*{[?]/)[0] ?? '';
  return resolve(dirname(from), fixed);
}

function dependencies(file: string): readonly string[] {
  const source = readFileSync(file, 'utf8');
  const modules = SPECIFIERS.flatMap((pattern) => matches(pattern, source))
    .map((specifier) => resolveModule(file, specifier))
    .filter((path): path is string => path !== null);
  const globs = matches(GLOBS, source)
    .flatMap((argument) => matches(QUOTED, argument))
    .map((pattern) => globTarget(file, pattern));
  return [...modules, ...globs];
}

function isFollowed(path: string): boolean {
  return SOURCE_EXTENSIONS.some((extension) => path.endsWith(extension));
}

export function liveIssueChain(testFile: string): readonly string[] | null {
  const seen = new Set<string>([testFile]);
  const queue: (readonly string[])[] = [[testFile]];
  for (let chain = queue.shift(); chain !== undefined; chain = queue.shift()) {
    const current = chain[chain.length - 1] ?? testFile;
    for (const next of dependencies(current)) {
      if (isLiveIssuesPath(next)) return [...chain, next];
      if (seen.has(next) || !isFollowed(next)) continue;
      seen.add(next);
      queue.push([...chain, next]);
    }
  }
  return null;
}

export function testFiles(root: string): readonly string[] {
  return readdirSync(root, { withFileTypes: true }).flatMap((entry) => {
    const path = join(root, entry.name);
    if (entry.isDirectory()) return SKIPPED_FOLDERS.has(entry.name) || isLiveIssuesPath(path) ? [] : testFiles(path);
    return TEST_FILE.test(entry.name) ? [path] : [];
  });
}

export function liveIssueImports(root: string): readonly string[] {
  return testFiles(root).flatMap((file) => {
    const chain = liveIssueChain(file);
    return chain === null ? [] : [chain.map((path) => relative(root, path)).join(' -> ')];
  });
}
