import { SURVEY_CHOICE_QUESTIONS, SURVEY_HONEYPOT, SURVEY_SCALES } from '../data/survey';
import type { SurveyPlatform, SurveyReading } from '../types/survey';

const APPS: readonly SurveyPlatform[] = ['ios', 'mac'];
const APPLE_MOBILE = /\b(?:iPhone|iPad|iPod)\b/;

export function surveyPlatform(search: string, userAgent: string): SurveyPlatform {
  const from = new URLSearchParams(search).get('from');
  const named = APPS.find((app) => app === from);
  if (named !== undefined) return named;
  return APPLE_MOBILE.test(userAgent) ? 'ios' : 'web';
}

export function readSurvey(values: ReadonlyMap<string, string>, platform: SurveyPlatform): SurveyReading {
  const choices: Record<string, string> = {};
  for (const question of SURVEY_CHOICE_QUESTIONS) {
    const value = values.get(question.name) ?? '';
    if (!question.choices.some((choice) => choice.value === value)) return { ok: false, missing: question.question };
    choices[question.name] = value;
  }
  const scores: Record<string, number> = {};
  for (const scale of SURVEY_SCALES) {
    const text = values.get(scale.name) ?? '';
    const score = Number(text);
    if (text === '' || !Number.isInteger(score) || score < scale.lowest || score > scale.highest) return { ok: false, missing: scale.question };
    scores[scale.name] = score;
  }
  const wish = (values.get('wish') ?? '').trim();
  return {
    ok: true,
    body: {
      platform,
      found: choices.found,
      sport: choices.sport,
      tracking: scores.tracking,
      recommend: scores.recommend,
      wish: wish === '' ? null : wish,
      company: values.get(SURVEY_HONEYPOT) ?? '',
    },
  };
}
