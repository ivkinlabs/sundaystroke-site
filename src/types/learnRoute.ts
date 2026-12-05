import type { Tutorial } from './tutorial';

export interface GuideRoute {
  kind: 'guide';
  tutorial: Tutorial;
}

export interface MovedRoute {
  kind: 'moved';
  target: Tutorial;
}

export type LearnRoute = GuideRoute | MovedRoute;
