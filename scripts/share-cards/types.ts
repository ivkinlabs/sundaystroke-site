import type { AppKey } from '../../src/types/apps.ts';

export interface Screen {
  image: string;
  left: number;
  top: number;
  width: number;
  height: number;
  tilt: number;
}

export type CardArt =
  | { kind: 'photo'; image: string; position: string }
  | { kind: 'phones'; screens: readonly Screen[] }
  | { kind: 'mac'; image: string };

export interface ShareCard {
  file: string;
  title: readonly string[];
  detail: readonly string[];
  apps: readonly AppKey[];
  art: CardArt;
}

export interface CardFingerprint {
  source: string;
  image: string;
}
