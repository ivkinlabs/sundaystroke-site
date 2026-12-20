export type BillingPeriod = 'P1W' | 'P1M' | 'P6M' | 'P1Y';

export type FreeTrial = { kind: 'days'; days: number } | { kind: 'none' } | { kind: 'notListed' };

export interface PricePlan {
  listingName: string;
  label: string;
  period: BillingPeriod;
  priceUsd: number;
  trial: FreeTrial;
}

export interface PriceRow {
  plan: string;
  listingName: string;
  price: string;
  billed: string;
  perWeek: string;
  perMonth: string;
  perYear: string;
  trial: string;
  firstCharge: string;
}

export interface AppPricing {
  appName: string;
  paidTierName: string;
  plans: readonly PricePlan[];
}
