import type { WeaponId } from './weapons';
import type {
  ClassId,
  EnemyKind,
  MerchantPedestal,
  Rect,
  RoomShapeId,
  RunModifierId,
  Vec2,
} from './rules';
import { getLavaEnemyBurnDamage, isPointOnFloor } from './rules';

/**
 * Relics: rare finds that change how you play. Beating a boss offers a choice of
 * two, and a run can carry three. In co-op the whole team shares them.
 */

export type RelicId =
  | 'toad_gullet'
  | 'shade_cloak'
  | 'cracked_hourglass'
  | 'spent_hourglass'
  | 'bomb_heart'
  | 'winter_crown'
  | 'iron_soles'
  | 'misers_tooth'
  | 'dying_coal'
  | 'martyrs_bell'
  | 'undying_wick';

export interface RelicDef {
  id: RelicId;
  name: string;
  shortLabel: string;
  desc: string;
  accent: string;
}

export const RELIC_DEFS: Record<RelicId, RelicDef> = {
  toad_gullet: {
    id: 'toad_gullet',
    name: "TOAD'S GULLET",
    shortLabel: 'GULLET',
    desc: 'Lava cannot hurt you. In a fight, stepping in it eats it and heals.',
    accent: '#ff9a3d',
  },
  shade_cloak: {
    id: 'shade_cloak',
    name: 'SHADE CLOAK',
    shortLabel: 'CLOAK',
    desc: 'Dashing leaves a decoy that enemies chase instead of you.',
    accent: '#a685ff',
  },
  cracked_hourglass: {
    id: 'cracked_hourglass',
    name: 'CRACKED HOURGLASS',
    shortLabel: 'HOURGLASS',
    desc: 'Once per run, survive a killing blow with one heart.',
    accent: '#f7cf4f',
  },
  spent_hourglass: {
    id: 'spent_hourglass',
    name: 'SPENT HOURGLASS',
    shortLabel: 'SPENT',
    desc: 'It already saved you once. The sand is gone.',
    accent: '#8d86a3',
  },
  bomb_heart: {
    id: 'bomb_heart',
    name: "BOMBER'S HEART",
    shortLabel: 'BOMBER',
    desc: 'Slain enemies explode and hurt the ones around them.',
    accent: '#ff5a5a',
  },
  winter_crown: {
    id: 'winter_crown',
    name: 'WINTER CROWN',
    shortLabel: 'CROWN',
    desc: 'Enemies close to you move much slower.',
    accent: '#7fdcff',
  },
  iron_soles: {
    id: 'iron_soles',
    name: 'IRON SOLES',
    shortLabel: 'SOLES',
    desc: 'Spikes cannot hurt you, and now they stab enemies.',
    accent: '#c3cbdc',
  },
  misers_tooth: {
    id: 'misers_tooth',
    name: "MISER'S TOOTH",
    shortLabel: 'MISER',
    desc: '+1% damage for every 5 gold you hold, up to +30%.',
    accent: '#ffd76b',
  },
  dying_coal: {
    id: 'dying_coal',
    name: 'DYING COAL',
    shortLabel: 'COAL',
    desc: '+40% damage while at half health or less.',
    accent: '#ff7b3b',
  },
  martyrs_bell: {
    id: 'martyrs_bell',
    name: "MARTYR'S BELL",
    shortLabel: 'BELL',
    desc: 'Every time you are hurt, a fifth of your special move fills.',
    accent: '#e0668c',
  },
  undying_wick: {
    id: 'undying_wick',
    name: 'UNDYING WICK',
    shortLabel: 'WICK',
    desc: 'Your special move leaves a third of its meter behind for the next.',
    accent: '#8fd3e8',
  },
};

export const MAX_RELICS = 3;
export const DECOY_SECONDS = 1.6;
export const DECOY_COOLDOWN_SECONDS = 4.5;
export const BOMB_HEART_RADIUS = 34;
export const WINTER_CROWN_RADIUS = 54;
export const HOURGLASS_HP = 2;
export const HOURGLASS_INVULN_SECONDS = 2;
export const SPIKE_STAB_SECONDS = 0.6;

/** What a boss can drop. The spent hourglass is only ever a used-up one. */
export const RELIC_POOL: readonly RelicId[] = (Object.keys(RELIC_DEFS) as RelicId[]).filter(
  (id) => id !== 'spent_hourglass'
);

export interface Decoy {
  x: number;
  y: number;
  life: number;
  facing: 'down' | 'up' | 'left' | 'right';
  /** Whose shadow it is, in co-op. */
  hero?: { classId: ClassId; slot: number; weapon: WeaponId };
}

