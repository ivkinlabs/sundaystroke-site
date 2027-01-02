export type SurveyPlatform = 'ios' | 'android' | 'mac' | 'web';

export type SurveyFound = 'app_store' | 'search' | 'friend' | 'social' | 'video' | 'other';

export type SurveySport = 'golf' | 'putting' | 'disc_golf' | 'other';

export interface SurveyChoice<Value extends string> {
  value: Value;
  label: string;
}

export interface SurveyQuestion<Name extends string, Value extends string> {
  name: Name;
  question: string;
  choices: readonly SurveyChoice<Value>[];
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
  found: SurveyFound;
  sport: SurveySport;
  tracking: number;
  recommend: number;
  wish: string | null;
  leave_empty: string;
}

export type SurveyReading = { ok: true; body: SurveyBody } | { ok: false; missing: string };
