import { APP_PRICING, MAC_PRO_PLAN, PRICES_CHECKED_ON, PRICE_STOREFRONT, cheapestPerMonth, formatUsd, monthlyEquivalent, periodAdjective, planSummary, pricePerPeriod, priciestPerMonth, trialText, yearlyCost } from './pricing';
import { GOLF_GPS_FREE_FAQ } from './golfGps';
import { MAC_REQUIREMENTS } from './mac';
import { CANCEL_ON_ANDROID } from './android';
import { APP_TIERS, freeLimit } from './tiers';
import type { AppPricing, FreeTrial, PricePlan } from '../types/pricing';
import type { FaqItem } from '../types/tutorial';

const UNLISTED_TRIAL: string = 'Any free trial is shown in the app before you buy.';
const TRACER: AppPricing = APP_PRICING.tracer;
const GOLF_GPS: AppPricing = APP_PRICING.golfGps;

function orList(parts: readonly string[]): string {
  const last = parts[parts.length - 1];
  if (last === undefined) throw new Error('Cannot list zero items');
  return parts.length === 1 ? last : `${parts.slice(0, -1).join(', ')} or ${last}`;
}

function listPlans(pricing: AppPricing): string {
  return orList(pricing.plans.map(planSummary));
}

export function planChoices(pricing: AppPricing): string {
  return `a ${orList(pricing.plans.map(periodAdjective))} plan`;
}

export function trialSentence(pricing: AppPricing): string {
  const withTrial = pricing.plans.filter((plan) => plan.trial.kind === 'days');
  if (pricing.plans.every((plan) => plan.trial.kind === 'notListed')) return UNLISTED_TRIAL;
  if (withTrial.length === 0) return 'No plan has a free trial.';
  return withTrial
    .map((plan) => `The ${periodAdjective(plan)} plan starts with a ${trialText(plan.trial).toLowerCase()}.`)
    .concat(withTrial.length < pricing.plans.length ? ['The other plans have none.'] : [])
    .join(' ');
}

function planTrialSentence(trial: FreeTrial): string {
  switch (trial.kind) {
    case 'days':
      return `It starts with a ${trialText(trial).toLowerCase()}.`;
    case 'none':
      return 'It has no free trial.';
    case 'notListed':
      return UNLISTED_TRIAL;
    default: {
      const exhaustive: never = trial;
      throw new Error(`Unhandled trial: ${JSON.stringify(exhaustive)}`);
    }
  }
}

export function planSentence(pricing: AppPricing, plan: PricePlan): string {
  const perMonth = plan.period === 'P1M' ? '' : `, which works out to ${formatUsd(monthlyEquivalent(plan))} a month`;
  return `The ${periodAdjective(plan)} ${pricing.paidTierName} plan in ${pricing.appName} costs ${pricePerPeriod(plan)}${perMonth}. ${planTrialSentence(plan.trial)}`;
}

export function savingSentence(pricing: AppPricing): string {
  const cheapest = cheapestPerMonth(pricing);
  const priciest = priciestPerMonth(pricing);
  if (monthlyEquivalent(cheapest) === monthlyEquivalent(priciest)) throw new Error(`${pricing.appName} has no cheaper plan to compare`);
  const saving = Math.round((1 - yearlyCost(cheapest) / yearlyCost(priciest)) * 100);
  return `That is ${String(saving)}% less than a year on the ${periodAdjective(priciest)} plan.`;
}

export function pricingAnswer(pricing: AppPricing): string {
  return `${pricing.appName} is free to download. ${pricing.paidTierName} costs ${listPlans(pricing)} on the ${PRICE_STOREFRONT} App Store, checked on ${PRICES_CHECKED_ON}.`;
}

export function cheapestAnswer(pricing: AppPricing): string {
  const plan = cheapestPerMonth(pricing);
  return `The ${plan.label.toLowerCase()} plan: ${formatUsd(plan.priceUsd)} works out to ${formatUsd(monthlyEquivalent(plan))} a month.`;
}

export const MAC_PRO_ANSWER: string = `SundayStroke Pro costs ${pricePerPeriod(MAC_PRO_PLAN)}, plus any sales tax. ${planTrialSentence(MAC_PRO_PLAN.trial)} It saves every video on the Mac with every look, up to 4K and without the logo and the end card, and includes everything Premium has on iPhone and iPad. We are preparing to sell it on sundaystroke.com; it is not on sale yet.`;

export const PRICING_FAQS: readonly FaqItem[] = [
  {
    question: `How much does ${TRACER.appName} cost?`,
    answer: pricingAnswer(TRACER),
  },
  {
    question: `Is ${TRACER.appName} free?`,
    answer: `Yes, to download and to try. The free version includes automatic golf ball tracking, disc tracking, putts drawn by hand, the Floodlit and White lines, and saves and shares ${freeLimit(APP_TIERS.tracer, 'Saves and shares')}, with a small watermark and an end card. Premium removes the watermark and the end card and makes saves unlimited.`,
  },
  {
    question: `What is the cheapest way to get Tracer ${TRACER.paidTierName}?`,
    answer: `${cheapestAnswer(TRACER)} ${savingSentence(TRACER)} ${trialSentence(TRACER)}`,
  },
  {
    question: `How much does ${GOLF_GPS.paidTierName} cost?`,
    answer: pricingAnswer(GOLF_GPS),
  },
  GOLF_GPS_FREE_FAQ,
  {
    question: 'Does one subscription cover both apps?',
    answer: `No. Tracer ${TRACER.paidTierName} is sold in Tracer and ${GOLF_GPS.paidTierName} is sold in Golf GPS. Each app has its own subscription.`,
  },
  {
    question: 'How much does SundayStroke Tracer for Mac cost?',
    answer: `It is a free download from sundaystroke.com, and you can use it without an account. Free saves are ${freeLimit(APP_TIERS.tracer, 'Saves and shares')}, with the logo and an end card. ${TRACER.paidTierName} bought on an iPhone saves one video a week on the Mac without them, once you sign in with Apple. The Mac app does not sell a plan yet. Requirements: ${MAC_REQUIREMENTS.chip}, ${MAC_REQUIREMENTS.minimumMacos}.`,
  },
  {
    question: 'How much does SundayStroke Pro for the Mac cost?',
    answer: MAC_PRO_ANSWER,
  },
  {
    question: 'How do I cancel?',
    answer: `For a plan from the App Store, open Settings on your iPhone, tap your name, then Subscriptions, pick the app and tap Cancel Subscription. For a plan from Google Play: ${CANCEL_ON_ANDROID} Cancel at least 24 hours before the period ends to stop the next renewal. Cancel Pro bought on sundaystroke.com with the link in your Paddle receipt or at paddle.net. Deleting the app does not cancel a subscription.`,
  },
  {
    question: 'Are prices the same in every country?',
    answer: `No. Apple and Google Play set local prices for each country, so outside the ${PRICE_STOREFRONT} you see a different amount. The store shows your price before you confirm.`,
  },
];
