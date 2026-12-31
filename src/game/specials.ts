import { ClassId, normalizeVector, Vec2 } from './rules';

/**
 * Special moves: fighting fills a meter, and a full meter is one big move. Everything
 * here goes through a host, so solo and co-op behave the same.
 */

export const SPECIAL_FULL = 100;
const CHARGE_PER_HIT = 0.8;
const CHARGE_PER_KILL = 2;
/** A press just before the meter fills, or during a dash, still counts. */
export const SPECIAL_BUFFER_SECONDS = 0.18;

export const SPECIAL_DEFS: Record<ClassId, { name: string; desc: string; accent: string }> = {
  knight: {
    name: 'EARTHBREAKER',
    desc: 'Leap up and slam down. Hurls foes back and leaves them slowed.',
    accent: '#f7cf4f',
  },
  rogue: {
    name: 'VANISH',
    desc: 'Disappear from sight. Attack to appear behind a foe with a deadly strike.',
    accent: '#a86be0',
  },
  mage: {
    name: 'RING OF FIRE',
    desc: 'A wall of flame rolls outward and leaves the ground burning around you.',
    accent: '#ff7a2e',
  },
  archer: {
    name: 'BLACK RAIN',
    desc: 'Arrows fall from above on every foe in the room.',
    accent: '#f4eedc',
  },
};

export const LEAP_SECONDS = 0.36;
export const SLAM_RADIUS = 66;
export const VANISH_SECONDS = 1.8;
export const VANISH_SPEED = 1.35;
/** A tap left over from the last attack must not end the vanishing at once. */
const VANISH_MIN_SECONDS = 0.22;
const STRIKE_REACH = 150;
const STRIKE_SPLASH = 30;
export const RING_SECONDS = 0.42;
export const RING_RADIUS = 62;
const RAIN_SECONDS = 1.5;
const RAIN_ARROWS = 22;
export const ARROW_FALL_SECONDS = 0.3;
const ARROW_RADIUS = 15;

/** 'arrow' is one on its way down; the others start or land a move. */
export type SpecialFx = 'ready' | 'leap' | 'slam' | 'vanish' | 'strike' | 'ring' | 'rain' | 'arrow' | 'arrow_hit';

export interface SpecialFxEvent {
  fx: SpecialFx;
  x: number;
  y: number;
  radius?: number;
  /** Where the Rogue came from. */
  from?: Vec2;
}

export interface SpecialState {
  charge: number;
  buffer: number;
  cast: SpecialCast | null;
}

interface SpecialCast extends Vec2 {
  kind: ClassId;
  time: number;
  hit: Set<object>;
  arrowsLeft: number;
  falling: { x: number; y: number; time: number }[];
}

export interface SpecialFoe extends Vec2 {
  radius: number;
  hp: number;
  dyingTimer: number;
  kind: string;
  burnTimer: number;
  burnTickDamage: number;
  slowTimer: number;
  slowFactor: number;
}

export interface SpecialHero extends Vec2 {
  /** What one plain attack does right now, with every upgrade counted. */
  damage: number;
  attackPressed: boolean;
}

export interface SpecialHost<F extends SpecialFoe> {
  foes: readonly F[];
  hit(foe: F, amount: number, kx: number, ky: number, color: string, crit: boolean): void;
  /** Keeps the hero from harm for at least this long. */
  shield(seconds: number): void;
  /** Leaves a shadow that foes chase instead of the heroes. */
  decoy(seconds: number): void;
  clearShots(x: number, y: number, radius: number): void;
  flame(x: number, y: number, seconds: number, damage: number): void;
  moveHero(x: number, y: number, facingAngle: number): void;
  fx(event: SpecialFxEvent): void;
}

export function createSpecialState(charge = 0): SpecialState {
  return { charge: sanitizeCharge(charge), buffer: 0, cast: null };
}

export function sanitizeCharge(raw: unknown): number {
  return typeof raw === 'number' && Number.isFinite(raw) ? Math.max(0, Math.min(SPECIAL_FULL, raw)) : 0;
}

