import { APPS } from '../data/campaigns';
import { APP_ENTITIES } from '../data/seo';
import type { AppKey } from '../types/apps';

export function requirementText(app: AppKey): string {
  const iphone = `iPhone with ${APP_ENTITIES[app].requirements.minimumIos} or later`;
  const android = APPS[app].googlePlay;
  return android === null ? iphone : `${iphone}, or Android phone with ${android.minimumAndroid} or later`;
}
