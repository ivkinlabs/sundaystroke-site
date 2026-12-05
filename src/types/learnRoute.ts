import type { MovedGuide, Tutorial } from './tutorial';

export interface GuideRoute {
  kind: 'guide';
  tutorial: Tutorial;
}

export interface MovedRoute {
  kind: 'moved';
  moved: MovedGuide;
  target: Tutorial;
}

export type LearnRoute = GuideRoute | MovedRoute;
