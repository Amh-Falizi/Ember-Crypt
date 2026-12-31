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
 * Rooms between two waves that break the pattern: a cursed chest, a trapped soul, a room
 * to survive, the hero's own reflection, a gambler and a room without light. The rules are shared; solo and co-op each move their own things.
 */

export type SurpriseKind = 'cursed_chest' | 'trapped_soul' | 'survival' | 'mirror' | 'gambler' | 'blackout';
export const SURPRISE_KINDS: readonly SurpriseKind[] = [
  'cursed_chest',
  'trapped_soul',
  'survival',
  'mirror',
  'gambler',
  'blackout',
];
/** These start fighting as soon as the heroes walk in. */
export const startsAtOnce = (kind: SurpriseKind) => kind === 'survival' || kind === 'blackout';

export interface SurpriseRoom {
  kind: SurpriseKind;
  /** 'waiting' for the heroes to touch something, 'fight', then 'done'. */
  phase: 'waiting' | 'fight' | 'done';
  /** Seconds left in a survival room. */
  timer: number;
  /** Throws the gambler still allows. */
  throwsLeft?: number;
  /** The dice on the gambler's table. */
  roll?: DiceRoll;
}

export interface DiceRoll {
  stake: 'gold' | 'blood';
  /** Gold won or lost. */
  cost: number;
  his: number;
  yours: number;
  time: number;
  /** Which co-op hero threw. */
  playerId?: string;
}

/** `codex` says what the room does, `line` is what the hero reads at the door. */
export const SURPRISE_DEFS: Record<
  SurpriseKind,
  { name: string; line: string; codex: string; done: string; accent: string }
> = {
  cursed_chest: {
    name: 'CURSED CHEST',
    line: 'Something is asleep in the walls. Open the chest and it will not be.',
    codex: 'Opening the chest wakes the room. Win the fight to choose a relic.',
    done: 'THE CHEST IS YOURS',
    accent: '#c92a3e',
  },
  trapped_soul: {
    name: 'TRAPPED SOUL',
    line: 'It has been here longer than the stones. It will not ask you twice.',
    codex: 'Free it with two hearts for an upgrade, or devour it with half your gold for full health.',
    done: 'IT IS DONE',
    accent: '#8fd3e8',
  },
  survival: {
    name: 'SURVIVE',
    line: 'The doors are shut and the dead keep coming. Stay on your feet.',
    codex: 'Foes never stop coming. Stay alive until the time runs out.',
    done: 'YOU LIVED',
    accent: '#c92a3e',
  },
  mirror: {
    name: 'DARK MIRROR',
    line: 'Your reflection stopped moving a moment after you did.',
    codex: 'Look into it and fight your own shadow. Beat it to choose an upgrade.',
    done: 'ONLY ONE OF YOU IS LEFT',
    accent: '#a86be0',
  },
  gambler: {
    name: 'THE GAMBLER',
    line: 'He lost his body here a long time ago. He is still sure he can win it back.',
    codex: 'Three throws of the dice, for gold or for blood. The higher number wins, and a tie is yours.',
    done: 'HE PACKS UP HIS DICE',
    accent: '#f7cf4f',
  },
  blackout: {
    name: 'LIGHTS OUT',
    line: 'Your torch is the only one burning. The others in here do not need one.',
    codex: 'You only see what is close to you. Clear the dark for a power and double gold.',
    done: 'THE LIGHT RETURNS',
    accent: '#7f8fc4',
  },
};

export const SURPRISE_DOOR_CHANCE = 0.4;
const FIRST_SURPRISE_WAVE = 2;
export const SURVIVE_SECONDS = 25;
/** What freeing the soul costs, in half hearts. */
export const SOUL_BLOOD_PRICE = 4;
const CENTER = { x: 160, y: 92 };
export const DICE_THROWS = 3;
/** The dice tumble, then lie still long enough to be read. */
export const DICE_TUMBLE_SECONDS = 0.9;
export const DICE_SHOW_SECONDS = 0.9;
/** What losing a blood stake costs, in half hearts. */
export const DICE_BLOOD_PRICE = 2;

export function createSurpriseRoom(kind: SurpriseKind, saved?: { done: boolean; throwsLeft?: number }): SurpriseRoom {
  return {
    kind,
    phase: saved?.done ? 'done' : 'waiting',
    timer: 0,
    ...(kind === 'gambler' ? { throwsLeft: saved?.throwsLeft ?? DICE_THROWS } : {}),
  };
}

