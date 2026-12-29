import type { AppKey } from '../types/apps';
import type { PlanColumn } from '../types/feature';
import type { AppPricing } from '../types/pricing';
import type { TierAccess, TierFeature, TierGroup } from '../types/tiers';

const INCLUDED: TierAccess = { kind: 'included' };
const NOT_INCLUDED: TierAccess = { kind: 'notIncluded' };

function includedWith(note: string): TierAccess {
  return { kind: 'includedWith', note };
}

function limited(note: string): TierAccess {
  return { kind: 'limited', note };
}

function inBoth(feature: string): TierFeature {
  return { feature, free: INCLUDED, paid: INCLUDED };
}

function paidOnly(feature: string): TierFeature {
  return { feature, free: NOT_INCLUDED, paid: INCLUDED };
}

export const APP_TIERS: Readonly<Record<AppKey, readonly TierGroup[]>> = {
  tracer: [
    {
      name: 'Tracing',
      features: [
        inBoth('Automatic golf ball tracking: finds the strike and follows the ball'),
        inBoth('Disc golf shot type: tap the disc at release and Tracer follows it'),
        inBoth('Other sport shot type: draw putts and anything else through points'),
        inBoth('Move the start and the landing, or reset the trace'),
        inBoth('Draw by hand when tracking loses the ball'),
        inBoth('Stabilization (Smart, Fast or Off) for handheld clips'),
      ],
    },
    {
      name: 'Line',
      features: [
        inBoth('Floodlit and White looks'),
        paidOnly('Eight more looks: Volt, Gold, Flare, Lime, three blue gradients and Custom with your own two colors'),
        inBoth('Width, Fade and Light (Depth on a Disc golf or Other sport shot)'),
        paidOnly('Tail'),
      ],
    },
    {
      name: 'Effects',
      features: [
        inBoth('Landing effects None and Ping'),
        paidOnly('The other landing effects, such as Impact, Reticle and Scope'),
        paidOnly('Nine motion effects: Wave, Electricity, Sparks, Rings, Twist, Glitch, Vapor Trail, Sparkle and Heat'),
      ],
    },
    {
      name: 'Editing',
      features: [
        paidOnly('Segments: cut the line and make a part see-through, to hide it behind a tree'),
        paidOnly('Distance label: a counter runs up to the number you type'),
      ],
    },
    {
      name: 'Saving',
      features: [
        { feature: 'Saves and shares', free: limited('one a week, starting 7 days after you begin'), paid: includedWith('unlimited') },
        paidOnly('Saves without a watermark or end card'),
        paidOnly('Full-resolution export, up to 4K'),
        inBoth('Frame rate and HDR kept on export (on Android, HDR needs a phone that can save it)'),
      ],
    },
  ],
  golfGps: [
    {
      name: 'On the course',
      features: [
        inBoth('A satellite map of every hole with the yardage from you to the Target and from the Target to the pin'),
        inBoth('A Target you drag anywhere, and dashed arcs around you every 50 yards or meters'),
        inBoth('A pin you can move to where today’s flag is'),
        inBoth('Yards or meters'),
        inBoth('Nearby courses found for you; data for recently played courses stays available offline'),
        inBoth('A weak-GPS warning'),
        inBoth('Tee selection with the course rating and slope'),
      ],
    },
    {
      name: 'Scoring',
      features: [
        inBoth('A scorecard with totals and score against par'),
        inBoth('Every round saved to your history, shareable as an image'),
        inBoth('No ads'),
      ],
    },
    {
      name: 'Pro',
      features: [
        paidOnly('Your estimated handicap and its trend, from your third saved round'),
        paidOnly('Stats and trends across your rounds'),
        paidOnly('Shot tracking: tap Track shot to mark each shot on the map and see how far it went, with your average and longest tracked shot'),
      ],
    },
  ],
};

export function tierAccessText(access: TierAccess): string {
  switch (access.kind) {
    case 'included':
      return 'Included';
    case 'notIncluded':
      return 'Not included';
    case 'includedWith':
    case 'limited':
      return access.note;
    default: {
      const exhaustive: never = access;
      throw new Error(`Unhandled tier access: ${JSON.stringify(exhaustive)}`);
    }
  }
}

export function freeLimit(groups: readonly TierGroup[], feature: string): string {
  const row = groups.flatMap((group) => group.features).find((candidate) => candidate.feature === feature);
  if (row === undefined || row.free.kind !== 'limited') throw new Error(`No free limit for "${feature}"`);
  return row.free.note;
}

function withNote(feature: string, access: TierAccess): string {
  return access.kind === 'limited' || access.kind === 'includedWith' ? `${feature} (${access.note})` : feature;
}

export function planColumns(pricing: AppPricing, groups: readonly TierGroup[]): readonly PlanColumn[] {
  const features: readonly TierFeature[] = groups.flatMap((group) => group.features);
  return [
    { name: 'Free', items: features.filter((row) => row.free.kind !== 'notIncluded').map((row) => withNote(row.feature, row.free)) },
    { name: pricing.paidTierName, items: features.filter((row) => row.free.kind === 'limited' || row.free.kind === 'notIncluded').map((row) => withNote(row.feature, row.paid)) },
  ];
}
