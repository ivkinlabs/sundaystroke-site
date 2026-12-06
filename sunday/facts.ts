import { existsSync } from 'node:fs';
import { madridDay } from './calendar.ts';
import { doneMessage, stepsStillDue } from './done.ts';
import { COMMAND_TIMEOUT_MS, run } from './exec.ts';
import { fetchMain, issueOnMain, issuesOnMain, openPull } from './github.ts';
import { issueDateFor, plan } from './plan.ts';
import { NO_ALERTS, failureAlert, issuePageUrl, liveLine } from './runAlerts.ts';
import type { OwnerLine } from './runAlerts.ts';
import { FACTORY_APP, FACTORY_RUNTIME } from './sources.ts';
import { REPORT_MARKER, readRunAlerts, readStop, statePaths, writeJson } from './state.ts';
import type { StatePaths } from './state.ts';
import type { IssueState, MadridDay, Plan } from './types.ts';

interface CurrentPlan {
  today: MadridDay;
  paths: StatePaths;
  result: Plan;
}

function issueState(issueDate: string): IssueState {
  if (issueOnMain(issueDate) !== null) return 'merged';
  return openPull(issueDate) === null ? 'none' : 'open-pr';
}

function currentPlan(): CurrentPlan {
  const today = madridDay(new Date());
  const issueDate = issueDateFor(today);
  const paths = statePaths(issueDate);
  fetchMain();
  const result = plan({
    today,
    issueState: issueState(issueDate),
    candidatesCollected: existsSync(paths.candidates),
    publishedIssues: issuesOnMain().length,
    reportSent: existsSync(REPORT_MARKER),
  });
  return { today, paths, result };
}

export async function commandPlan(): Promise<void> {
  const { today, paths, result } = currentPlan();
  console.log(JSON.stringify({ ...result, today, paths, reportMarker: REPORT_MARKER, factoryRuntime: FACTORY_RUNTIME }, null, 2));
}

function tellOwner(paths: StatePaths, line: OwnerLine): void {
  run('uv', ['run', '--frozen', '--project', FACTORY_RUNTIME, 'factory', 'notify', FACTORY_APP, line.html], COMMAND_TIMEOUT_MS);
  writeJson(paths.alerts, line.alerts);
}

async function pageIsLive(issueDate: string): Promise<boolean> {
  if (issueOnMain(issueDate) === null) return false;
  const response = await fetch(issuePageUrl(issueDate), { method: 'HEAD', redirect: 'follow' });
  return response.ok;
}

export async function commandDone(): Promise<void> {
  const { paths, result } = currentPlan();
  const due = stepsStillDue(result, { checked: existsSync(paths.check) });
  const message = doneMessage(result.issueDate, due);
  const sent = readRunAlerts(paths.alerts, NO_ALERTS);
  if (due.length === 0) {
    console.log(message);
    if (sent.failedSteps.length === 0 || sent.liveAnnounced) return;
    const live = liveLine(result.issueDate, sent, await pageIsLive(result.issueDate));
    if (live !== null) tellOwner(paths, live);
    return;
  }
  console.error(message);
  process.exitCode = 1;
  const alert = failureAlert(result.issueDate, due, readStop(paths.stopped), sent);
  if (alert !== null) tellOwner(paths, alert);
}
