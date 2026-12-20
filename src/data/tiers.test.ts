import { describe, expect, it } from 'vitest';
import { APP_TIERS, planColumns, tierAccessText } from './tiers';
import { APP_PRICING } from './pricing';
import type { TierGroup } from '../types/tiers';

const GROUPS: readonly TierGroup[] = [
  {
    name: 'Saving',
    features: [
      { feature: 'Saves', free: { kind: 'limited', note: 'one a week' }, paid: { kind: 'includedWith', note: 'unlimited' } },
      { feature: 'Export up to 4K', free: { kind: 'notIncluded' }, paid: { kind: 'included' } },
      { feature: 'HDR kept', free: { kind: 'included' }, paid: { kind: 'included' } },
    ],
  },
];

describe('planColumns', () => {
  const [free, paid] = planColumns(APP_PRICING.tracer, GROUPS);

  it('names the free column Free and the paid column after the paid tier', () => {
    expect(free?.name).toBe('Free');
    expect(paid?.name).toBe('Premium');
  });

  it('puts a limited free feature in both columns, each with its own note', () => {
    expect(free?.items).toContain('Saves (one a week)');
    expect(paid?.items).toContain('Saves (unlimited)');
  });

  it('lists a feature the free tier lacks only in the paid column', () => {
    expect(free?.items).not.toContain('Export up to 4K');
    expect(paid?.items).toContain('Export up to 4K');
  });

  it('lists a feature both tiers include only in the free column', () => {
    expect(free?.items).toContain('HDR kept');
    expect(paid?.items).not.toContain('HDR kept');
  });
});

describe('APP_TIERS', () => {
  it('says what each cell means in words', () => {
    expect(tierAccessText({ kind: 'included' })).toBe('Included');
    expect(tierAccessText({ kind: 'notIncluded' })).toBe('Not included');
    expect(tierAccessText({ kind: 'limited', note: 'one a week' })).toBe('one a week');
    expect(tierAccessText({ kind: 'includedWith', note: 'unlimited' })).toBe('unlimited');
  });

  it('never lists a feature twice in one app', () => {
    for (const groups of Object.values(APP_TIERS)) {
      const features = groups.flatMap((group) => group.features.map((row) => row.feature));
      expect(new Set(features).size).toBe(features.length);
    }
  });

  it('never gives the free tier something the paid tier lacks', () => {
    for (const groups of Object.values(APP_TIERS)) {
      for (const row of groups.flatMap((group) => group.features)) {
        if (row.free.kind !== 'notIncluded') expect(row.paid.kind).not.toBe('notIncluded');
      }
    }
  });
});
