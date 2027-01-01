import { displayDay } from '../utils/dates';
import type { TextCard } from '../types/textCard';

export const TEXT_CARDS: readonly TextCard[] = [
  { file: 'handicap', title: ['How a golf handicap', 'is calculated.'], detail: 'World Handicap System' },
  { file: 'calculator', title: ['Estimate a handicap', 'from your rounds.'], detail: 'Golf handicap calculator' },
  { file: 'sunday', title: ['The Sunday post.'], detail: 'A short weekly golf read' },
  { file: 'support', title: ['Support for', 'SundayStroke Tracer.'], detail: 'Help' },
  { file: 'manual', title: ['Trace a flight', 'by hand.'], detail: 'Help' },
  { file: 'community', title: ['Share a traced', 'video.'], detail: 'Community' },
  { file: 'survey', title: ['Help us shape', 'SundayStroke.'], detail: 'Survey' },
  { file: 'privacy', title: ['Privacy policy.'], detail: 'SundayStroke apps' },
  { file: 'terms', title: ['Terms of use.'], detail: 'SundayStroke apps' },
  { file: 'refunds', title: ['Refund policy.'], detail: 'SundayStroke apps' },
];

export function sundayCard(slug: string): TextCard {
  return { file: `sunday-${slug}`, title: ['The Sunday post,', displayDay(slug)], detail: 'A short weekly golf read' };
}

export function textCardPath(card: TextCard): string {
  return `/og/pages/${card.file}.png`;
}