export function throwDice(
  room: SurpriseRoom,
  stake: DiceRoll['stake'],
  cost: number,
  rng: () => number,
  playerId?: string
): void {
  const die = () => 1 + Math.min(5, Math.floor(rng() * 6));
  room.roll = { stake, cost, his: die(), yours: die(), time: 0, ...(playerId ? { playerId } : {}) };
  room.throwsLeft = Math.max(0, (room.throwsLeft ?? DICE_THROWS) - 1);
}

/** Moves the dice on. Returns the throw at the moment the dice come to rest. */
export function stepDice(room: SurpriseRoom, dt: number): DiceRoll | null {
  const roll = room.roll;
  if (!roll) return null;
  const tumbling = roll.time < DICE_TUMBLE_SECONDS;
  roll.time += dt;
  if (roll.time >= DICE_TUMBLE_SECONDS + DICE_SHOW_SECONDS) room.roll = undefined;
  return tumbling && roll.time >= DICE_TUMBLE_SECONDS ? roll : null;
}

/** After a throw: the next stake on the table, or an empty table. */
export function clearDiceTable(
  room: SurpriseRoom,
  pedestals: MerchantPedestal[],
  coins: number,
  allocId: () => number
): MerchantPedestal[] {
  if ((room.throwsLeft ?? 0) <= 0) {
    room.phase = 'done';
    return pedestals.filter((pk) => pk.kind !== 'stake_gold' && pk.kind !== 'stake_blood');
  }
  // Below zero, so standing still does not throw again at once
  return createSurprisePedestals('gambler', coins, 1, allocId).map((pk) => ({ ...pk, progress: -2 }));
}

/** What the upgrade screen says when the choice is a room's gift and not a new level. */
export function getUpgradeGift(room: SurpriseRoom | null | undefined): string | null {
  if (room?.kind === 'trapped_soul') return "THE SOUL'S GIFT";
  if (room?.kind === 'mirror') return 'TAKEN FROM YOUR SHADOW';
  return null;
}

/** Where a hero's shadow steps out of the mirror. */
export function getMirrorSpot(index: number, count: number): { x: number; y: number } {
  return { x: 160 + (index - (count - 1) / 2) * 30, y: 80 };
}

export const isDiceWin = (roll: Pick<DiceRoll, 'his' | 'yours'>) => roll.yours >= roll.his;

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
  const surprise = SURPRISE_KINDS[Math.min(SURPRISE_KINDS.length - 1, Math.floor(rng() * SURPRISE_KINDS.length))];
  const index = doors.findIndex((d) => !d.isMerchantDoor);
  return doors.map((d, i) =>
    i === index ? { ...d, surprise, targetShape: startsAtOnce(surprise) ? 'hall' : 'octagon' } : d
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
  if (kind === 'mirror') {
    return [
      {
        ...base,
        id: allocId(),
        kind: 'mirror',
        x: CENTER.x,
        y: CENTER.y + 14,
        label: 'LOOK INTO IT',
        subLabel:
          heroes > 1
            ? 'EVERY HERO FIGHTS THEIR SHADOW. WIN AND EACH CHOOSES AN UPGRADE.'
            : 'YOUR SHADOW STEPS OUT. BEAT IT AND CHOOSE AN UPGRADE.',
        accent: '#a86be0',
      },
    ];
  }
  if (kind === 'gambler') {
    return [
      {
        ...base,
        id: allocId(),
        kind: 'stake_gold',
        x: CENTER.x - 46,
        y: CENTER.y + 26,
        cost: Math.max(10, Math.floor(coins / 3)),
        label: 'STAKE GOLD',
        subLabel: 'HIGHER DIE WINS, TIES ARE YOURS. WIN THE SAME AGAIN OR LOSE IT.',
        accent: '#f7cf4f',
      },
      {
        ...base,
        id: allocId(),
        kind: 'stake_blood',
        x: CENTER.x + 46,
        y: CENTER.y + 26,
        label: 'STAKE BLOOD',
        subLabel: 'WIN A POWER AND A FULL SPECIAL. LOSE AND PAY ONE HEART.',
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
  const deepWave = wave % 5 === 0 ? wave + 1 : wave;
  const plan = buildWavePlan(deepWave, level, modifier, biome);
  if (kind === 'mirror') {
    return {
      spawns: Array.from({ length: heroes }, () => 'mirrorShade' as const),
      modifiers: Array.from({ length: heroes }, () => ({ isElite: false, isChampion: false })),
      hpScale: plan.hpScale,
      speedScale: plan.speedScale,
    };
  }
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
export function getSurpriseGold(wave: number, kind?: SurpriseKind): number {
  return (12 + wave * 2) * (kind === 'blackout' ? 2 : 1);
}
