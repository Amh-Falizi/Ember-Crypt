import {
  BiomeFoeState,
  blockedAxes,
  EnemyKind,
  FoeFx,
  normalizeVector,
  Vec2,
} from './rules';

/**
 * The Ember Tyrant: the final boss. Solo and co-op both drive it through
 * stepEmberTyrant and then carry out the actions it returns.
 *
 * Phase 1 is sword and flame. Phase 2 borrows each area's trick. In phase 3 the
 * room goes dark and everything comes faster.
 */

export type TyrantMove = 'slam' | 'volley' | 'ring' | 'charge' | 'blink' | 'spore' | 'erupt';

export interface TyrantState extends Omit<BiomeFoeState, 'cooldown'> {
  hp: number;
  maxHp: number;
  cooldown: number;
  bossAction?: TyrantMove | 'summon';
  tyrantPhase?: number;
}

export type TyrantAction =
  | { type: 'slam'; maxRadius: number }
  | { type: 'shots'; angles: number[]; speed: number }
  | { type: 'lava' }
  | { type: 'hit'; fx: FoeFx; x: number; y: number; radius: number; damage: number }
  | { type: 'fx'; fx: FoeFx }
  | { type: 'summon'; kinds: EnemyKind[] };

export interface TyrantStep {
  moveX: number;
  moveY: number;
  actions: TyrantAction[];
}

export const TYRANT_WINDUP: Record<TyrantMove, number> = {
  slam: 0.8,
  volley: 0.6,
  ring: 0.8,
  charge: 0.8,
  blink: 0.95,
  spore: 1.1,
  erupt: 0.7,
};
export const TYRANT_LOCK_SECONDS = 0.45;
export const TYRANT_BLINK_RADIUS = 20;
export const TYRANT_SPORE_RADIUS = 58;
export const TYRANT_CHARGE_SPEED = 165;
export const TYRANT_CHARGE_SECONDS = 1.3;
export const TYRANT_LANE_LENGTH = 200;
export const TYRANT_RING_SHOTS = 12;
const TYRANT_PHASE_BREAK_SECONDS = 1.5;
const NEAR_RANGE = 74;

const PHASE_MOVES: readonly (readonly TyrantMove[])[] = [
  ['slam', 'volley', 'charge', 'ring'],
  ['erupt', 'charge', 'spore', 'blink', 'volley'],
  ['blink', 'charge', 'ring', 'erupt', 'slam'],
];

const PHASE_GUARDS: readonly (readonly EnemyKind[])[] = [
  [],
  ['cinderToad', 'tombShade'],
  ['rimeRam', 'sporecap'],
];

export function getTyrantPhase(hp: number, maxHp: number): 1 | 2 | 3 {
  if (hp > maxHp * 0.66) return 1;
  return hp > maxHp * 0.33 ? 2 : 3;
}

function spread(center: number, count: number, gap: number): number[] {
  return Array.from({ length: count }, (_, i) => center + (i - (count - 1) / 2) * gap);
}

