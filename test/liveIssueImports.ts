import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { REPO_ROOT, isLiveIssuesPath } from './liveIssues.ts';

const SPECIFIERS: readonly RegExp[] = [
  /\bfrom\s*['"`]([^'"`]+)['"`]/g,
  /\bimport\s*['"`]([^'"`]+)['"`]/g,
  /\bimport\s*\(\s*['"`]([^'"`]+)['"`]\s*\)/g,
];
const GLOBS = /\bimport\.meta\.glob(?:<[^>]*>)?\s*\(\s*(\[[^\]]*\]|['"`][^'"`]+['"`])/g;
const QUOTED = /['"`]([^'"`]+)['"`]/g;
const SOURCE_EXTENSIONS: readonly string[] = ['.ts', '.tsx', '.mts', '.js', '.mjs', '.jsx', '.astro'];
const SCRIPT_TWINS: Readonly<Record<string, readonly string[]>> = { '.js': ['.ts', '.tsx'], '.jsx': ['.tsx'], '.mjs': ['.mts'] };
const SKIPPED_FOLDERS: ReadonlySet<string> = new Set(['node_modules', 'dist', '.astro', '.git']);
const TEST_FILE = /\.(test|spec)\.[cm]?[jt]sx?$/;

function matches(pattern: RegExp, text: string): readonly string[] {
  return [...text.matchAll(pattern)].map((match) => match[1] ?? '');
}

function located(from: string, specifier: string): string | null {
  if (specifier.startsWith('.')) return resolve(dirname(from), specifier);
  if (specifier.startsWith('/')) return existsSync(dirname(specifier)) ? specifier : join(REPO_ROOT, specifier);
  return null;
}

function twins(base: string): readonly string[] {
  const extension = Object.keys(SCRIPT_TWINS).find((candidate) => base.endsWith(candidate));
  if (extension === undefined) return [];
  const stem = base.slice(0, -extension.length);
  return (SCRIPT_TWINS[extension] ?? []).map((twin) => `${stem}${twin}`);
}

function resolveModule(from: string, specifier: string): string | null {
  const base = located(from, specifier.split('?')[0] ?? specifier);
  if (base === null) return null;
  const candidates = [base, ...twins(base), ...SOURCE_EXTENSIONS.map((extension) => `${base}${extension}`), ...SOURCE_EXTENSIONS.map((extension) => join(base, `index${extension}`))];
  return candidates.find((candidate) => isLiveIssuesPath(candidate) || (existsSync(candidate) && statSync(candidate).isFile())) ?? null;
}

function globTarget(from: string, pattern: string): string | null {
  if (pattern.startsWith('!')) return null;
  return located(from, pattern.split(/[*{[?]/)[0] ?? '');
}

function dependencies(file: string): readonly string[] {
  const source = readFileSync(file, 'utf8');
  const modules = SPECIFIERS.flatMap((pattern) => matches(pattern, source))
    .map((specifier) => resolveModule(file, specifier))
    .filter((path): path is string => path !== null);
  const globs = matches(GLOBS, source)
    .flatMap((argument) => matches(QUOTED, argument))
    .map((pattern) => globTarget(file, pattern))
    .filter((path): path is string => path !== null);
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
