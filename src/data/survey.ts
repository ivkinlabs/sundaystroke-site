import type { SurveyFound, SurveyQuestion, SurveyScale, SurveySport } from '../types/survey';

export const SURVEY_ENDPOINT: string = 'https://tracer-feedback.a-a67.workers.dev/v1/survey';

export const SURVEY_WISH_MAX: number = 2000;

export const SURVEY_HONEYPOT: string = 'leave_empty';

export const SURVEY_FOUND: SurveyQuestion<'found', SurveyFound> = {
  name: 'found',
  question: 'How did you find SundayStroke?',
  choices: [
    { value: 'app_store', label: 'Searching the App Store' },
    { value: 'search', label: 'Searching the web' },
    { value: 'friend', label: 'A friend told me' },
    { value: 'social', label: 'Social media' },
    { value: 'video', label: 'A video with a traced shot' },
    { value: 'other', label: 'Somewhere else' },
  ],
};

export const SURVEY_SPORT: SurveyQuestion<'sport', SurveySport> = {
  name: 'sport',
  question: 'What do you trace most?',
  choices: [
    { value: 'golf', label: 'Golf swings' },
    { value: 'putting', label: 'Putts' },
    { value: 'disc_golf', label: 'Disc golf throws' },
    { value: 'other', label: 'Another sport' },
  ],
};

export const SURVEY_SCALES: readonly SurveyScale[] = [
  {
    name: 'tracking',
    question: 'How often does automatic tracking find your ball or disc?',
    lowest: 1,
    highest: 5,
    lowestLabel: 'Almost never',
    highestLabel: 'Every time',
  },
  {
    name: 'recommend',
    question: 'How likely are you to recommend SundayStroke to a friend?',
    lowest: 0,
    highest: 10,
    lowestLabel: 'Not at all',
    highestLabel: 'Certainly',
  },
];
