import type { StoreTarget } from './apps';
import type { VideoLoop } from './video';

export interface AppCard {
  target: StoreTarget;
  href: string;
  linkLabel: string;
  eyebrow: string;
  title: string;
  body: string;
  loop: VideoLoop;
}
