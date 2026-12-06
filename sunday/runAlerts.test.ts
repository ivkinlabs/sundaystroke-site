import { describe, expect, it } from 'vitest';
import { NO_ALERTS, failureAlert, liveLine } from './runAlerts.ts';
import type { RunMoment } from './runAlerts.ts';
import type { StopRecord } from './types.ts';

const ISSUE = '2026-12-06';
const MORNING: RunMoment = { startedAt: '2026-12-06T07:30:00.000Z', madridHour: 8 };
const brokenBuild: StopRecord = { issueDate: ISSUE, step: 'write', reason: 'npm run build failed in sunday/longRules.test.ts: expected issue 4 to be the next number', at: '2026-12-06T07:34:00.000Z' };
const rejectedLead: StopRecord = { issueDate: ISSUE, step: 'check', reason: 'the checker rejected the lead: its page is dead', at: '2026-12-06T07:40:00.000Z' };

describe('failureAlert', () => {
  it('names the step, the recorded reason, what is still due and the retry', () => {
    const alert = failureAlert(ISSUE, ['write', 'check', 'open-pr'], brokenBuild, NO_ALERTS, MORNING);
    expect(alert?.html).toContain('<b>The Sunday post for Sunday 6 December 2026 stopped at write.</b>');
    expect(alert?.html).toContain('npm run build failed in sunday/longRules.test.ts');
    expect(alert?.html).toContain('Still due: write, check, open-pr.');
    expect(alert?.html).toContain('tries again every 3 hours today');
    expect(alert?.alerts).toEqual({ failedSteps: ['write'], liveAnnounced: false });
  });

  it('names the check when the checker stopped the run, though write is still due on disk', () => {
    const alert = failureAlert(ISSUE, ['write', 'check', 'open-pr'], rejectedLead, NO_ALERTS, MORNING);
    expect(alert?.html).toContain('stopped at check.');
    expect(alert?.html).toContain('the checker rejected the lead');
    expect(alert?.alerts.failedSteps).toEqual(['check']);
  });

  it('keeps this run\'s reason when the build failed after the check passed', () => {
    const alert = failureAlert(ISSUE, ['open-pr'], { ...rejectedLead, reason: 'npm run build failed in sunday/longRules.test.ts' }, NO_ALERTS, MORNING);
    expect(alert?.html).toContain('stopped at check.');
    expect(alert?.html).toContain('npm run build failed in sunday/longRules.test.ts');
    expect(alert?.html).toContain('Still due: open-pr.');
  });

  it('names the first due step when the run recorded nothing', () => {
    const alert = failureAlert(ISSUE, ['open-pr'], null, NO_ALERTS, MORNING);
    expect(alert?.html).toContain('stopped at open-pr.');
    expect(alert?.html).toContain('The run stopped without recording why');
  });

  it('ignores a reason recorded by an earlier run', () => {
    const later: RunMoment = { startedAt: '2026-12-06T10:30:00.000Z', madridHour: 11 };
    expect(failureAlert(ISSUE, ['write'], brokenBuild, NO_ALERTS, later)?.html).toContain('The run stopped without recording why');
  });

  it('escapes the reason for Telegram', () => {
    expect(failureAlert(ISSUE, ['write'], { ...brokenBuild, reason: 'expected <4> & got 5' }, NO_ALERTS, MORNING)?.html).toContain('expected &lt;4&gt; &amp; got 5');
  });

  it('keeps a multi-line reason on one line', () => {
    const html = failureAlert(ISSUE, ['write'], { ...brokenBuild, reason: 'npm run build failed\n  at sunday/longRules.test.ts:12\n' }, NO_ALERTS, MORNING)?.html;
    expect(html).toContain('npm run build failed at sunday/longRules.test.ts:12\nStill due');
  });

  it('says the last run of the day retries nothing', () => {
    const html = failureAlert(ISSUE, ['write'], null, NO_ALERTS, { startedAt: null, madridHour: 20 })?.html;
    expect(html).toContain('This was the last run today');
    expect(html).not.toContain('tries again');
  });

  it('stays quiet when a later run stops at the same step again', () => {
    expect(failureAlert(ISSUE, ['write', 'check', 'open-pr'], null, { failedSteps: ['write'], liveAnnounced: false }, MORNING)).toBeNull();
  });

  it('alerts again when a later run gets further and stops at a new step', () => {
    const alert = failureAlert(ISSUE, ['open-pr'], null, { failedSteps: ['write'], liveAnnounced: false }, MORNING);
    expect(alert?.alerts.failedSteps).toEqual(['write', 'open-pr']);
  });

  it('sends nothing when nothing is due', () => {
    expect(failureAlert(ISSUE, [], null, NO_ALERTS, MORNING)).toBeNull();
  });
});

describe('liveLine', () => {
  const failedOnce = { failedSteps: ['write' as const], liveAnnounced: false };

  it('sends one line with the page link once the page is live after a stop', () => {
    const line = liveLine(ISSUE, failedOnce, true);
    expect(line?.html).toContain('is live');
    expect(line?.html).toContain('https://sundaystroke.com/sunday/2026-12-06/');
    expect(line?.alerts.liveAnnounced).toBe(true);
  });

  it('waits while the page is not live yet', () => {
    expect(liveLine(ISSUE, failedOnce, false)).toBeNull();
  });

  it('says nothing in a week without a stop, or a second time', () => {
    expect(liveLine(ISSUE, NO_ALERTS, true)).toBeNull();
    expect(liveLine(ISSUE, { ...failedOnce, liveAnnounced: true }, true)).toBeNull();
  });

  it('says nothing when only the report stopped, since the post itself never did', () => {
    expect(liveLine(ISSUE, { failedSteps: ['report'], liveAnnounced: false }, true)).toBeNull();
  });
});
