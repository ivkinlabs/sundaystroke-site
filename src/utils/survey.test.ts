import { describe, expect, it } from 'vitest';
import { readSurvey, surveyPlatform } from './survey';

const IPHONE_SAFARI = 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1';
const MAC_SAFARI = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Safari/605.1.15';

describe('surveyPlatform', () => {
  it('takes the app named in ?from', () => {
    expect(surveyPlatform('?from=mac', IPHONE_SAFARI)).toBe('mac');
    expect(surveyPlatform('?from=ios', MAC_SAFARI)).toBe('ios');
  });

  it('counts an iPhone browser as the phone app when nothing is named', () => {
    expect(surveyPlatform('', IPHONE_SAFARI)).toBe('ios');
  });

  it('counts anything else as the web', () => {
    expect(surveyPlatform('', MAC_SAFARI)).toBe('web');
    expect(surveyPlatform('?from=android', MAC_SAFARI)).toBe('web');
  });
});

function answers(overrides: Record<string, string> = {}): ReadonlyMap<string, string> {
  return new Map(Object.entries({ found: 'friend', sport: 'disc_golf', tracking: '4', recommend: '0', wish: '  Trace two throws in one video. ', company: '', ...overrides }));
}

describe('readSurvey', () => {
  it('builds the body the feedback service takes', () => {
    expect(readSurvey(answers(), 'mac')).toEqual({
      ok: true,
      body: { platform: 'mac', found: 'friend', sport: 'disc_golf', tracking: 4, recommend: 0, wish: 'Trace two throws in one video.', company: '' },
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
    const reading = readSurvey(answers({ company: 'Cheap Golf Deals' }), 'web');
    expect(reading.ok && reading.body.company).toBe('Cheap Golf Deals');
  });
});
