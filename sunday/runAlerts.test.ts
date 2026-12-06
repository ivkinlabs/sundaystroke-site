import { describe, expect, it } from 'vitest';
import { NO_ALERTS, failureAlert, liveLine } from './runAlerts.ts';
import type { StopRecord } from './types.ts';

const ISSUE = '2026-12-06';
const brokenBuild: StopRecord = { issueDate: ISSUE, step: 'write', reason: 'npm run build failed in sunday/longRules.test.ts: expected issue 4 to be the next number', at: '2026-12-06T07:34:00.000Z' };

describe('failureAlert', () => {
  it('names the step, the recorded reason, what is still due and the hourly retry', () => {
    const alert = failureAlert(ISSUE, ['write', 'check', 'open-pr'], brokenBuild, NO_ALERTS);
    expect(alert?.html).toContain('<b>The Sunday post for Sunday 6 December 2026 stopped at write.</b>');
    expect(alert?.html).toContain('npm run build failed in sunday/longRules.test.ts');
    expect(alert?.html).toContain('Still due: write, check, open-pr.');
    expect(alert?.html).toContain('tries again at half past every hour');
    expect(alert?.alerts).toEqual({ failedSteps: ['write'], liveAnnounced: false });
  });

  it('says the run gave no reason when it recorded none, or one for another step', () => {
    const otherStep = { ...brokenBuild, step: 'find' as const };
    for (const stop of [null, otherStep]) {
      expect(failureAlert(ISSUE, ['write'], stop, NO_ALERTS)?.html).toContain('The run stopped without recording why');
    }
  });

  it('escapes the reason for Telegram', () => {
    expect(failureAlert(ISSUE, ['write'], { ...brokenBuild, reason: 'expected <4> & got 5' }, NO_ALERTS)?.html).toContain('expected &lt;4&gt; &amp; got 5');
  });

  it('stays quiet when a later run stops at the same step again', () => {
    expect(failureAlert(ISSUE, ['write', 'check', 'open-pr'], brokenBuild, { failedSteps: ['write'], liveAnnounced: false })).toBeNull();
  });

  it('alerts again when a later run gets further and stops at a new step', () => {
    const alert = failureAlert(ISSUE, ['open-pr'], null, { failedSteps: ['write'], liveAnnounced: false });
    expect(alert?.alerts.failedSteps).toEqual(['write', 'open-pr']);
  });

  it('sends nothing when nothing is due', () => {
    expect(failureAlert(ISSUE, [], null, NO_ALERTS)).toBeNull();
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
});
