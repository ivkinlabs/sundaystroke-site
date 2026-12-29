import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { APP_ICONS } from '../../src/data/appBrand.ts';
import { CARD_HEIGHT, CARD_WIDTH } from '../../src/data/cardSize.ts';
import type { AppKey } from '../../src/types/apps.ts';
import type { CardArt, Screen, ShareCard } from './types.ts';

const APP_LABELS: Readonly<Record<AppKey, string>> = {
  tracer: 'Tracer',
  golfGps: 'Golf GPS',
};

function fileUrl(path: string): string {
  return pathToFileURL(resolve(path)).href;
}

const STYLE = `
@font-face { font-family: Display; src: url(${fileUrl('public/fonts/funnel-display-latin.woff2')}); font-weight: 300 800; }
@font-face { font-family: Body; src: url(${fileUrl('public/fonts/funnel-sans-latin.woff2')}); font-weight: 300 800; }
* { box-sizing: border-box; margin: 0; }
body { position: relative; width: ${CARD_WIDTH}px; height: ${CARD_HEIGHT}px; overflow: hidden; background: #060709; color: #f3f5f8; font-family: Body; }
.copy { position: absolute; left: 64px; top: 0; height: 630px; display: flex; flex-direction: column; justify-content: center; white-space: nowrap; }
h1 { font: 600 78px/1.02 Display; letter-spacing: -0.035em; }
.detail { margin-top: 24px; font-size: 33px; line-height: 1.25; color: #a3abb8; }
.apps { display: flex; gap: 26px; margin-top: 38px; font-size: 27px; font-weight: 600; }
.apps span { display: flex; align-items: center; gap: 12px; }
.apps img { width: 58px; border-radius: 13px; outline: 1px solid #ffffff30; }
.photo { position: absolute; left: 500px; top: 0; width: 700px; height: 630px; background-size: cover; }
.shade { position: absolute; inset: 0; background: linear-gradient(90deg, #060709 42%, #060709b0 52%, #06070900 72%); }
.phone { position: absolute; border: 7px solid #23262e; border-radius: 46px; outline: 2px solid #4a4f5b; background-size: cover; background-position: center; box-shadow: 0 30px 70px #000c; }
.mac { position: absolute; left: 500px; top: 62px; width: 810px; border-radius: 16px; outline: 1px solid #4a4f5b; box-shadow: 0 30px 70px #000c; }
`;

function phone(screen: Screen): string {
  return `<div class="phone" style="left:${screen.left}px;top:${screen.top}px;width:${screen.width}px;height:${screen.height}px;transform:rotate(${screen.tilt}deg);background-image:url(${fileUrl(screen.image)})"></div>`;
}

function artHtml(art: CardArt): string {
  switch (art.kind) {
    case 'photo':
      return `<div class="photo" style="background-image:url(${fileUrl(art.image)});background-position:${art.position}"></div><div class="shade"></div>`;
    case 'phones':
      return art.screens.map(phone).join('');
    case 'mac':
      return `<img class="mac" src="${fileUrl(art.image)}">`;
  }
}

function badge(app: AppKey): string {
  return `<span><img src="${fileUrl(`public${APP_ICONS[app]}`)}">${APP_LABELS[app]}</span>`;
}

export function cardHtml(card: ShareCard): string {
  return `<!doctype html><meta charset="utf-8"><style>${STYLE}</style>${artHtml(card.art)}<div class="copy"><h1>${card.title.join('<br>')}</h1><div class="detail">${card.detail.join('<br>')}</div><div class="apps">${card.apps.map(badge).join('')}</div></div>`;
}
