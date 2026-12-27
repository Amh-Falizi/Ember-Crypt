import type { BiomeFoeState, EnemyKind, Rect, Vec2 } from './rules';
import { normalizeVector, restFoe, ROOM_BOTTOM, ROOM_LEFT, ROOM_RIGHT, ROOM_TOP } from './rules';

/**
 * Deep foes: the late-game enemies that turn up in every area from wave 10.
 * Solo and co-op both step them here and carry out the action that comes back.
 *
 * - Gravebinder keeps its distance and raises the dead, who fall when it does.
 * - Crypt Colossus is armoured until it has slammed the ground.
 * - Lantern Wisp marks a line across the room, then burns everything on it.
 */

export type DeepAction =
  | { type: 'raise'; spots: Vec2[] }
  | { type: 'stomp'; radius: number }
  | { type: 'beam'; to: Vec2 };

export interface DeepStep {
  moveX: number;
  moveY: number;
  startedAttack: boolean;
  action?: DeepAction;
}

const STILL: DeepStep = { moveX: 0, moveY: 0, startedAttack: false };

export const BINDER_WINDUP_SECONDS = 1.3;
/** It raises nobody while the room is this full. */
export const BINDER_CROWD_LIMIT = 8;
export const COLOSSUS_WINDUP_SECONDS = 1.05;
export const COLOSSUS_REST_SECONDS = 1.7;
export const COLOSSUS_STOMP_RADIUS = 46;
export const COLOSSUS_ARMOUR = 0.5;
export const WISP_WINDUP_SECONDS = 1.15;
export const WISP_LOCK_SECONDS = 0.5;
export const WISP_BEAM_HALF_WIDTH = 5;

export function stompRadius(isElite?: boolean): number {
  return isElite ? COLOSSUS_STOMP_RADIUS + 12 : COLOSSUS_STOMP_RADIUS;
}

/** Where a Gravebinder's dead will rise. */
export function graveSpots(binder: { x: number; y: number; isElite?: boolean }): Vec2[] {
  const spots = [
    { x: binder.x - 22, y: binder.y + 6 },
    { x: binder.x + 22, y: binder.y + 6 },
  ];
  if (binder.isElite) spots.push({ x: binder.x, y: binder.y + 24 });
  return spots.map((s) => ({
    x: Math.max(ROOM_LEFT + 10, Math.min(ROOM_RIGHT - 10, s.x)),
    y: Math.max(ROOM_TOP + 10, Math.min(ROOM_BOTTOM - 10, s.y)),
  }));
}

/** Follows a line from `from` until a wall, pillar or crate stops it. */
export function castBeam(from: Vec2, dir: Vec2, walls: readonly Rect[]): Vec2 {
  let end = { x: from.x, y: from.y };
  for (let d = 4; d < 400; d += 3) {
    const x = from.x + dir.x * d;
    const y = from.y + dir.y * d;
    if (x < ROOM_LEFT || x > ROOM_RIGHT || y < ROOM_TOP || y > ROOM_BOTTOM) break;
    if (walls.some((r) => x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h)) break;
    end = { x, y };
  }
  return end;
}

export function isOnBeam(p: Vec2, from: Vec2, to: Vec2, reach: number): boolean {
  const lx = to.x - from.x;
  const ly = to.y - from.y;
  const len2 = lx * lx + ly * ly;
  const t = len2 > 0 ? Math.max(0, Math.min(1, ((p.x - from.x) * lx + (p.y - from.y) * ly) / len2)) : 0;
  return Math.hypot(p.x - (from.x + lx * t), p.y - (from.y + ly * t)) <= reach;
}

/** A Colossus shrugs off half of every hit unless it is resting after a slam. */
export function armouredDamage(foe: { kind: EnemyKind; state: string }, amount: number): number {
  if (foe.kind !== 'cryptColossus' || foe.state === 'recover') return amount;
  return Math.max(1, Math.round(amount * COLOSSUS_ARMOUR));
}

function keepAway(foe: BiomeFoeState, dir: Vec2, dist: number, near: number, far: number): DeepStep {
  const drift = dist < near ? -1 : dist > far ? 1 : 0;
  return {
    ...STILL,
    moveX: (dir.x * drift - dir.y * 0.5) * foe.speed,
    moveY: (dir.y * drift + dir.x * 0.5) * foe.speed,
  };
}

export function stepDeepFoe(
  foe: BiomeFoeState & { kind: EnemyKind },
  target: Vec2,
  walls: readonly Rect[],
  crowd: number,
  dt: number,
  canAttack: boolean
): DeepStep {
  if (restFoe(foe, dt)) return STILL;
  const dir = normalizeVector(target.x - foe.x, target.y - foe.y);
  const dist = Math.hypot(target.x - foe.x, target.y - foe.y);
  const windUp = (seconds: number): DeepStep => {
    foe.state = 'telegraph';
    foe.stateTimer = seconds;
    foe.flashTimer = 0.14;
    return { ...STILL, startedAttack: true };
  };
  const finish = (rest: number, cooldown: number, action: DeepAction): DeepStep => {
    foe.state = 'recover';
    foe.stateTimer = rest;
    foe.cooldown = rest + cooldown;
    return { ...STILL, action };
  };
  foe.hopPhase += dt * 5;

  if (foe.kind === 'gravebinder') {
    if (foe.state === 'telegraph') {
      foe.stateTimer -= dt;
      if (foe.stateTimer > 0) return STILL;
      return finish(0.7, 5, { type: 'raise', spots: graveSpots(foe) });
    }
    if (canAttack && foe.cooldown <= 0 && crowd < BINDER_CROWD_LIMIT) {
      return windUp(BINDER_WINDUP_SECONDS);
    }
    return keepAway(foe, dir, dist, 84, 130);
  }

  if (foe.kind === 'cryptColossus') {
    const radius = stompRadius(foe.isElite);
    if (foe.state === 'telegraph') {
      foe.stateTimer -= dt;
      if (foe.stateTimer > 0) return STILL;
      return finish(COLOSSUS_REST_SECONDS, 0.6, { type: 'stomp', radius });
    }
    if (canAttack && foe.cooldown <= 0 && dist < radius - 8) return windUp(COLOSSUS_WINDUP_SECONDS);
    return { ...STILL, moveX: dir.x * foe.speed, moveY: dir.y * foe.speed };
  }

  // Lantern Wisp
  const aimBeam = () => {
    const end = castBeam(foe, dir, walls);
    foe.aimX = end.x;
    foe.aimY = end.y;
  };
  if (foe.state === 'telegraph') {
    foe.stateTimer -= dt;
    if (foe.stateTimer > WISP_LOCK_SECONDS) aimBeam();
    if (foe.stateTimer > 0) return STILL;
    const action: DeepAction = { type: 'beam', to: { x: foe.aimX, y: foe.aimY } };
    if ((foe.chain ?? 0) > 0) {
      foe.chain = 0;
      foe.stateTimer = 0.8;
      aimBeam();
      return { ...STILL, action };
    }
    return finish(1, 1.6, action);
  }
  if (canAttack && foe.cooldown <= 0 && dist < 190) {
    foe.chain = foe.isElite ? 1 : 0;
    aimBeam();
    return windUp(WISP_WINDUP_SECONDS);
  }
  return keepAway(foe, dir, dist, 72, 120);
}