export function rollRelicOffer(owned: readonly RelicId[], rng: () => number = Math.random): RelicId[] {
  if (owned.length >= MAX_RELICS) return [];
  const pool = RELIC_POOL.filter(
    (id) =>
      !owned.includes(id) && !(id === 'cracked_hourglass' && owned.includes('spent_hourglass'))
  );
  const picks: RelicId[] = [];
  while (picks.length < 2 && pool.length > 0) {
    const i = Math.floor(Math.min(0.999999, Math.max(0, rng())) * pool.length);
    picks.push(...pool.splice(i, 1));
  }
  return picks;
}

const RELIC_SPOTS = [
  { x: 134, y: 126 },
  { x: 186, y: 126 },
  { x: 134, y: 58 },
  { x: 186, y: 58 },
  { x: 160, y: 126 },
  { x: 160, y: 58 },
  { x: 108, y: 126 },
  { x: 212, y: 126 },
];

/** Two relics to choose between, on clear floor away from the usual boss rewards. */
export function rollRelicPedestals(
  owned: readonly RelicId[],
  shape: RoomShapeId,
  blocked: readonly (Vec2 & Partial<Rect>)[],
  rng: () => number,
  allocId: () => number
): MerchantPedestal[] {
  // Spikes and lava have no size of their own: each fills one tile
  const rects = blocked.map((b) => ({ x: b.x, y: b.y, w: b.w ?? 16, h: b.h ?? 16 }));
  const clear = RELIC_SPOTS.filter(
    (s) =>
      isPointOnFloor(shape, s.x, s.y) &&
      !rects.some(
        (r) => s.x > r.x - 9 && s.x < r.x + r.w + 9 && s.y > r.y - 9 && s.y < r.y + r.h + 9
      )
  );
  const spots = [...clear];
  for (const s of RELIC_SPOTS) if (!spots.includes(s)) spots.push(s);
  const first = spots[0];
  const second = spots.find((s) => Math.hypot(s.x - first.x, s.y - first.y) > 40)!;
  return rollRelicOffer(owned, rng).map((id, i) => ({
    id: allocId(),
    kind: 'relic',
    ...(i === 0 ? first : second),
    cost: 0,
    purchased: false,
    // Starts below zero so nobody takes one just by standing there when it appears
    progress: -2,
    relicId: id,
    label: RELIC_DEFS[id].name,
    subLabel: RELIC_DEFS[id].desc,
    accent: RELIC_DEFS[id].accent,
  }));
}

export function relicDamageMult(
  relics: readonly RelicId[],
  hero: { hp: number; maxHp: number },
  coins: number
): number {
  let mult = 1;
  if (relics.includes('misers_tooth')) mult += Math.min(0.3, Math.floor(coins / 5) * 0.01);
  if (relics.includes('dying_coal') && hero.hp <= hero.maxHp / 2) mult += 0.4;
  return mult;
}

export function bombHeartDamage(slashDamage: number): number {
  return Math.max(6, Math.round(slashDamage * 0.6));
}

/** How fast an enemy this far from the nearest hero may move. */
export function winterCrownFactor(
  relics: readonly RelicId[],
  distance: number,
  kind: EnemyKind
): number {
  if (!relics.includes('winter_crown') || distance > WINTER_CROWN_RADIUS) return 1;
  return kind === 'boss' ? 0.8 : 0.55;
}

/** Whether spikes that are up should stab this enemy now. Fliers pass over them. */
export function isStabbed(
  e: Vec2 & { kind: EnemyKind; dyingTimer: number; spikeTimer?: number },
  spike: Vec2
): boolean {
  if (e.kind === 'bat' || e.kind === 'lanternWisp' || e.dyingTimer > 0 || (e.spikeTimer ?? 0) > 0) return false;
  return e.x > spike.x - 1 && e.x < spike.x + 17 && e.y > spike.y - 1 && e.y < spike.y + 17;
}

export function spikeStabDamage(wave: number): number {
  return getLavaEnemyBurnDamage(wave) * 2;
}

/** Whether healing would do anything: there is a wound, and the run allows it. */
export function canHeal(hero: { hp: number; maxHp: number }, modifier: RunModifierId): boolean {
  return hero.hp < hero.maxHp && modifier !== 'no_hearts';
}

/** Turns the hourglass into a spent one. False if there is none left to use. */
export function spendHourglass(relics: RelicId[]): boolean {
  const i = relics.indexOf('cracked_hourglass');
  if (i < 0) return false;
  relics[i] = 'spent_hourglass';
  return true;
}
