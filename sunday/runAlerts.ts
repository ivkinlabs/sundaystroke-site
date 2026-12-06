import { displaySunday } from './calendar.ts';
import { SITE_ORIGIN } from './sources.ts';
import type { RunAlerts, Step, StopRecord } from './types.ts';

export const NO_ALERTS: RunAlerts = { failedSteps: [], liveAnnounced: false };
export const RETRY_NOTE: string = "The run tries again at half past every hour until 22:30 today, so a fix on the site's main branch is picked up without a rerun. You get one line here when the post is live.";

export interface OwnerLine {
  html: string;
  alerts: RunAlerts;
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function issuePageUrl(issueDate: string): string {
  return `${SITE_ORIGIN}/sunday/${issueDate}/`;
}

function stopReason(firstDue: Step, stop: StopRecord | null): string {
  if (stop === null || stop.step !== firstDue) return 'The run stopped without recording why; the job log has the details.';
  return escapeHtml(stop.reason);
}

export function failureAlert(issueDate: string, due: readonly Step[], stop: StopRecord | null, sent: RunAlerts): OwnerLine | null {
  const [firstDue] = due;
  if (firstDue === undefined || sent.failedSteps.includes(firstDue)) return null;
  return {
    html: `<b>The Sunday post for ${displaySunday(issueDate)} stopped at ${firstDue}.</b>\n${stopReason(firstDue, stop)}\nStill due: ${due.join(', ')}.\n${RETRY_NOTE}`,
    alerts: { ...sent, failedSteps: [...sent.failedSteps, firstDue] },
  };
}

export function liveLine(issueDate: string, sent: RunAlerts, pageIsLive: boolean): OwnerLine | null {
  if (sent.failedSteps.length === 0 || sent.liveAnnounced || !pageIsLive) return null;
  const url = issuePageUrl(issueDate);
  return {
    html: `<b>The Sunday post for ${displaySunday(issueDate)} is live</b> after the earlier stop: <a href="${url}">${url}</a>`,
    alerts: { ...sent, liveAnnounced: true },
  };
}
