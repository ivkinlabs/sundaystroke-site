import type { FaqItem } from '../types/tutorial';
import { TRACER_ANDROID } from './campaigns';

export const ANDROID_PAGE_PATH: string = '/android/';
export const GOOGLE_PLAY_SUBSCRIPTIONS_HELP_URL: string = 'https://support.google.com/googleplay/answer/7018481';
export const ANDROID_REQUIREMENT: string = `${TRACER_ANDROID.minimumAndroid} or later`;
export const CANCEL_ON_ANDROID: string = 'Open Google Play, tap your profile picture, then Payments & subscriptions, then Subscriptions, pick SundayStroke and tap Cancel subscription.';

export const ANDROID_FAQS: readonly FaqItem[] = [
  {
    question: 'Is there a golf shot tracer for Android?',
    answer: 'Yes. SundayStroke Tracer runs on Android phones. It finds the strike in your swing video, follows the ball and draws a TV-style tracer line along the shot.',
  },
  {
    question: 'Which Android phones does it run on?',
    answer: `Phones with ${ANDROID_REQUIREMENT}. Tracking runs on the phone itself, so a newer phone finishes sooner.`,
  },
  {
    question: 'Is it the same as the iPhone app?',
    answer: 'Yes. Android gets the same tracking, line looks, motion effects, landing effects and editing tools as the iPhone app, and the same new versions.',
  },
  {
    question: 'Do I need a tripod?',
    answer: 'No. The line stays in place when the camera moves, so you can hold the phone. Clear, reasonably steady footage still makes tracing easier.',
  },
  {
    question: 'Is it free?',
    answer: 'It is free to download and to try. Free saves carry a small watermark and an end card. Premium saves have neither and are unlimited.',
  },
  {
    question: 'How do I cancel Premium on Android?',
    answer: `${CANCEL_ON_ANDROID} Removing the app does not cancel a subscription.`,
  },
  {
    question: 'Is Golf GPS on Android?',
    answer: 'No. Golf GPS is an iPhone app for now.',
  },
];
