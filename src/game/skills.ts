import type { computeDerivedCombat, CurseId, UpgradeId, Vec2 } from './rules';

/**
 * The newer upgrades (Ember Ward, Thornmail, Patient Blade, Executioner, Battle
 * Mend, Falling Embers) as plain functions, so solo and co-op behave the same.
 */

type Upgrades = Partial<Record<UpgradeId, number>>;
type Derived = ReturnType<typeof computeDerivedCombat>;

/** 'thorns' and 'heavy' ring the hero, 'fall' lands on a foe, 'block' is a shot eaten by the ward. */
export type SkillFx = 'thorns' | 'heavy' | 'fall' | 'mend' | 'block';

export const WARD_ORBIT_RADIUS = 25;
export const WARD_ORB_RADIUS = 6;
export const WARD_HIT_SECONDS = 0.5;
export const THORNS_RADIUS = 42;
export const HEAVY_REST_SECONDS = 1.1;
export const FALL_RADIUS = 20;

export function getSkills(upgrades: Upgrades, curses: readonly CurseId[] = []) {
  const lv = (id: UpgradeId) => upgrades[id] ?? 0;
  const burns = lv('searing_brand') > 0 || lv('flame_trail') > 0 || curses.includes('ember_tithe');
  const chills = lv('frostbite') > 0 || lv('frost_nova') > 0;
  const heavy = lv('patient_blade');
  const thorns = lv('thornmail');
  const fall = lv('falling_embers');
  return {
    wardOrbs: lv('ember_ward'),
    /** Burning Ward */
    wardIgnites: lv('ember_ward') > 0 && burns,
    thornsMult: thorns > 0 ? 0.6 + thorns * 0.6 : 0,
    /** Frozen Briar */
    thornsChill: thorns > 0 && chills,
    heavyMult: heavy > 0 ? 1.4 + heavy * 0.4 : 1,
    executeMult: 1 + lv('executioner') * 0.4,
    /** Headsman raises the bar for a finishing blow */
    executeBelow: heavy > 0 ? 0.5 : 0.3,
    fallSeconds: fall > 0 ? 4.6 - fall * 0.8 : 0,
    fallMult: 0.8 + fall * 0.2,
  };
}

/** Where the ward's embers are around a hero at a moment. */
export function getWardOrbs(hero: Vec2, count: number, elapsed: number): Vec2[] {
  return Array.from({ length: count }, (_, i) => {
    const a = elapsed * 3.4 + (i / count) * Math.PI * 2;
    return {
      x: hero.x + Math.cos(a) * WARD_ORBIT_RADIUS,
      y: hero.y + Math.sin(a) * WARD_ORBIT_RADIUS,
    };
  });
}

export function skillDamage(derived: Derived, mult: number): number {
  return Math.max(3, Math.round(derived.slashDamage * mult));
}

/** The next attack after a rest: harder, wider and it pierces. */
export function chargeAttack(derived: Derived, mult: number): Derived {
  return {
    ...derived,
    slashDamage: Math.round(derived.slashDamage * mult),
    slashRadius: derived.slashRadius + 8,
    knockback: derived.knockback * 1.5,
    projectilePierce: derived.projectilePierce + 1,
  };
}

export function applyExecute(
  amount: number,
  foe: { hp: number; maxHp: number },
  upgrades: Upgrades
): number {
  if (!upgrades.executioner) return amount;
  const { executeMult, executeBelow } = getSkills(upgrades);
  return foe.hp <= foe.maxHp * executeBelow ? Math.round(amount * executeMult) : amount;
}
