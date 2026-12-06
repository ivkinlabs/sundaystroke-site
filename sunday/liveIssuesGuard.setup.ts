import { resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { vi } from 'vitest';

const LIVE_FOLDER: string = resolve('src', 'data', 'sunday');
const PATH_TAKERS: ReadonlySet<string> = new Set([
  'readFile', 'readFileSync', 'readdir', 'readdirSync', 'opendir', 'opendirSync', 'stat', 'statSync', 'lstat', 'lstatSync',
  'existsSync', 'access', 'accessSync', 'createReadStream', 'glob', 'globSync',
]);

function pathOf(value: unknown): string | null {
  if (typeof value === 'string') return value;
  if (value instanceof URL) return fileURLToPath(value);
  return null;
}

export function refuseLiveRead(value: unknown, cwd: string = '.'): void {
  const path = pathOf(value);
  if (path === null) return;
  const absolute = resolve(cwd, path);
  if (absolute === LIVE_FOLDER || absolute.startsWith(`${LIVE_FOLDER}${sep}`)) {
    throw new Error(`a test read the live issues folder (${path}); use the frozen issues in sunday/fixtures/issues instead`);
  }
}

function guarded<T extends object>(module: T, settle: (read: () => unknown, key: string) => unknown): Record<string, unknown> {
  const exports: Record<string, unknown> = {};
  for (const key of Object.keys(module)) {
    const value: unknown = Reflect.get(module, key);
    exports[key] =
      typeof value === 'function' && PATH_TAKERS.has(key)
        ? (...args: unknown[]): unknown =>
            settle(() => {
              refuseLiveRead(args[0]);
              return Reflect.apply(value, module, args);
            }, key)
        : value;
  }
  return { ...exports, default: exports };
}

function atOnce(read: () => unknown): unknown {
  return read();
}

function later(read: () => unknown, key: string): unknown {
  return key === 'glob' ? read() : Promise.resolve().then(read);
}

vi.mock('node:fs', async (original) => guarded(await original<typeof import('node:fs')>(), atOnce));
vi.mock('fs', async (original) => guarded(await original<typeof import('fs')>(), atOnce));
vi.mock('node:fs/promises', async (original) => guarded(await original<typeof import('node:fs/promises')>(), later));
vi.mock('fs/promises', async (original) => guarded(await original<typeof import('fs/promises')>(), later));
