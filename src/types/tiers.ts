export type TierAccess = { kind: 'included' } | { kind: 'limited'; note: string } | { kind: 'notIncluded' };

export interface TierFeature {
  feature: string;
  free: TierAccess;
  paid: TierAccess;
}

export interface TierGroup {
  name: string;
  features: readonly TierFeature[];
}
