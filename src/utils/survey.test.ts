import { describe, expect, it } from 'vitest';
import { SURVEY_SCALES } from '../data/survey';
import { readSurvey, scaleValues, surveyPlatform } from './survey';

describe('surveyPlatform', () => {
  it('takes the app named in ?from', () => {
    expect(surveyPlatform('?from=mac')).toBe('mac');
    expect(surveyPlatform('?from=ios')).toBe('ios');
    expect(surveyPlatform('?from=android')).toBe('android');
  });

  it('counts anything else as the web', () => {
    expect(surveyPlatform('')).toBe('web');
    expect(surveyPlatform('?from=windows')).toBe('web');
  });
});

describe('scaleValues', () => {
  it('lists every score from the lowest to the highest', () => {
    expect(scaleValues(SURVEY_SCALES[0])).toEqual([1, 2, 3, 4, 5]);
    expect(scaleValues(SURVEY_SCALES[1])).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });
});

function answers(overrides: Record<string, string> = {}): ReadonlyMap<string, string> {
  return new Map(Object.entries({ found: 'friend', sport: 'disc_golf', tracking: '4', recommend: '0', wish: '  Trace two throws in one video. ', leave_empty: '', ...overrides }));
}

describe('readSurvey', () => {
  it('builds the body the feedback service takes', () => {
    expect(readSurvey(answers(), 'mac')).toEqual({
      ok: true,
      body: { platform: 'mac', found: 'friend', sport: 'disc_golf', tracking: 4, recommend: 0, wish: 'Trace two throws in one video.', leave_empty: '' },
    });
  });

  it('sends a blank comment as no wish', () => {
    const reading = readSurvey(answers({ wish: '   ' }), 'web');
    expect(reading.ok && reading.body.wish).toBeNull();
  });

  it('names the first unanswered question', () => {
    expect(readSurvey(answers({ sport: '' }), 'web')).toEqual({ ok: false, missing: 'What do you trace most?' });
    expect(readSurvey(answers({ tracking: '' }), 'web')).toEqual({ ok: false, missing: 'How often does automatic tracking find your ball or disc?' });
  });

  it('refuses a value outside the choices or the scale', () => {
    expect(readSurvey(answers({ found: 'billboard' }), 'web').ok).toBe(false);
    expect(readSurvey(answers({ recommend: '11' }), 'web').ok).toBe(false);
    expect(readSurvey(answers({ tracking: '0' }), 'web').ok).toBe(false);
  });

  it('passes the hidden field on, so the service can drop a bot', () => {
    const reading = readSurvey(answers({ leave_empty: 'Cheap Golf Deals' }), 'web');
    expect(reading.ok && reading.body.leave_empty).toBe('Cheap Golf Deals');
  });
});
