import type { LocalDeviceId } from './localInput';

/** Short shakes of a controller or a phone. Devices that cannot shake simply do nothing. */

export type RumbleKind = 'tap' | 'hit' | 'hurt' | 'heavy';

/** `low` and `high` are the slow and the fast motor of a controller, from 0 to 1. */
export const RUMBLES: Record<RumbleKind, { ms: number; low: number; high: number; rank: number }> = {
  tap: { ms: 35, low: 0, high: 0.4, rank: 0 },
  hit: { ms: 60, low: 0.35, high: 0.5, rank: 1 },
  hurt: { ms: 140, low: 0.8, high: 0.6, rank: 2 },
  heavy: { ms: 240, low: 1, high: 0.8, rank: 3 },
};

export type RumbleTarget = LocalDeviceId | 'touch';

export class Rumble {
  public enabled = true;
  private busy = new Map<RumbleTarget, { until: number; rank: number }>();

  /** Shakes one device. A weaker shake never cuts a stronger one short. */
  public play(target: RumbleTarget, kind: RumbleKind, now = performance.now()): boolean {
    if (!this.enabled || typeof navigator === 'undefined') return false;
    const { ms, low, high, rank } = RUMBLES[kind];
    const current = this.busy.get(target);
    if (current && now < current.until && rank <= current.rank) return false;
    if (target === 'touch') {
      if (typeof navigator.vibrate !== 'function') return false;
      navigator.vibrate(ms);
    } else {
      if (!target.startsWith('pad')) return false;
      const actuator = navigator.getGamepads?.()[Number(target.slice(3))]?.vibrationActuator;
      if (!actuator || typeof actuator.playEffect !== 'function') return false;
      actuator
        .playEffect('dual-rumble', { duration: ms, strongMagnitude: low, weakMagnitude: high })
        .catch(() => undefined);
    }
    // A short rest after each one keeps a run of hits from becoming one long buzz
    this.busy.set(target, { until: now + ms + 60, rank });
    return true;
  }
}
