export type SurveyPlatform = 'ios' | 'mac' | 'web';

export interface SurveyChoice {
  value: string;
  label: string;
}

export interface SurveyQuestion {
  name: 'found' | 'sport';
  question: string;
  choices: readonly SurveyChoice[];
}

export interface SurveyScale {
  name: 'tracking' | 'recommend';
  question: string;
  lowest: number;
  highest: number;
  lowestLabel: string;
  highestLabel: string;
}

export interface SurveyBody {
  platform: SurveyPlatform;
  found: string;
  sport: string;
  tracking: number;
  recommend: number;
  wish: string | null;
  company: string;
}

export type SurveyReading = { ok: true; body: SurveyBody } | { ok: false; missing: string };
