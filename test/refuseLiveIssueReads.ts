import fs from 'node:fs';
import fsPromises from 'node:fs/promises';
import { syncBuiltinESMExports } from 'node:module';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FROZEN_ISSUES_FOLDER, isLiveIssuesPath } from './liveIssues.ts';

const READS: readonly (readonly [object, readonly string[]])[] = [
  [fs, ['readFile', 'readFileSync', 'readdir', 'readdirSync', 'opendir', 'opendirSync', 'open', 'openSync', 'createReadStream', 'copyFile', 'copyFileSync', 'cp', 'cpSync', 'globSync', 'glob']],
  [fsPromises, ['readFile', 'readdir', 'opendir', 'open', 'copyFile', 'cp', 'glob']],
];
const GUARDED: unique symbol = Symbol.for('sundaystroke.refuseLiveIssueReads');

function pathOf(target: unknown): string | null {
  if (target instanceof URL) return target.protocol === 'file:' ? fileURLToPath(target) : null;
  if (Buffer.isBuffer(target)) return resolve(target.toString('utf8'));
  if (typeof target !== 'string') return null;
  return target.startsWith('file:') ? fileURLToPath(target) : resolve(target);
}

export function refusesLiveIssues(target: unknown): void {
  const path = pathOf(target);
  if (path !== null && isLiveIssuesPath(path)) {
    throw new Error(`Tests must not read the live Sunday issues (${path}): a new issue would break them. Read the frozen copies in ${FROZEN_ISSUES_FOLDER} instead.`);
  }
}

function guard(module: object, name: string): void {
  const original: unknown = Reflect.get(module, name);
  if (typeof original !== 'function' || Reflect.has(original, GUARDED)) return;
  const guarded = function (this: unknown, ...args: unknown[]): unknown {
    refusesLiveIssues(args[0]);
    return Reflect.apply(original, this, args);
  };
  Reflect.set(guarded, GUARDED, true);
  Reflect.set(module, name, guarded);
}

for (const [module, names] of READS) names.forEach((name) => guard(module, name));
syncBuiltinESMExports();
