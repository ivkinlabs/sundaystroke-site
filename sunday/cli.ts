import { issueDateArgument } from './calendar.ts';
import { commandFind } from './collect.ts';
import { commandDone, commandPlan } from './facts.ts';
import { issuesOnMain, fetchMain } from './github.ts';
import { commandCheck, commandOpenPull, commandValidate } from './issueCheck.ts';
import { commandPreview } from './previews.ts';
import { REPORT_MARKER, isStep, statePaths, withLock, writeJson } from './state.ts';

type Command = (args: readonly string[]) => void | Promise<void>;

function dateArgument(args: readonly string[]): string {
  const at = args.indexOf('--date');
  const value = at >= 0 ? args[at + 1] : undefined;
  if (value === undefined) throw new Error('--date yyyy-mm-dd is required');
  return issueDateArgument(value);
}

function option(args: readonly string[], name: string): string {
  const at = args.indexOf(name);
  const value = at >= 0 ? args[at + 1] : undefined;
  if (value === undefined || value.trim() === '') throw new Error(`${name} is required`);
  return value.trim();
}

function recordStop(args: readonly string[]): void {
  const issueDate = dateArgument(args);
  const step = option(args, '--step');
  if (!isStep(step)) throw new Error(`--step must be one of the plan's steps, not "${step}"`);
  writeJson(statePaths(issueDate).stopped, { issueDate, step, reason: option(args, '--reason'), at: new Date().toISOString() });
}

function locked(work: (issueDate: string) => void | Promise<void>): Command {
  return (args) => withLock(async () => work(dateArgument(args)));
}

function markReported(): void {
  fetchMain();
  writeJson(REPORT_MARKER, { reportedAt: new Date().toISOString(), issues: issuesOnMain().length });
}

const COMMANDS: Readonly<Record<string, Command>> = {
  plan: commandPlan,
  done: commandDone,
  find: locked(commandFind),
  preview: locked(commandPreview),
  validate: (args) => commandValidate(dateArgument(args)),
  check: locked(commandCheck),
  'open-pr': locked(commandOpenPull),
  'mark-reported': () => withLock(async () => markReported()),
  stopped: (args) => withLock(async () => recordStop(args)),
};

const [name, ...rest] = process.argv.slice(2);
const command = name === undefined ? undefined : COMMANDS[name];
if (command === undefined) {
  console.error(`usage: node sunday/cli.ts <${Object.keys(COMMANDS).join('|')}> [--date yyyy-mm-dd]`);
  process.exit(2);
}
await command(rest);
