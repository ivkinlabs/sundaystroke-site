import { displaySunday } from './calendar.ts';
import { SITE_ORIGIN } from './sources.ts';
import type { RunAlerts, Step, StopRecord } from './types.ts';

export const NO_ALERTS: RunAlerts = { failedSteps: [], liveAnnounced: false };
export const LAST_RUN_HOUR: number = 20;
const RETRY_NOTE: string = "The run tries again every 3 hours today, last at 20:30, so a fix on the site's main branch is picked up without a rerun. You get one line here when the post is live.";
const LAST_RUN_NOTE: string = 'This was the last run today, so nothing retries it: once a fix is on the site\'s main branch, rerun the job by hand.';
const NO_REASON: string = 'The run stopped without recording why; the job log has the details.';

export interface OwnerLine {
  html: string;
  alerts: RunAlerts;
}

export interface RunMoment {
  startedAt: string | null;
  madridHour: number;
}

function oneEscapedLine(text: string): string {
  return text.replace(/\s+/g, ' ').trim().replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function issuePageUrl(issueDate: string): string {
  return `${SITE_ORIGIN}/sunday/${issueDate}/`;
}

function thisRunsStop(stop: StopRecord | null, run: RunMoment): StopRecord | null {
  if (stop === null) return null;
  if (run.startedAt !== null && Date.parse(stop.at) < Date.parse(run.startedAt)) return null;
  return stop;
}

export function failureAlert(issueDate: string, due: readonly Step[], stop: StopRecord | null, sent: RunAlerts, run: RunMoment): OwnerLine | null {
  const recorded = thisRunsStop(stop, run);
  const step = recorded?.step ?? due[0];
  if (due.length === 0 || step === undefined || sent.failedSteps.includes(step)) return null;
  const reason = recorded === null ? NO_REASON : oneEscapedLine(recorded.reason);
  const next = run.madridHour >= LAST_RUN_HOUR ? LAST_RUN_NOTE : RETRY_NOTE;
  return {
    html: `<b>The Sunday post for ${displaySunday(issueDate)} stopped at ${step}.</b>\n${reason}\nStill due: ${due.join(', ')}.\n${next}`,
    alerts: { ...sent, failedSteps: [...sent.failedSteps, step] },
  };
}

export function postStopped(sent: RunAlerts): boolean {
  return sent.failedSteps.some((step) => step !== 'report');
}

export function liveLine(issueDate: string, sent: RunAlerts, pageIsLive: boolean): OwnerLine | null {
  if (!postStopped(sent) || sent.liveAnnounced || !pageIsLive) return null;
  const url = issuePageUrl(issueDate);
  return {
    html: `<b>The Sunday post for ${displaySunday(issueDate)} is live</b> after the earlier stop: <a href="${url}">${url}</a>`,
    alerts: { ...sent, liveAnnounced: true },
  };
}