export function stepEmberTyrant(
  boss: TyrantState,
  target: Vec2,
  dt: number,
  rng: () => number = Math.random
): TyrantStep {
  const still: TyrantStep = { moveX: 0, moveY: 0, actions: [] };
  const phase = getTyrantPhase(boss.hp, boss.maxHp);
  const haste = phase === 3 ? 0.8 : 1;
  const rest = (seconds: number, actions: TyrantAction[]): TyrantStep => {
    boss.state = 'recover';
    boss.stateTimer = seconds;
    boss.cooldown = seconds + (phase === 1 ? 1.1 : phase === 2 ? 0.85 : 0.6);
    return { ...still, actions };
  };

  // Crossing into a new phase drops whatever it was doing and calls in guards
  if (phase > (boss.tyrantPhase ?? 1)) {
    boss.tyrantPhase = phase;
    boss.chargeFrom = undefined;
    return rest(TYRANT_PHASE_BREAK_SECONDS, [
      { type: 'fx', fx: 'phase' },
      { type: 'summon', kinds: [...PHASE_GUARDS[phase - 1]] },
    ]);
  }

  const dir = normalizeVector(target.x - boss.x, target.y - boss.y);
  const dist = Math.hypot(target.x - boss.x, target.y - boss.y);

  if (boss.state === 'recover') {
    boss.stateTimer -= dt;
    if (boss.stateTimer <= 0) boss.state = 'idle';
    return still;
  }

  if (boss.state === 'attack') {
    boss.stateTimer -= dt;
    const actions: TyrantAction[] = [];
    const hit = blockedAxes(boss, TYRANT_CHARGE_SPEED);
    if (hit.x || hit.y) {
      if ((boss.chain ?? 0) <= 0) return rest(1.2, [{ type: 'fx', fx: 'crash' }]);
      boss.chain = (boss.chain ?? 0) - 1;
      if (hit.x) boss.aimX = -boss.aimX;
      if (hit.y) boss.aimY = -boss.aimY;
      actions.push({ type: 'fx', fx: 'bounce' });
    }
    if (boss.stateTimer <= 0) return rest(0.8, actions);
    boss.chargeFrom = { x: boss.x, y: boss.y, dt };
    return {
      moveX: boss.aimX * TYRANT_CHARGE_SPEED,
      moveY: boss.aimY * TYRANT_CHARGE_SPEED,
      actions,
    };
  }

  if (boss.state === 'telegraph') {
    const move = boss.bossAction as TyrantMove;
    boss.stateTimer -= dt;
    if (boss.stateTimer > TYRANT_LOCK_SECONDS) aim(boss, move, target, dir);
    if (boss.stateTimer > 0) return still;

    const angle = Math.atan2(dir.y, dir.x);
    switch (move) {
      case 'slam':
        return rest(0.9 * haste, [{ type: 'slam', maxRadius: phase === 3 ? 100 : 80 }]);
      case 'volley':
        return rest(0.6 * haste, [{ type: 'shots', angles: spread(angle, 5, 0.24), speed: 104 }]);
      case 'ring': {
        const angles = Array.from(
          { length: TYRANT_RING_SHOTS },
          (_, i) => angle + ((i + 0.5) * Math.PI * 2) / TYRANT_RING_SHOTS
        );
        return rest(0.7 * haste, [{ type: 'shots', angles, speed: 82 }]);
      }
      case 'erupt':
        return rest(0.7 * haste, [{ type: 'lava' }]);
      case 'spore':
        return rest(0.9, [
          { type: 'hit', fx: 'puff', x: boss.x, y: boss.y, radius: TYRANT_SPORE_RADIUS, damage: 1 },
        ]);
      case 'blink': {
        const at = { x: boss.aimX, y: boss.aimY };
        const approach = normalizeVector(boss.x - at.x, boss.y - at.y);
        boss.x = at.x + approach.x * 22;
        boss.y = at.y + approach.y * 22;
        const strike: TyrantAction = {
          type: 'hit',
          fx: 'strike',
          ...at,
          radius: TYRANT_BLINK_RADIUS,
          damage: 1,
        };
        if ((boss.chain ?? 0) > 0) {
          boss.chain = (boss.chain ?? 0) - 1;
          boss.stateTimer = 0.7;
          aim(boss, move, target, dir);
          return { ...still, actions: [strike] };
        }
        return rest(1.1, [strike]);
      }
      default: {
        const lane = normalizeVector(boss.aimX - boss.x, boss.aimY - boss.y);
        boss.aimX = lane.x;
        boss.aimY = lane.y;
        boss.state = 'attack';
        boss.stateTimer = TYRANT_CHARGE_SECONDS;
        boss.chargeFrom = undefined;
        return still;
      }
    }
  }

  if (boss.cooldown <= 0) {
    // Close-range moves only when they could land, and never the same move twice running
    const options = PHASE_MOVES[phase - 1].filter(
      (m) => m !== boss.bossAction && (dist < NEAR_RANGE || (m !== 'slam' && m !== 'spore'))
    );
    const move = options[Math.floor(Math.min(0.999999, Math.max(0, rng())) * options.length)];
    boss.bossAction = move;
    boss.state = 'telegraph';
    boss.stateTimer = TYRANT_WINDUP[move] * haste;
    boss.flashTimer = 0.14;
    boss.chain = move === 'blink' ? (phase === 3 ? 1 : 0) : move === 'charge' ? phase - 1 : 0;
    aim(boss, move, target, dir);
    return still;
  }

  const chase = dist > 30 ? 1 : 0;
  return { moveX: dir.x * boss.speed * chase, moveY: dir.y * boss.speed * chase, actions: [] };
}

function aim(boss: TyrantState, move: TyrantMove, target: Vec2, dir: Vec2): void {
  const lane = move === 'charge';
  boss.aimX = lane ? boss.x + dir.x * TYRANT_LANE_LENGTH : target.x;
  boss.aimY = lane ? boss.y + dir.y * TYRANT_LANE_LENGTH : target.y;
}
