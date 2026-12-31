import {
  buildWavePlan,
  ChamberDoorDef,
  EnemyKind,
  getMaxFoesAlive,
  MerchantPedestal,
  RunModifierId,
  SpawnModifier,
  BiomeId,
} from './rules';

/**
 * Rooms between two waves that break the pattern: a cursed chest, a trapped soul and a
 * room to survive. The rules are shared; solo and co-op each move their own things.
 */

export type SurpriseKind = 'cursed_chest' | 'trapped_soul' | 'survival';
export const SURPRISE_KINDS: readonly SurpriseKind[] = ['cursed_chest', 'trapped_soul', 'survival'];

export interface SurpriseRoom {
  kind: SurpriseKind;
  /** 'waiting' for the heroes to touch something, 'fight', then 'done'. */
  phase: 'waiting' | 'fight' | 'done';
  /** Seconds left in a survival room. */
  timer: number;
}

export const SURPRISE_DEFS: Record<
  SurpriseKind,
  { name: string; line: string; done: string; accent: string }
> = {
  cursed_chest: {
    name: 'CURSED CHEST',
    line: 'Something is asleep in the walls. Open the chest and it will not be.',
    done: 'THE CHEST IS YOURS',
    accent: '#c92a3e',
  },
  trapped_soul: {
    name: 'TRAPPED SOUL',
    line: 'It has been here longer than the stones. It will not ask you twice.',
    done: 'IT IS DONE',
    accent: '#8fd3e8',
  },
  survival: {
    name: 'SURVIVE',
    line: 'The doors are shut and the dead keep coming. Stay on your feet.',
    done: 'YOU LIVED',
    accent: '#c92a3e',
  },
};

export const SURPRISE_DOOR_CHANCE = 0.4;
const FIRST_SURPRISE_WAVE = 2;
export const SURVIVE_SECONDS = 25;
/** What freeing the soul costs, in half hearts. */
export const SOUL_BLOOD_PRICE = 4;
const CENTER = { x: 160, y: 92 };

export function isSurpriseKind(raw: unknown): raw is SurpriseKind {
  return SURPRISE_KINDS.includes(raw as SurpriseKind);
}

/** Sometimes turns the first of two ordinary doors into one that hides a surprise. */
export function addSurpriseDoor(
  doors: ChamberDoorDef[],
  wave: number,
  modifier: RunModifierId,
  rng: () => number
): ChamberDoorDef[] {
  const canHide =
    wave >= FIRST_SURPRISE_WAVE && modifier !== 'boss_rush' && doors.length > 1 && !doors.some((d) => d.isBossDoor);
  if (!canHide || rng() >= SURPRISE_DOOR_CHANCE) return doors;
  const surprise = SURPRISE_KINDS[Math.min(2, Math.floor(rng() * 3))];
  const index = doors.findIndex((d) => !d.isMerchantDoor);
  return doors.map((d, i) =>
    i === index ? { ...d, surprise, targetShape: surprise === 'survival' ? 'hall' : 'octagon' } : d
  );
}

/** What stands in the room when the heroes walk in. */
export function createSurprisePedestals(
  kind: SurpriseKind,
  coins: number,
  heroes: number,
  allocId: () => number
): MerchantPedestal[] {
  const base = { cost: 0, purchased: false, progress: 0 };
  if (kind === 'cursed_chest') {
    return [
      {
        ...base,
        id: allocId(),
        kind: 'chest',
        ...CENTER,
        label: 'CURSED CHEST',
        subLabel: 'OPENING IT WAKES THE ROOM. WIN THE FIGHT TO KEEP WHAT IS INSIDE.',
        accent: '#f7cf4f',
      },
    ];
  }
  if (kind === 'trapped_soul') {
    return [
      {
        ...base,
        id: allocId(),
        kind: 'soul_free',
        x: CENTER.x - 46,
        y: CENTER.y + 22,
        label: 'FREE IT',
        subLabel:
          heroes > 1
            ? 'EVERY HERO LOSES 2 HEARTS AND CHOOSES AN UPGRADE.'
            : 'YOU LOSE 2 HEARTS AND CHOOSE AN UPGRADE.',
        accent: '#8fd3e8',
      },
      {
        ...base,
        id: allocId(),
        kind: 'soul_take',
        x: CENTER.x + 46,
        y: CENTER.y + 22,
        cost: Math.max(15, Math.floor(coins / 2)),
        label: 'DEVOUR IT',
        subLabel: 'HALF YOUR GOLD BURNS. FULL HEALTH AND A FULL SPECIAL.',
        accent: '#c92a3e',
      },
    ];
  }
  return [];
}

export interface SurpriseFight {
  spawns: EnemyKind[];
  modifiers: SpawnModifier[];
  hpScale: number;
  speedScale: number;
}

/** Foes for this depth, without a boss even next to a boss wave. */
export function planSurpriseFight(
  kind: SurpriseKind,
  wave: number,
  level: number,
  modifier: RunModifierId,
  biome: BiomeId,
  heroes: number
): SurpriseFight {
  const plan = buildWavePlan(wave % 5 === 0 ? wave + 1 : wave, level, modifier, biome);
  const pool = plan.spawns.filter((k) => k !== 'boss');
  // A survival room never runs dry before its time is up
  const count = kind === 'survival' ? 80 : Math.min(12, 5 + Math.floor(wave / 3)) + (heroes - 1) * 2;
  const spawns = Array.from({ length: count }, (_, i) => pool[i % pool.length]);
  const elites = kind === 'cursed_chest' ? 1 + (wave >= 8 ? 1 : 0) : 0;
  return {
    spawns,
    modifiers: spawns.map((_, i) => ({ isElite: i < elites, isChampion: false })),
    hpScale: plan.hpScale,
    speedScale: plan.speedScale,
  };
}

export function getSurpriseFoeLimit(kind: SurpriseKind, wave: number, heroes: number): number {
  const limit = kind === 'survival' ? Math.min(8, 3 + Math.floor(wave / 3)) : getMaxFoesAlive(wave, 10);
  return limit + heroes - 1;
}

export function getSurpriseSpawnSeconds(kind: SurpriseKind): number {
  return kind === 'survival' ? 0.9 : 0.35;
}

/** Gold for coming out alive, on top of the relic, heart or power. */
export function getSurpriseGold(wave: number): number {
  return 12 + wave * 2;
}
