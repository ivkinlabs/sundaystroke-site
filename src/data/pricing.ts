import type { AppKey } from '../types/apps';
import type { AppPricing, BillingPeriod, FreeTrial, PricePlan, PriceRow } from '../types/pricing';

export const PRICES_CHECKED_ON: string = '29 December 2026';
export const PRICE_STOREFRONT: string = 'US';
export const PRICE_CURRENCY: string = 'USD';
export const PRICING_PATH: string = '/pricing/';
export const PRICING_MARKDOWN_PATH: string = '/pricing.md';

const PRICING_ANCHORS: Readonly<Record<AppKey, string>> = {
  tracer: 'tracer',
  golfGps: 'golf-gps',
};

export function pricingAnchor(app: AppKey): string {
  return PRICING_ANCHORS[app];
}

export function pricingPath(app: AppKey): string {
  return `${PRICING_PATH}#${PRICING_ANCHORS[app]}`;
}

export const APP_PRICING: Readonly<Record<AppKey, AppPricing>> = {
  tracer: {
    appName: 'SundayStroke Tracer',
    paidTierName: 'Premium',
    plans: [
      { listingName: 'Sunday Stroke Premium', label: 'Yearly', period: 'P1Y', priceUsd: 49.99, trial: { kind: 'days', days: 7 } },
      { listingName: 'Premium 6 Months', label: '6 months', period: 'P6M', priceUsd: 29.99, trial: { kind: 'none' } },
      { listingName: 'Premium Weekly', label: 'Weekly', period: 'P1W', priceUsd: 5.99, trial: { kind: 'none' } },
    ],
  },
  golfGps: {
    appName: 'SundayStroke Golf GPS',
    paidTierName: 'Golf GPS Pro',
    plans: [
      { listingName: 'Golf GPS Pro Annual', label: 'Yearly', period: 'P1Y', priceUsd: 29.99, trial: { kind: 'notListed' } },
      { listingName: 'Golf GPS Pro Monthly', label: 'Monthly', period: 'P1M', priceUsd: 4.99, trial: { kind: 'notListed' } },
    ],
  },
};

export const MAC_PRO_PLAN: PricePlan = { listingName: 'SundayStroke Pro', label: 'Yearly', period: 'P1Y', priceUsd: 79, trial: { kind: 'none' } };

const WEEKS_IN_YEAR: number = 52;

const MONTHS_IN_PERIOD: Readonly<Record<BillingPeriod, number>> = {
  P1W: 12 / WEEKS_IN_YEAR,
  P1M: 1,
  P6M: 6,
  P1Y: 12,
};


const BILLED_EVERY: Readonly<Record<BillingPeriod, string>> = {
  P1W: 'Every week',
  P1M: 'Every month',
  P6M: 'Every 6 months',
  P1Y: 'Every year',
};

const PERIOD_ADJECTIVE: Readonly<Record<BillingPeriod, string>> = {
  P1W: 'weekly',
  P1M: 'monthly',
  P6M: '6-month',
  P1Y: 'yearly',
};

const PER_PERIOD: Readonly<Record<BillingPeriod, string>> = {
  P1W: 'a week',
  P1M: 'a month',
  P6M: 'for 6 months',
  P1Y: 'a year',
};

export function formatUsd(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

function roundCents(amount: number): number {
  return Math.round(amount * 100) / 100;
}

function annualCost(plan: PricePlan): number {
  return plan.priceUsd * (12 / MONTHS_IN_PERIOD[plan.period]);
}

export function monthlyEquivalent(plan: PricePlan): number {
  return roundCents(plan.priceUsd / MONTHS_IN_PERIOD[plan.period]);
}

export function weeklyEquivalent(plan: PricePlan): number {
  return roundCents(annualCost(plan) / WEEKS_IN_YEAR);
}

export function yearlyCost(plan: PricePlan): number {
  return roundCents(annualCost(plan));
}

export function billedEvery(plan: PricePlan): string {
  return BILLED_EVERY[plan.period];
}

export function trialText(trial: FreeTrial): string {
  switch (trial.kind) {
    case 'days':
      return `${String(trial.days)}-day free trial`;
    case 'none':
      return 'No free trial';
    case 'notListed':
      return 'Not on the App Store listing';
    default: {
      const exhaustive: never = trial;
      throw new Error(`Unhandled trial: ${JSON.stringify(exhaustive)}`);
    }
  }
}

export function firstChargeText(trial: FreeTrial): string {
  switch (trial.kind) {
    case 'days':
      return `After the ${String(trial.days)}-day free trial`;
    case 'none':
      return 'At purchase';
    case 'notListed':
      return 'At purchase, or after any trial the app shows';
    default: {
      const exhaustive: never = trial;
      throw new Error(`Unhandled trial: ${JSON.stringify(exhaustive)}`);
    }
  }
}

export function planSummary(plan: PricePlan): string {
  const trial = plan.trial.kind === 'days' ? ` with a ${trialText(plan.trial).toLowerCase()}` : '';
  return `${pricePerPeriod(plan)}${trial}`;
}

export function periodAdjective(plan: PricePlan): string {
  return PERIOD_ADJECTIVE[plan.period];
}

export function pricePerPeriod(plan: PricePlan): string {
  return `${formatUsd(plan.priceUsd)} ${PER_PERIOD[plan.period]}`;
}

function planWhere(pricing: AppPricing, prefer: (candidate: number, current: number) => boolean): PricePlan {
  const [first, ...rest] = pricing.plans;
  if (first === undefined) throw new Error(`${pricing.appName} has no paid plans`);
  return rest.reduce((kept, plan) => (prefer(monthlyEquivalent(plan), monthlyEquivalent(kept)) ? plan : kept), first);
}

export function cheapestPerMonth(pricing: AppPricing): PricePlan {
  return planWhere(pricing, (candidate, current) => candidate < current);
}

export function priciestPerMonth(pricing: AppPricing): PricePlan {
  return planWhere(pricing, (candidate, current) => candidate > current);
}

export function priceRows(pricing: AppPricing): readonly PriceRow[] {
  const free: PriceRow = {
    plan: 'Free',
    listingName: 'Free download',
    price: formatUsd(0),
    billed: 'Never',
    perWeek: formatUsd(0),
    perMonth: formatUsd(0),
    perYear: formatUsd(0),
    trial: 'Not needed',
    firstCharge: 'Never',
  };
  return [
    free,
    ...pricing.plans.map((plan): PriceRow => ({
      plan: `${pricing.paidTierName} ${plan.label}`,
      listingName: plan.listingName,
      price: formatUsd(plan.priceUsd),
      billed: billedEvery(plan),
      perWeek: formatUsd(weeklyEquivalent(plan)),
      perMonth: formatUsd(monthlyEquivalent(plan)),
      perYear: formatUsd(yearlyCost(plan)),
      trial: trialText(plan.trial),
      firstCharge: firstChargeText(plan.trial),
    })),
  ];
}
