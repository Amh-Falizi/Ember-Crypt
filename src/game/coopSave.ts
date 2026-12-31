import { isGamepadDevice, LocalDeviceId, LocalRosterSlot, sanitizeLocalRoster } from './localInput';
import {
  SavedSoloRun,
  sanitizeCount,
  sanitizeSavedSoloRun,
  sanitizeUpgradeIds,
  sanitizeUpgradeLevels,
} from './progression';
import type { UpgradeId } from './rules';
import { sanitizeCharge } from './specials';

// ============================================================
// LOCAL CO-OP SAVE / RESUME
// ============================================================

const SAVED_COOP_STORAGE_KEY = 'ember_crypt_saved_coop_v1';

export interface SavedCoopHero {
  hp: number;
  downed: boolean;
  bonusMaxHp: number;
  upgrades: Partial<Record<UpgradeId, number>>;
  kills: number;
  coins: number;
  specialCharge?: number;
  /** Upgrades this hero was choosing between. */
  pendingUpgradeIds?: UpgradeId[];
}

/** What a co-op room needs to carry on. Heroes are in the order they joined. */
export interface CoopRunState {
  /** The shared half of the run, in the same form as a solo save. */
  run: SavedSoloRun;
  heroes: SavedCoopHero[];
}

export interface SavedCoopRun extends CoopRunState {
  version: 1;
  /** All four lobby slots, including the empty ones. */
  roster: LocalRosterSlot[];
}

export function getActiveSlots(roster: readonly LocalRosterSlot[]): LocalRosterSlot[] {
  return roster.filter((s) => s.enabled && s.deviceId !== 'off');
}

/**
 * Leaving in the middle of a wave restarts that wave. Damage taken and relics used
 * up in it still count, so quitting is not a way to undo them.
 */
export function rewindToWaveStart(start: CoopRunState, live: CoopRunState): CoopRunState {
  return {
    run: { ...start.run, savedAt: live.run.savedAt, relics: live.run.relics },
    heroes: start.heroes.map((hero, i) => ({
      ...hero,
      // The fallen get back up with half their health, as at the start of any wave
      hp: live.heroes[i]?.downed
        ? Math.max(1, Math.floor(hero.hp / 2))
        : Math.max(1, Math.min(hero.hp, live.heroes[i]?.hp ?? hero.hp)),
    })),
  };
}

export function sanitizeSavedCoopRun(raw: unknown): SavedCoopRun | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Partial<SavedCoopRun>;
  if (r.version !== 1 || !Array.isArray(r.heroes) || !Array.isArray(r.roster)) return null;
  const run = sanitizeSavedSoloRun(r.run);
  const roster = sanitizeLocalRoster(r.roster);
  if (!run || r.heroes.length === 0 || r.heroes.length !== getActiveSlots(roster).length) return null;

  const heroes = r.heroes.map((h: Partial<SavedCoopHero> | null): SavedCoopHero => {
    const pendingUpgradeIds = sanitizeUpgradeIds(h?.pendingUpgradeIds).slice(0, 3);
    return {
      hp: Math.max(1, sanitizeCount(h?.hp)),
      downed: Boolean(h?.downed),
      bonusMaxHp: Math.min(8, sanitizeCount(h?.bonusMaxHp)),
      upgrades: sanitizeUpgradeLevels(h?.upgrades),
      kills: sanitizeCount(h?.kills),
      coins: sanitizeCount(h?.coins),
      specialCharge: sanitizeCharge(h?.specialCharge),
      ...(pendingUpgradeIds.length > 0 ? { pendingUpgradeIds } : {}),
    };
  });
  // Somebody has to be standing
  if (heroes.every((h) => h.downed)) heroes[0].downed = false;
  return { version: 1, run, heroes, roster };
}

/** True when every hero's controller is known to the browser and no two share a device. */
export function areDevicesReady(
  roster: readonly LocalRosterSlot[],
  connectedPads: readonly { deviceId: LocalDeviceId }[]
): boolean {
  const devices = getActiveSlots(roster).map((s) => s.deviceId);
  return (
    new Set(devices).size === devices.length &&
    devices.every((d) => !isGamepadDevice(d) || connectedPads.some((p) => p.deviceId === d))
  );
}

export function loadSavedCoopRun(): SavedCoopRun | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(SAVED_COOP_STORAGE_KEY);
    return raw ? sanitizeSavedCoopRun(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function storeCoopRun(run: SavedCoopRun): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(SAVED_COOP_STORAGE_KEY, JSON.stringify(run));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearSavedCoopRun(): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.removeItem(SAVED_COOP_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
