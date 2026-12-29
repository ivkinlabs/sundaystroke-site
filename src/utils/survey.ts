import { SURVEY_FOUND, SURVEY_HONEYPOT, SURVEY_SCALES, SURVEY_SPORT } from '../data/survey';
import type { SurveyPlatform, SurveyQuestion, SurveyReading, SurveyScale } from '../types/survey';

const APPS: readonly SurveyPlatform[] = ['ios', 'android', 'mac'];

type Picked<Value extends string> = { ok: true; value: Value } | { ok: false; missing: string };

export function surveyPlatform(search: string): SurveyPlatform {
  const from = new URLSearchParams(search).get('from');
  return APPS.find((app) => app === from) ?? 'web';
}

export function scaleValues(scale: SurveyScale): readonly number[] {
  return Array.from({ length: scale.highest - scale.lowest + 1 }, (_, index) => scale.lowest + index);
}

function pickChoice<Name extends string, Value extends string>(values: ReadonlyMap<string, string>, question: SurveyQuestion<Name, Value>): Picked<Value> {
  const given = values.get(question.name);
  const choice = question.choices.find((option) => option.value === given);
  return choice === undefined ? { ok: false, missing: question.question } : { ok: true, value: choice.value };
}

function pickScore(values: ReadonlyMap<string, string>, scale: SurveyScale): { ok: true; value: number } | { ok: false; missing: string } {
  const text = values.get(scale.name) ?? '';
  const score = Number(text);
  if (text === '' || !Number.isInteger(score) || score < scale.lowest || score > scale.highest) return { ok: false, missing: scale.question };
  return { ok: true, value: score };
}

function scale(name: SurveyScale['name']): SurveyScale {
  const found = SURVEY_SCALES.find((candidate) => candidate.name === name);
  if (found === undefined) throw new Error(`No survey scale ${name}`);
  return found;
}

export function readSurvey(values: ReadonlyMap<string, string>, platform: SurveyPlatform): SurveyReading {
  const found = pickChoice(values, SURVEY_FOUND);
  if (!found.ok) return found;
  const sport = pickChoice(values, SURVEY_SPORT);
  if (!sport.ok) return sport;
  const tracking = pickScore(values, scale('tracking'));
  if (!tracking.ok) return tracking;
  const recommend = pickScore(values, scale('recommend'));
  if (!recommend.ok) return recommend;
  const wish = (values.get('wish') ?? '').trim();
  return {
    ok: true,
    body: {
      platform,
      found: found.value,
      sport: sport.value,
      tracking: tracking.value,
      recommend: recommend.value,
      wish: wish === '' ? null : wish,
      leave_empty: values.get(SURVEY_HONEYPOT) ?? '',
    },
  };
}
