import { execFileSync } from 'node:child_process';
import { lstatSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { missingSentinels, uiStringsIn } from '../src/lib/tracerStrings.ts';

const REPOSITORY = 'ivkinlabs/tracer';
const SOURCE_ROOTS: readonly string[] = ['SundayStroke', 'Packages'];
const SKIPPED_PARTS: readonly string[] = ['Tests', 'e2e', 'TestSupport'];
const OUTPUT = 'src/data/tracerStrings.ts';

function swiftFiles(dir: string): readonly string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (SKIPPED_PARTS.some((part) => name.includes(part))) return [];
    const entry = lstatSync(path);
    if (entry.isDirectory()) return swiftFiles(path);
    return entry.isFile() && name.endsWith('.swift') ? [path] : [];
  });
}

const checkout: string = mkdtempSync(join(tmpdir(), 'tracer-strings-'));
try {
  execFileSync('git', ['clone', '--quiet', '--depth', '1', `https://github.com/${REPOSITORY}.git`, checkout], { stdio: 'inherit' });
  const commit: string = execFileSync('git', ['-C', checkout, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  const strings: readonly string[] = [
    ...new Set(
      SOURCE_ROOTS.flatMap((root) => swiftFiles(join(checkout, root))).flatMap((file) =>
        uiStringsIn(readFileSync(file, 'utf8')),
      ),
    ),
  ].sort();
  const missing: readonly string[] = missingSentinels(strings);
  if (missing.length > 0) throw new Error(`${REPOSITORY}@${commit.slice(0, 8)} has none of ${missing.join(', ')}: the source layout changed, fix SOURCE_ROOTS before syncing`);
  const syncedOn: string = new Date().toISOString().slice(0, 10);
  writeFileSync(
    OUTPUT,
    `import type { TracerStrings } from '../types/tracerUi';\n\nexport const TRACER_STRINGS: TracerStrings = ${JSON.stringify({ repository: REPOSITORY, commit, syncedOn, strings }, null, 2)};\n`,
  );
  console.log(`${strings.length} strings from ${REPOSITORY}@${commit.slice(0, 8)} written to ${OUTPUT}`);
} finally {
  rmSync(checkout, { recursive: true, force: true });
}
