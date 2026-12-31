import type { BiomeFoeState, ClassId, ProjectileStyle, Vec2 } from './rules';
import { normalizeVector, restFoe } from './rules';

/**
 * The hero's own shadow, met in the Dark Mirror room. It fights with the hero's weapon:
 * the Knight and the Rogue close in, the Mage and the Archer keep away and shoot. Every
 * third attack is a quake that has to be outrun, after which it stands open for a moment.
 */

export interface MirrorFoeState extends BiomeFoeState {
  heroClass?: ClassId;
  /** Winding up the quake instead of a plain attack. */
  quaking?: boolean;
}

export type MirrorAction =
  | { type: 'cut'; to: Vec2; radius: number }
  | { type: 'shots'; style: ProjectileStyle; angles: number[]; speed: number }
  | { type: 'quake'; radius: number };

export interface MirrorStep {
  moveX: number;
  moveY: number;
  startedAttack: boolean;
  action?: MirrorAction;
}

export const MIRROR_WINDUP_SECONDS = 0.46;
export const MIRROR_QUAKE_WINDUP_SECONDS = 0.95;
export const MIRROR_STRIKE_SECONDS = 0.22;
const MIRROR_QUAKE_REST_SECONDS = 1.1;
export const MIRROR_QUAKE_RADIUS = 46;
export const MIRROR_CUT_RADIUS = 30;
/** The aim stops following the hero this long before the attack. */
const MIRROR_LOCK_SECONDS = 0.2;

export const isMelee = (classId: ClassId | undefined) => classId !== 'mage' && classId !== 'archer';

export function isInMirrorCut(foe: Vec2, action: { to: Vec2; radius: number }, hero: Vec2): boolean {
  const dist = Math.hypot(hero.x - foe.x, hero.y - foe.y);
  if (dist > action.radius) return false;
  if (dist < 10) return true;
  const aim = normalizeVector(action.to.x - foe.x, action.to.y - foe.y);
  return ((hero.x - foe.x) * aim.x + (hero.y - foe.y) * aim.y) / dist > 0.3;
}

export function stepMirror(foe: MirrorFoeState, target: Vec2, dt: number, canAttack: boolean): MirrorStep {
  const still: MirrorStep = { moveX: 0, moveY: 0, startedAttack: false };
  if (restFoe(foe, dt)) return still;
  const dir = normalizeVector(target.x - foe.x, target.y - foe.y);
  const dist = Math.hypot(target.x - foe.x, target.y - foe.y);
  const melee = isMelee(foe.heroClass);
  const aim = () => {
    foe.aimX = target.x;
    foe.aimY = target.y;
  };

  if (foe.state === 'telegraph') {
    foe.stateTimer -= dt;
    if (foe.stateTimer > MIRROR_LOCK_SECONDS) aim();
    if (foe.stateTimer > 0) return still;
    foe.state = 'attack';
    foe.stateTimer = MIRROR_STRIKE_SECONDS;
    foe.chain = (foe.chain ?? 0) + 1;
    if (foe.quaking) return { ...still, action: { type: 'quake', radius: MIRROR_QUAKE_RADIUS } };
    if (melee) {
      return { ...still, action: { type: 'cut', to: { x: foe.aimX, y: foe.aimY }, radius: MIRROR_CUT_RADIUS } };
    }
    const at = Math.atan2(foe.aimY - foe.y, foe.aimX - foe.x);
    return {
      ...still,
      action:
        foe.heroClass === 'mage'
          ? { type: 'shots', style: 'soul', angles: [at - 0.3, at, at + 0.3], speed: 96 }
          : { type: 'shots', style: 'arrow', angles: [at - 0.09, at + 0.09], speed: 150 },
    };
  }

  if (foe.state === 'attack') {
    foe.stateTimer -= dt;
    if (foe.stateTimer <= 0) {
      foe.state = 'recover';
      foe.stateTimer = foe.quaking ? MIRROR_QUAKE_REST_SECONDS : 0.3;
      foe.cooldown = foe.stateTimer + (foe.heroClass === 'rogue' ? 0.45 : 0.75);
      foe.quaking = false;
    }
    return still;
  }

  aim();
  const quakeNext = (foe.chain ?? 0) % 3 === 2;
  if (canAttack && foe.cooldown <= 0 && dist < (quakeNext ? MIRROR_QUAKE_RADIUS + 14 : melee ? 28 : 170)) {
    foe.state = 'telegraph';
    foe.quaking = quakeNext;
    foe.stateTimer = quakeNext ? MIRROR_QUAKE_WINDUP_SECONDS : MIRROR_WINDUP_SECONDS;
    foe.flashTimer = 0.12;
    return { ...still, startedAttack: true };
  }

  foe.hopPhase += dt * 2;
  const want = melee || (quakeNext && foe.cooldown <= 0) ? 22 : 92;
  const push = dist > want + 8 ? 1 : dist < want - 10 ? -0.8 : 0;
  // It circles like a player would, and changes direction now and then
  const side = Math.sin(foe.hopPhase) > 0 ? 0.55 : -0.55;
  const rush = melee && dist > 54 && foe.cooldown <= 0 ? 1.7 : 1;
  return {
    moveX: (dir.x * push - dir.y * side) * foe.speed * rush,
    moveY: (dir.y * push + dir.x * side) * foe.speed * rush,
    startedAttack: false,
  };
}