/** Counts a landed attack. Returns true at the moment the meter fills. */
export function chargeSpecial(state: SpecialState, event: { killed: boolean; direct: boolean }): boolean {
  // A move in progress does not pay for the next one
  if (state.cast || state.charge >= SPECIAL_FULL) return false;
  const gain = (event.direct ? CHARGE_PER_HIT : 0) + (event.killed ? CHARGE_PER_KILL : 0);
  state.charge = Math.min(SPECIAL_FULL, state.charge + gain);
  return state.charge >= SPECIAL_FULL;
}

export function isVanished(state: SpecialState): boolean {
  return state.cast?.kind === 'rogue';
}

/** Height above the ground during the Knight's leap. */
export function getLeapHeight(state: SpecialState): number {
  if (state.cast?.kind !== 'knight') return 0;
  return Math.sin(Math.min(1, state.cast.time / LEAP_SECONDS) * Math.PI) * 22;
}

/** The hero is busy: no plain attack while in the air or out of sight. */
export function blocksAttack(state: SpecialState): boolean {
  return state.cast?.kind === 'knight' || state.cast?.kind === 'rogue';
}

const alive = (foe: SpecialFoe) => foe.hp > 0 && foe.dyingTimer <= 0;
const distance = (a: Vec2, b: Vec2) => Math.hypot(a.x - b.x, a.y - b.y);
const isBoss = (foe: SpecialFoe) => foe.kind === 'boss';

export function stepSpecial<F extends SpecialFoe>(
  state: SpecialState,
  classId: ClassId,
  hero: SpecialHero,
  dt: number,
  host: SpecialHost<F>,
  rng: () => number = Math.random
): void {
  state.buffer = Math.max(0, state.buffer - dt);
  if (!state.cast) {
    if (state.buffer <= 0 || state.charge < SPECIAL_FULL) return;
    state.buffer = 0;
    state.charge = 0;
    state.cast = { kind: classId, x: hero.x, y: hero.y, time: 0, hit: new Set(), arrowsLeft: RAIN_ARROWS, falling: [] };
    startCast(classId, hero, host);
    return;
  }
  state.cast.time += dt;
  const done = {
    knight: stepLeap,
    rogue: stepVanish,
    mage: stepRing,
    archer: stepRain,
  }[state.cast.kind](state.cast, hero, dt, host, rng);
  if (done) state.cast = null;
}

function startCast<F extends SpecialFoe>(classId: ClassId, { x, y }: SpecialHero, host: SpecialHost<F>): void {
  if (classId === 'knight') {
    host.shield(LEAP_SECONDS + 0.35);
    host.fx({ fx: 'leap', x, y });
  } else if (classId === 'rogue') {
    host.shield(VANISH_SECONDS + 0.4);
    host.decoy(VANISH_SECONDS);
    host.fx({ fx: 'vanish', x, y });
  } else if (classId === 'mage') {
    host.shield(RING_SECONDS + 0.2);
    host.fx({ fx: 'ring', x, y, radius: RING_RADIUS });
  } else {
    host.shield(0.4);
    host.fx({ fx: 'rain', x, y });
  }
}

type CastStep = <F extends SpecialFoe>(
  cast: SpecialCast,
  hero: SpecialHero,
  dt: number,
  host: SpecialHost<F>,
  rng: () => number
) => boolean;

const scale = (hero: SpecialHero, mult: number) => Math.max(4, Math.round(hero.damage * mult));

const stepLeap: CastStep = (cast, hero, _dt, host) => {
  if (cast.time < LEAP_SECONDS) return false;
  host.fx({ fx: 'slam', x: hero.x, y: hero.y, radius: SLAM_RADIUS });
  host.clearShots(hero.x, hero.y, SLAM_RADIUS);
  for (const foe of [...host.foes]) {
    if (!alive(foe) || distance(foe, hero) > SLAM_RADIUS + foe.radius) continue;
    foe.slowTimer = Math.max(foe.slowTimer, 2);
    foe.slowFactor = Math.min(foe.slowFactor, 0.5);
    const away = normalizeVector(foe.x - hero.x, foe.y - hero.y);
    const push = isBoss(foe) ? 0 : 260;
    host.hit(foe, scale(hero, 4), away.x * push, away.y * push, SPECIAL_DEFS.knight.accent, true);
  }
  return true;
};

const stepVanish: CastStep = (cast, hero, _dt, host) => {
  const strikes = hero.attackPressed && cast.time >= VANISH_MIN_SECONDS;
  if (!strikes && cast.time < VANISH_SECONDS) return false;

  let target: (typeof host.foes)[number] | null = null;
  for (const foe of host.foes) {
    if (!alive(foe) || distance(foe, hero) > STRIKE_REACH) continue;
    if (!target || distance(foe, hero) < distance(target, hero)) target = foe;
  }
  host.shield(0.6);
  // Nobody near: step back into the light without a strike
  if (!target) return true;

  const from = { x: hero.x, y: hero.y };
  const toward = normalizeVector(target.x - from.x, target.y - from.y);
  const through = toward.x === 0 && toward.y === 0 ? { x: 1, y: 0 } : toward;
  const gap = target.radius + 9;
  host.moveHero(
    target.x + through.x * gap,
    target.y + through.y * gap,
    Math.atan2(-through.y, -through.x)
  );
  host.fx({ fx: 'strike', x: target.x, y: target.y, from, radius: STRIKE_SPLASH });
  const at = { x: target.x, y: target.y };
  for (const foe of [...host.foes]) {
    if (!alive(foe) || (foe !== target && distance(foe, at) > STRIKE_SPLASH + foe.radius)) continue;
    const push = isBoss(foe) ? 0 : 120;
    host.hit(foe, scale(hero, foe === target ? 7 : 2.5), -through.x * push, -through.y * push, SPECIAL_DEFS.rogue.accent, true);
  }
  return true;
};

/** The fire reaches foes as it rolls outward, not all at once. */
export function getRingRadius(time: number): number {
  const p = Math.min(1, time / RING_SECONDS);
  return RING_RADIUS * (1 - (1 - p) * (1 - p));
}

const stepRing: CastStep = (cast, hero, _dt, host) => {
  const reach = getRingRadius(cast.time);
  host.clearShots(cast.x, cast.y, reach);
  for (const foe of [...host.foes]) {
    if (!alive(foe) || cast.hit.has(foe) || distance(foe, cast) > reach + foe.radius) continue;
    cast.hit.add(foe);
    foe.burnTimer = Math.max(foe.burnTimer, 3);
    foe.burnTickDamage = Math.max(foe.burnTickDamage, scale(hero, 0.25));
    const away = normalizeVector(foe.x - cast.x, foe.y - cast.y);
    const push = isBoss(foe) ? 0 : 130;
    host.hit(foe, scale(hero, 2.6), away.x * push, away.y * push, SPECIAL_DEFS.mage.accent, true);
  }
  if (cast.time < RING_SECONDS) return false;
  const patches = 16;
  for (let i = 0; i < patches; i++) {
    const a = (i / patches) * Math.PI * 2;
    host.flame(
      cast.x + Math.cos(a) * (RING_RADIUS - 16),
      cast.y + Math.sin(a) * (RING_RADIUS - 16),
      3,
      scale(hero, 0.3)
    );
  }
  return true;
};

const stepRain: CastStep = (cast, hero, dt, host, rng) => {
  const due = RAIN_ARROWS - Math.floor(Math.min(1, cast.time / RAIN_SECONDS) * RAIN_ARROWS);
  while (cast.arrowsLeft > due) {
    cast.arrowsLeft -= 1;
    const living = host.foes.filter(alive);
    const foe = living[Math.floor(rng() * living.length)];
    const spread = foe ? 8 : 70;
    const x = (foe ?? hero).x + (rng() * 2 - 1) * spread;
    const y = (foe ?? hero).y + (rng() * 2 - 1) * spread;
    cast.falling.push({ x, y, time: ARROW_FALL_SECONDS });
    host.fx({ fx: 'arrow', x, y });
  }
  for (const arrow of cast.falling) {
    arrow.time -= dt;
    if (arrow.time > 0) continue;
    host.fx({ fx: 'arrow_hit', x: arrow.x, y: arrow.y });
    for (const foe of [...host.foes]) {
      if (!alive(foe) || distance(foe, arrow) > ARROW_RADIUS + foe.radius) continue;
      host.hit(foe, scale(hero, 0.45), 0, 0, SPECIAL_DEFS.archer.accent, false);
    }
  }
  cast.falling = cast.falling.filter((arrow) => arrow.time > 0);
  return cast.arrowsLeft <= 0 && cast.falling.length === 0;
};
