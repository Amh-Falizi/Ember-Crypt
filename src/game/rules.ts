import { sanitizeWeapon, WEAPON_DEFS, WeaponId } from './weapons';
import type { RelicId } from './relics';
import type { SurpriseKind } from './surpriseRooms';

export const GAME_W = 320;
export const GAME_H = 180;
export const TILE = 16;

// Exact 18x8 playable interior tile grid framed by crypt stone walls
export const ROOM_LEFT = 16;
export const ROOM_TOP = 32;
export const ROOM_RIGHT = 304;
export const ROOM_BOTTOM = 160;

/** Hero walking speed in pixels per second, before class and upgrade bonuses. */
export const HERO_WALK_SPEED = 61;
/** Pixels a hero covers per walking picture, so the feet match the ground. */
export const HERO_STRIDE = 7.6;
/** A dash covers about 40 pixels. It must stay shorter than `dashInvuln`. */
export const DASH_SPEED = 240;
export const DASH_SECONDS = 0.16;

export type GameMode = 'title' | 'playing' | 'paused' | 'upgrade' | 'gameover';

export type EnemyKind =
  | 'slime'
  | 'miniSlime'
  | 'skeleton'
  | 'bat'
  | 'shieldbearer'
  | 'volatile'
  | 'cinderToad'
  | 'tombShade'
  | 'sporecap'
  | 'rimeRam'
  | 'mirrorShade'
  | 'gravebinder'
  | 'cryptColossus'
  | 'lanternWisp'
  | 'boss';

export type ClassId = 'knight' | 'rogue' | 'mage' | 'archer';
export type AttackStyle = 'melee' | 'projectile';
export type ProjectileStyle = 'arrow' | 'bone' | 'bolt' | 'fireball' | 'soul' | 'flame' | 'quarrel';
export type BossKind =
  | 'crypt_knight'
  | 'magma_golem'
  | 'bone_lich'
  | 'frost_warden'
  | 'briar_sovereign'
  | 'ember_tyrant';

export const CLASS_ORDER: readonly ClassId[] = ['knight', 'rogue', 'archer', 'mage'];
/** The five wardens. Any of them can turn up on a boss wave; the Ember Tyrant cannot. */
export const BOSS_KINDS: readonly BossKind[] = [
  'crypt_knight',
  'magma_golem',
  'bone_lich',
  'frost_warden',
  'briar_sovereign',
];

export const TWIN_SLASH_DELAY = 0.1;
export const ROGUE_HAND_DELAY = 0.055;
export const ARROW_DROP_START_DIST = 64;
export const ARROW_MAX_DIST = 108;
export const ARROW_DROP_GRAVITY = 260;
export const ARROW_MAX_DROP = 12;
export const BONE_BOOMERANG_MAX_DIST = 112;
export const BONE_BOOMERANG_ELITE_MAX_DIST = 124;
export const BONE_BOOMERANG_SPEED = 118;
export const BONE_BOOMERANG_ELITE_SPEED = 132;
export const BONE_BOOMERANG_SPIN_RATE = 18;
export const BONE_BOOMERANG_CATCH_RADIUS = 10;
export const ROGUE_DAGGER_SPREAD = 0.36;
export const ROGUE_DAGGER_HAND_OFFSET = 4;
export const ROGUE_DAGGER_HALF_ARC = Math.PI * 0.24;
export const MAX_PLAYER_PROJECTILES = 3;
export const OVERCHARGE_MAX_PROJECTILES = 4;

export type PowerUpId = 'fury' | 'haste' | 'overcharge' | 'frost' | 'wrath';

export const POWERUP_ORDER: readonly PowerUpId[] = [
  'fury',
  'haste',
  'overcharge',
  'frost',
  'wrath',
];

export const POWERUP_FLOOR_CAP = 2;
export const POWERUP_TTL_SECONDS = 12.0;
export const POWERUP_BLINK_SECONDS = 3.0;
export const POWERUP_EXPIRE_WARN_SECONDS = 2.5;

export const CRATE_POWERUP_CHANCE = 0.08;
export const ELITE_POWERUP_CHANCE = 0.35;
export const CHAMPION_POWERUP_CHANCE = 1.0;
export const BOSS_POWERUP_CHANCE = 1.0;

export const ENEMY_BURN_DURATION = 3.0;
export const ENEMY_BURN_TICK_INTERVAL = 0.5;
export const ENEMY_FROST_DURATION = 2.6;
export const BOSS_FROST_DURATION = 1.2;
export const ENEMY_FROST_SLOW_FACTOR = 0.55;
export const BOSS_FROST_SLOW_FACTOR = 0.75;

export interface PowerUpDef {
  id: PowerUpId;
  name: string;
  shortName: string;
  pickupText: string;
  accent: string;
  duration: number;
  weight: number;
}

export const POWERUP_DEFS: Record<PowerUpId, PowerUpDef> = {
  fury: {
    id: 'fury',
    name: 'EMBER FURY',
    shortName: 'FURY',
    pickupText: '+FURY',
    accent: '#e86a24',
    duration: 9.5,
    weight: 1.0,
  },
  haste: {
    id: 'haste',
    name: 'BLOOD HASTE',
    shortName: 'HASTE',
    pickupText: '+HASTE',
    accent: '#f7cf4f',
    duration: 9.0,
    weight: 1.0,
  },
  overcharge: {
    id: 'overcharge',
    name: 'OVERCHARGE',
    shortName: 'CHARGE',
    pickupText: '+CHARGE',
    accent: '#8d48c4',
    duration: 9.5,
    weight: 0.9,
  },
  frost: {
    id: 'frost',
    name: 'FROSTBITE',
    shortName: 'FROST',
    pickupText: '+FROST',
    accent: '#38b6d6',
    duration: 10.0,
    weight: 1.0,
  },
  wrath: {
    id: 'wrath',
    name: 'WRATH',
    shortName: 'WRATH',
    pickupText: '+WRATH',
    accent: '#c92a3e',
    duration: 9.0,
    weight: 0.85,
  },
};

export interface ActivePowerUp {
  id: PowerUpId;
  remaining: number;
  duration: number;
}

export function sanitizePowerUpId(raw: unknown): PowerUpId | null {
  if (
    raw === 'fury' ||
    raw === 'haste' ||
    raw === 'overcharge' ||
    raw === 'frost' ||
    raw === 'wrath'
  ) {
    return raw;
  }
  return null;
}

export function pickRandomPowerUpId(rng: () => number = Math.random): PowerUpId {
  const totalWeight = POWERUP_ORDER.reduce((sum, id) => sum + POWERUP_DEFS[id].weight, 0);
  let roll = Math.min(0.999999, Math.max(0, rng())) * totalWeight;
  for (const id of POWERUP_ORDER) {
    roll -= POWERUP_DEFS[id].weight;
    if (roll <= 0) return id;
  }
  return POWERUP_ORDER[0];
}

export type PowerUpDropSource = 'crate' | 'elite' | 'champion' | 'boss';

export function rollPowerUpDrop(
  source: PowerUpDropSource,
  activeFloorPowerUps: number,
  rng: () => number = Math.random
): PowerUpId | null {
  if (activeFloorPowerUps >= POWERUP_FLOOR_CAP) return null;
  const chance =
    source === 'crate'
      ? CRATE_POWERUP_CHANCE
      : source === 'elite'
        ? ELITE_POWERUP_CHANCE
        : source === 'champion'
          ? CHAMPION_POWERUP_CHANCE
          : BOSS_POWERUP_CHANCE;
  if (rng() >= chance) return null;
  return pickRandomPowerUpId(rng);
}

export interface ClassDef {
  id: ClassId;
  name: string;
  weapon: string;
  role: string;
  maxHp: number;
  maxHpCap: number;
  speedMult: number;
  dashCooldownMult: number;
  attackStyle: AttackStyle;
  baseDamage: number;
  attackCooldown: number;
  slashRadius: number;
  slashHalfArc?: number;
  dualArc?: boolean;
  slashColor: string;
  projectileStyle?: 'arrow' | 'bolt' | 'flame' | 'quarrel';
  projectileSpeed?: number;
  projectilePierce?: number;
  projectileDropStartDist?: number;
  projectileMaxDist?: number;
  knockback: number;
  accent: string;
  /** Seconds a shot lives; only short-range weapons set it. */
  projectileLife?: number;
  extraShots?: number;
  /** Burning the weapon does by itself, in levels of Searing Brand. */
  burnLevel?: number;
  breaksShields?: boolean;
  /** Damage of the first cut after a dash. */
  dashStrikeMult?: number;
}

export const CLASS_DEFS: Record<ClassId, ClassDef> = {
  knight: {
    id: 'knight',
    name: 'KNIGHT',
    weapon: 'BROADSWORD',
    role: 'TANK',
    maxHp: 10,
    maxHpCap: 16,
    speedMult: 1.0,
    dashCooldownMult: 1.0,
    attackStyle: 'melee',
    baseDamage: 14,
    attackCooldown: 0.27,
    slashRadius: 24,
    slashHalfArc: Math.PI * 0.48,
    dualArc: false,
    slashColor: '#f4eedc',
    knockback: 135,
    accent: '#f7cf4f',
  },
  rogue: {
    id: 'rogue',
    name: 'ROGUE',
    weapon: 'DAGGERS',
    role: 'BURST',
    maxHp: 8,
    maxHpCap: 12,
    speedMult: 1.22,
    dashCooldownMult: 0.68,
    attackStyle: 'melee',
    baseDamage: 15,
    attackCooldown: 0.22,
    slashRadius: 16,
    slashHalfArc: ROGUE_DAGGER_HALF_ARC,
    dualArc: true,
    slashColor: '#38b6d6',
    knockback: 72,
    accent: '#d6799c',
  },
  mage: {
    id: 'mage',
    name: 'MAGE',
    weapon: 'STAFF',
    role: 'GLASS CANNON',
    maxHp: 4,
    maxHpCap: 8,
    speedMult: 0.94,
    dashCooldownMult: 1.08,
    attackStyle: 'projectile',
    baseDamage: 28,
    attackCooldown: 0.48,
    slashRadius: 18,
    slashColor: '#38b6d6',
    projectileStyle: 'bolt',
    projectileSpeed: 164,
    projectilePierce: 1,
    knockback: 100,
    accent: '#38b6d6',
  },
  archer: {
    id: 'archer',
    name: 'ARCHER',
    weapon: 'LONGBOW',
    role: 'SKIRMISHER',
    maxHp: 6,
    maxHpCap: 10,
    speedMult: 1.08,
    dashCooldownMult: 0.94,
    attackStyle: 'projectile',
    baseDamage: 18,
    attackCooldown: 0.3,
    slashRadius: 18,
    slashColor: '#f7cf4f',
    projectileStyle: 'arrow',
    projectileSpeed: 192,
    projectilePierce: 0,
    projectileDropStartDist: ARROW_DROP_START_DIST,
    projectileMaxDist: ARROW_MAX_DIST,
    knockback: 70,
    accent: '#e86a24',
  },
};

const heroDefs = new Map<WeaponId, ClassDef>();

/** A hero's numbers with the weapon in hand. */
export function getHeroDef(classId: ClassId, weapon?: WeaponId): ClassDef {
  const id = sanitizeWeapon(classId, weapon);
  let def = heroDefs.get(id);
  if (!def) {
    def = { ...CLASS_DEFS[classId], ...WEAPON_DEFS[id].stats, weapon: WEAPON_DEFS[id].name };
    heroDefs.set(id, def);
  }
  return def;
}

export function sanitizeClassId(raw: unknown): ClassId {
  if (raw === 'rogue' || raw === 'mage' || raw === 'archer' || raw === 'knight') {
    return raw;
  }
  return 'knight';
}

export interface BossDef {
  id: BossKind;
  name: string;
  accent: string;
  hpMult: number;
  speedMult: number;
}

export const BOSS_DEFS: Record<BossKind, BossDef> = {
  crypt_knight: {
    id: 'crypt_knight',
    name: 'CRYPT KNIGHT',
    accent: '#f7cf4f',
    hpMult: 1.0,
    speedMult: 1.0,
  },
  magma_golem: {
    id: 'magma_golem',
    name: 'MAGMA GOLEM',
    accent: '#e86a24',
    hpMult: 1.12,
    speedMult: 0.86,
  },
  bone_lich: {
    id: 'bone_lich',
    name: 'BONE LICH',
    accent: '#8d48c4',
    hpMult: 0.92,
    speedMult: 0.96,
  },
  frost_warden: {
    id: 'frost_warden',
    name: 'FROST WARDEN',
    accent: '#38b6d6',
    hpMult: 1.08,
    speedMult: 0.94,
  },
  briar_sovereign: {
    id: 'briar_sovereign',
    name: 'BRIAR SOVEREIGN',
    accent: '#6de058',
    hpMult: 1.04,
    speedMult: 1.02,
  },
  ember_tyrant: {
    id: 'ember_tyrant',
    name: 'EMBER TYRANT',
    accent: '#ff7b3b',
    hpMult: 1.7,
    speedMult: 0.95,
  },
};

export const STANDARD_VICTORY_WAVE = 20;
export const BOSS_RUSH_VICTORY_WAVE = 5;

export function getVictoryWaveForModifier(modifier: RunModifierId): number {
  return modifier === 'boss_rush' ? BOSS_RUSH_VICTORY_WAVE : STANDARD_VICTORY_WAVE;
}

export interface BossProgress {
  /** Bosses beaten in any run. */
  beaten: readonly BossKind[];
  /** The Ember Tyrant already fell in this run. */
  tyrantSlain: boolean;
}

/**
 * The five wardens are the locks on the Ember Tyrant's door. Until all of them have
 * been beaten, boss rooms favour the ones still standing. After that the Tyrant waits
 * in the first boss room from the winning wave on, once per run.
 * Without `progress` (daily runs, the same for everyone) it is always a random warden.
 */
export function pickBossForWave(
  wave: number,
  modifier: RunModifierId,
  rng: () => number = Math.random,
  progress?: BossProgress
): BossKind {
  const standing = progress ? BOSS_KINDS.filter((b) => !progress.beaten.includes(b)) : BOSS_KINDS;
  if (standing.length > 0) return pickRandomBossKind(rng, standing);
  return wave >= getVictoryWaveForModifier(modifier) && !progress?.tyrantSlain
    ? 'ember_tyrant'
    : pickRandomBossKind(rng);
}

export function getBossDef(kind?: BossKind): BossDef {
  if (kind && BOSS_DEFS[kind]) return BOSS_DEFS[kind];
  return BOSS_DEFS.crypt_knight;
}

export function pickRandomBossKind(
  rng: () => number = Math.random,
  pool: readonly BossKind[] = BOSS_KINDS
): BossKind {
  const idx = Math.floor(Math.min(0.999999, Math.max(0, rng())) * pool.length);
  return pool[idx];
}

export type UpgradeId =
  | 'twin_slash'
  | 'flame_trail'
  | 'vampiric_blade'
  | 'swift_boots'
  | 'chain_lightning'
  | 'max_heart'
  | 'iron_edge'
  | 'quick_dash'
  | 'searing_brand'
  | 'frostbite'
  | 'wrath'
  | 'ricochet'
  | 'frost_nova'
  | 'combo_guard'
  | 'echo_dash'
  | 'gilded_greed'
  | 'ember_ward'
  | 'thornmail'
  | 'patient_blade'
  | 'executioner'
  | 'battle_mend'
  | 'falling_embers'
  | 'rising_fury'
  | 'unleashed';

export interface UpgradeDef {
  id: UpgradeId;
  name: string;
  desc: string;
  accent: string;
  maxLevel: number;
}

export const UPGRADE_POOL: readonly UpgradeDef[] = [
  {
    id: 'twin_slash',
    name: 'TWIN SLASH',
    desc: 'Follow-up arc / +1 shot (max 3)',
    accent: '#f7cf4f',
    maxLevel: 2,
  },
  {
    id: 'flame_trail',
    name: 'FLAME TRAIL',
    desc: 'Dash leaves burning embers',
    accent: '#e86a24',
    maxLevel: 3,
  },
  {
    id: 'vampiric_blade',
    name: 'VAMPIRIC BLADE',
    desc: 'Kills heal every 6th foe',
    accent: '#c92a3e',
    maxLevel: 3,
  },
  {
    id: 'swift_boots',
    name: 'SWIFT BOOTS',
    desc: '+16% move speed & quicker dash',
    accent: '#6de058',
    maxLevel: 3,
  },
  {
    id: 'chain_lightning',
    name: 'CHAIN LIGHTNING',
    desc: 'Hits arc bolt to nearby foe',
    accent: '#38b6d6',
    maxLevel: 3,
  },
  {
    id: 'max_heart',
    name: 'MAX HEART +1',
    desc: '+1 max heart & restore 2 HP',
    accent: '#ff6b81',
    maxLevel: 4,
  },
  {
    id: 'iron_edge',
    name: 'EMBER EDGE',
    desc: '+22% damage & wider arc / pierce',
    accent: '#f7cf4f',
    maxLevel: 3,
  },
  {
    id: 'quick_dash',
    name: 'PHANTOM STEP',
    desc: '-25% dash cooldown & longer i-frames',
    accent: '#8d48c4',
    maxLevel: 3,
  },
  {
    id: 'searing_brand',
    name: 'SEARING BRAND',
    desc: 'Attacks ignite foes with burn',
    accent: '#e86a24',
    maxLevel: 3,
  },
  {
    id: 'frostbite',
    name: 'FROSTBITE',
    desc: 'Hits chill & slow enemy speed',
    accent: '#38b6d6',
    maxLevel: 3,
  },
  {
    id: 'wrath',
    name: 'WRATH',
    desc: '+14% crit chance & stronger crits',
    accent: '#c92a3e',
    maxLevel: 3,
  },
  {
    id: 'ricochet',
    name: 'RICOCHET',
    desc: 'Shots & finishers bounce to nearby foe',
    accent: '#f7cf4f',
    maxLevel: 3,
  },
  {
    id: 'frost_nova',
    name: 'FROST NOVA',
    desc: 'Chilled kills burst & slow nearby foes',
    accent: '#38b6d6',
    maxLevel: 3,
  },
  {
    id: 'combo_guard',
    name: 'COMBO GUARD',
    desc: 'Absorbs 1 combo break per wave (+1/lv)',
    accent: '#6de058',
    maxLevel: 3,
  },
  {
    id: 'echo_dash',
    name: 'ECHO DASH',
    desc: 'Dash launches a burning ember wave',
    accent: '#e86a24',
    maxLevel: 3,
  },
  {
    id: 'gilded_greed',
    name: 'GILDED GREED',
    desc: '+35% coin value & wider pickup range',
    accent: '#f7cf4f',
    maxLevel: 3,
  },
  {
    id: 'ember_ward',
    name: 'EMBER WARD',
    desc: 'Embers circle you, burn foes & block shots',
    accent: '#ff9a3d',
    maxLevel: 3,
  },
  {
    id: 'thornmail',
    name: 'THORNMAIL',
    desc: 'Getting hurt strikes back at foes around you',
    accent: '#6de058',
    maxLevel: 3,
  },
  {
    id: 'patient_blade',
    name: 'PATIENT BLADE',
    desc: 'Rest 1 sec: next attack hits far harder',
    accent: '#f7cf4f',
    maxLevel: 3,
  },
  {
    id: 'executioner',
    name: 'EXECUTIONER',
    desc: '+40% damage to foes low on health',
    accent: '#c92a3e',
    maxLevel: 3,
  },
  {
    id: 'battle_mend',
    name: 'BATTLE MEND',
    desc: 'Heal half a heart after each wave (+/lv)',
    accent: '#ff6b81',
    maxLevel: 2,
  },
  {
    id: 'falling_embers',
    name: 'FALLING EMBERS',
    desc: 'Embers fall on a random foe in fights',
    accent: '#e86a24',
    maxLevel: 3,
  },
  {
    id: 'rising_fury',
    name: 'RISING FURY',
    desc: 'Special move fills 30% faster',
    accent: '#ff7a2e',
    maxLevel: 3,
  },
  {
    id: 'unleashed',
    name: 'UNLEASHED',
    desc: 'Your special move grows bigger & stronger',
    accent: '#a86be0',
    maxLevel: 3,
  },
];

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Vec2 {
  x: number;
  y: number;
}

export interface PillarDef extends Rect {
  id: number;
}

export const ARENA_PILLARS: readonly PillarDef[] = [
  { id: 0, x: 64, y: 56, w: 16, h: 16 },
  { id: 1, x: 240, y: 56, w: 16, h: 16 },
  { id: 2, x: 64, y: 120, w: 16, h: 16 },
  { id: 3, x: 240, y: 120, w: 16, h: 16 },
];

export const ARENA_SPIKES: readonly Vec2[] = [
  { x: 112, y: 64 },
  { x: 192, y: 64 },
  { x: 112, y: 128 },
  { x: 192, y: 128 },
];

export interface SpikeDef {
  x: number;
  y: number;
  phaseOffset: number;
}

export interface PropSlotDef {
  x: number;
  y: number;
  kind: 'crate' | 'pot';
}

export type LavaPhase = 'telegraph' | 'active';

export interface LavaPoolDef {
  id: number;
  x: number;
  y: number;
  phase: LavaPhase;
  timer: number;
  permanent: boolean;
  phaseOffset: number;
  /** Seconds the pool stays molten; defaults to LAVA_ACTIVE_SECONDS. */
  activeSeconds?: number;
  /** Where a Cinder Toad spat this pool from. Its glob is in the air during the telegraph. */
  spitFromX?: number;
  spitFromY?: number;
}

export const LAVA_TELEGRAPH_SECONDS = 1.2;
export const LAVA_ACTIVE_SECONDS = 6.5;
export const MAX_LAVA_POOLS = 6;

export interface ArenaLayout {
  pillars: PillarDef[];
  spikes: SpikeDef[];
  props: PropSlotDef[];
  lava: LavaPoolDef[];
}

export const DEFAULT_TITLE_PROPS: readonly PropSlotDef[] = [
  { x: 24, y: 38, kind: 'crate' },
  { x: 280, y: 38, kind: 'pot' },
  { x: 24, y: 138, kind: 'pot' },
  { x: 280, y: 138, kind: 'crate' },
  { x: 152, y: 36, kind: 'pot' },
  { x: 152, y: 140, kind: 'crate' },
];

/**
 * Generates a fresh, fair, tile-aligned dungeon layout for each wave.
 * Enforces player clearance, minimum spacing between solid cover,
 * boss-wave center breathing room, and safe initial spike offsets.
 */
export function generateWaveLayout(
  wave: number,
  playerPositions: readonly Vec2[],
  rng: () => number = Math.random,
  extraBlockedRects: readonly Rect[] = [],
  shapeId: RoomShapeId = 'hall'
): ArenaLayout {
  const safeWave = Math.max(1, Math.floor(wave));
  const isBossWave = safeWave % 5 === 0;

  const randInt = (min: number, max: number) =>
    min + Math.floor(Math.min(0.999999, Math.max(0, rng())) * (max - min + 1));

  const pillarTarget = isBossWave ? randInt(2, 4) : randInt(2, 5);
  const spikeMax = Math.min(5, 2 + Math.floor((safeWave + 1) / 2));
  const spikeTarget = randInt(2, Math.max(2, spikeMax));
  const propTarget = isBossWave ? randInt(4, 6) : randInt(4, 8);
  const lavaMax = isBossWave ? 2 : safeWave <= 2 ? 3 : 4;
  const lavaTarget = randInt(1, lavaMax);

  // Build candidate 16x16 interior tile positions on walkable floor tiles
  // Playable floor grid is cols 0..17 (x: 16..288) and rows 0..7 (y: 32..144)
  const candidates: Vec2[] = [];
  for (let row = 1; row <= 6; row++) {
    for (let col = 1; col <= 16; col++) {
      if (getShapeTile(shapeId, col, row) !== 'floor') continue;
      // Avoid pinching narrow 1-tile or 2-tile bridges by requiring walkable N/S or E/W clearance
      const openLeftRight =
        getShapeTile(shapeId, col - 1, row) === 'floor' &&
        getShapeTile(shapeId, col + 1, row) === 'floor';
      const openUpDown =
        getShapeTile(shapeId, col, row - 1) === 'floor' &&
        getShapeTile(shapeId, col, row + 1) === 'floor';
      if (!openLeftRight && !openUpDown) continue;
      candidates.push({ x: ROOM_LEFT + col * TILE, y: ROOM_TOP + row * TILE });
    }
  }

  // Also allow crates/pots along walkable perimeter edges
  const propCandidates: Vec2[] = [...candidates];
  for (let row = 0; row < ROOM_GRID_ROWS; row++) {
    for (let col = 0; col < ROOM_GRID_COLS; col++) {
      if (getShapeTile(shapeId, col, row) !== 'floor') continue;
      if (row === 0 || row === ROOM_GRID_ROWS - 1 || col === 0 || col === ROOM_GRID_COLS - 1) {
        propCandidates.push({
          x: ROOM_LEFT + col * TILE + 1,
          y: ROOM_TOP + row * TILE + 1,
        });
      }
    }
  }

  const shuffle = <T,>(arr: T[]): T[] => {
    const out = [...arr];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.min(0.999999, Math.max(0, rng())) * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  };

  const isClearOfPlayers = (cx: number, cy: number, minDist: number): boolean => {
    for (const p of playerPositions) {
      if (Math.hypot(cx - p.x, cy - p.y) < minDist) return false;
    }
    return true;
  };

  const centerAnchor = ROOM_SHAPE_DEFS[shapeId].centerAnchor;
  const isCenterRugZone = (cx: number, cy: number): boolean =>
    Math.abs(cx - centerAnchor.x) <= 32 && Math.abs(cy - centerAnchor.y) <= 30;

  const pillars: PillarDef[] = [];
  const spikes: SpikeDef[] = [];
  const props: PropSlotDef[] = [];
  const lava: LavaPoolDef[] = [];

  const overlapsExisting = (
    x: number,
    y: number,
    size: number,
    minCenterGap: number,
    checkPillars = true,
    checkSpikes = true,
    checkProps = true,
    checkLava = true
  ): boolean => {
    const cx = x + size / 2;
    const cy = y + size / 2;

    if (!isRectOnWalkableFloor(shapeId, { x, y, w: size, h: size })) {
      return true;
    }

    // Never place dynamic cover/traps onto carved room walls, shifting blocks, or doorway aprons
    for (const rect of extraBlockedRects) {
      if (
        x < rect.x + rect.w + 2 &&
        x + size > rect.x - 2 &&
        y < rect.y + rect.h + 2 &&
        y + size > rect.y - 2
      ) {
        return true;
      }
    }

    if (checkPillars) {
      for (const pl of pillars) {
        if (Math.hypot(cx - (pl.x + 8), cy - (pl.y + 8)) < minCenterGap) return true;
      }
    }
    if (checkSpikes) {
      for (const sp of spikes) {
        if (Math.hypot(cx - (sp.x + 8), cy - (sp.y + 8)) < minCenterGap) return true;
      }
    }
    if (checkProps) {
      for (const pr of props) {
        if (Math.hypot(cx - (pr.x + 7), cy - (pr.y + 7)) < minCenterGap) return true;
      }
    }
    if (checkLava) {
      for (const lv of lava) {
        if (Math.hypot(cx - (lv.x + 8), cy - (lv.y + 8)) < minCenterGap) return true;
      }
    }
    return false;
  };

  // 1. Place stone pillars (generous spacing >= 40px between pillar centers so lanes stay >= 24px wide)
  const shuffledPillars = shuffle(candidates);
  for (const spot of shuffledPillars) {
    if (pillars.length >= pillarTarget) break;
    const cx = spot.x + 8;
    const cy = spot.y + 8;
    if ((safeWave === 1 || isBossWave) && isCenterRugZone(cx, cy)) continue;
    if (!isClearOfPlayers(cx, cy, 34)) continue;
    if (overlapsExisting(spot.x, spot.y, 16, 44, true, false, false, false)) continue;
    pillars.push({ id: pillars.length, x: spot.x, y: spot.y, w: 16, h: 16 });
  }

  // 2. Place floor spike traps (safe initial offsets so they start retracted)
  const shuffledSpikes = shuffle(candidates);
  for (const spot of shuffledSpikes) {
    if (spikes.length >= spikeTarget) break;
    const cx = spot.x + 8;
    const cy = spot.y + 8;
    if ((safeWave === 1 || isBossWave) && isCenterRugZone(cx, cy)) continue;
    if (!isClearOfPlayers(cx, cy, 30)) continue;
    if (overlapsExisting(spot.x, spot.y, 16, 30, true, true, false, false)) continue;
    // Start in safe 'off' window (0.0..1.2 of the 4.2s cycle)
    const safeOffset = (spikes.length * 0.25 + rng() * 0.4) % 1.2;
    spikes.push({ x: spot.x, y: spot.y, phaseOffset: safeOffset });
  }

  // 3. Place destructible crates & pots (mix of both)
  const shuffledProps = shuffle(propCandidates);
  for (const spot of shuffledProps) {
    if (props.length >= propTarget) break;
    const cx = spot.x + 7;
    const cy = spot.y + 7;
    if (safeWave === 1 && isCenterRugZone(cx, cy)) continue;
    if (!isClearOfPlayers(cx, cy, 28)) continue;
    if (overlapsExisting(spot.x, spot.y, 14, 26, true, true, true, false)) continue;
    const kind: 'crate' | 'pot' = rng() < 0.5 ? 'crate' : 'pot';
    props.push({ x: spot.x, y: spot.y, kind });
  }

  // 4. Place wave-start permanent molten lava pools clear of players, rug (wave 1/boss), and obstacles
  const shuffledLava = shuffle(candidates);
  for (const spot of shuffledLava) {
    if (lava.length >= lavaTarget) break;
    const cx = spot.x + 8;
    const cy = spot.y + 8;
    if ((safeWave === 1 || isBossWave) && isCenterRugZone(cx, cy)) continue;
    if (!isClearOfPlayers(cx, cy, 34)) continue;
    if (overlapsExisting(spot.x, spot.y, 16, 28, true, true, true, true)) continue;
    lava.push({
      id: lava.length + 1,
      x: spot.x,
      y: spot.y,
      phase: 'active',
      timer: 0,
      permanent: true,
      phaseOffset: rng() * Math.PI * 2,
    });
  }

  // Fallback pass for compact/non-rectangular rooms so wave-start lava always has a fair spot
  if (lava.length === 0) {
    for (const spot of shuffledLava) {
      const cx = spot.x + 8;
      const cy = spot.y + 8;
      if (!isClearOfPlayers(cx, cy, 26)) continue;
      if (overlapsExisting(spot.x, spot.y, 16, 20, true, true, true, true)) continue;
      lava.push({
        id: lava.length + 1,
        x: spot.x,
        y: spot.y,
        phase: 'active',
        timer: 0,
        permanent: true,
        phaseOffset: rng() * Math.PI * 2,
      });
      break;
    }
  }

  return { pillars, spikes, props, lava };
}

export interface PlayerStats {
  level: number;
  xp: number;
  xpToNext: number;
  hp: number;
  maxHp: number; // each unit = 1 half-heart; 8 = 4 full hearts
  coins: number;
  kills: number;
  score: number;
  upgrades: Partial<Record<UpgradeId, number>>;
}

export function createInitialStats(classId: ClassId = 'knight'): PlayerStats {
  const maxHp = CLASS_DEFS[classId].maxHp;
  return {
    level: 1,
    xp: 0,
    xpToNext: xpThresholdForLevel(1),
    hp: maxHp,
    maxHp,
    coins: 0,
    kills: 0,
    score: 0,
    upgrades: {},
  };
}

export function xpThresholdForLevel(level: number): number {
  const safeLevel = Math.max(1, Math.floor(level));
  return Math.round(45 + (safeLevel - 1) * 32 + Math.pow(safeLevel - 1, 1.35) * 10);
}

export function addXp(
  stats: PlayerStats,
  amount: number
): { next: PlayerStats; leveledUp: boolean } {
  let xp = stats.xp + Math.max(0, Math.floor(amount));
  let level = stats.level;
  let xpToNext = stats.xpToNext;
  let leveledUp = false;

  if (xp >= xpToNext) {
    xp -= xpToNext;
    level += 1;
    xpToNext = xpThresholdForLevel(level);
    leveledUp = true;
  }

  return {
    next: { ...stats, xp, level, xpToNext },
    leveledUp,
  };
}

export function rollUpgradeChoices(
  currentUpgrades: Partial<Record<UpgradeId, number>>,
  rng: () => number = Math.random,
  count = 3,
  classId?: ClassId,
  currentMaxHp?: number,
  excludeIds?: ReadonlySet<UpgradeId>,
  modifier: RunModifierId = 'standard'
): UpgradeDef[] {
  const heartCapped =
    classId !== undefined &&
    currentMaxHp !== undefined &&
    currentMaxHp >= applyModifierMaxHp(CLASS_DEFS[classId].maxHpCap, modifier);

  const eligible = UPGRADE_POOL.filter((u) => {
    if (u.id === 'max_heart' && heartCapped) return false;
    return (currentUpgrades[u.id] ?? 0) < u.maxLevel;
  });
  const fallbackPool = UPGRADE_POOL.filter((u) => !(u.id === 'max_heart' && heartCapped));
  const preferredEligible =
    excludeIds && excludeIds.size > 0
      ? eligible.filter((u) => !excludeIds.has(u.id))
      : eligible;
  const preferredFallback =
    excludeIds && excludeIds.size > 0
      ? fallbackPool.filter((u) => !excludeIds.has(u.id))
      : fallbackPool;

  const pickFrom = (source: UpgradeDef[], pickedIds: Set<UpgradeId>, picks: UpgradeDef[]) => {
    const pool = source.filter((u) => !pickedIds.has(u.id));
    while (picks.length < count && pool.length > 0) {
      const idx = Math.floor(rng() * pool.length);
      const clampedIdx = Math.max(0, Math.min(pool.length - 1, idx));
      const next = pool.splice(clampedIdx, 1)[0];
      picks.push(next);
      pickedIds.add(next.id);
    }
  };

  const picks: UpgradeDef[] = [];
  const pickedIds = new Set<UpgradeId>();
  pickFrom(preferredEligible, pickedIds, picks);
  pickFrom(eligible, pickedIds, picks);
  pickFrom(preferredFallback, pickedIds, picks);
  pickFrom(fallbackPool, pickedIds, picks);
  return picks;
}

export function applyUpgrade(
  stats: PlayerStats,
  id: UpgradeId,
  classId: ClassId = 'knight'
): PlayerStats {
  const prevLvl = stats.upgrades[id] ?? 0;
  const nextUpgrades = { ...stats.upgrades, [id]: prevLvl + 1 };
  let maxHp = stats.maxHp;
  let hp = stats.hp;

  if (id === 'max_heart') {
    const cap = CLASS_DEFS[classId].maxHpCap;
    maxHp = Math.min(cap, maxHp + 2);
    hp = Math.min(maxHp, hp + 2);
  }

  return {
    ...stats,
    maxHp,
    hp,
    upgrades: nextUpgrades,
  };
}

export function resolveProjectileAngles(
  baseAngle: number,
  twinSlashLevel: number,
  bonusShots = 0,
  maxProjectiles = MAX_PLAYER_PROJECTILES
): number[] {
  const level = Math.max(0, Math.floor(twinSlashLevel));
  const extra = Math.max(0, Math.floor(bonusShots));
  const cap = Math.max(1, Math.floor(maxProjectiles));
  const total = Math.min(cap, 1 + Math.min(2, level) + extra);
  if (total <= 1) return [baseAngle];
  if (total === 2) return [baseAngle - 0.11, baseAngle + 0.11];
  if (total === 3) return [baseAngle, baseAngle - 0.22, baseAngle + 0.22];
  if (total === 4) return [baseAngle - 0.28, baseAngle - 0.095, baseAngle + 0.095, baseAngle + 0.28];
  return Array.from({ length: total }, (_, i) => baseAngle - 0.36 + (0.72 * i) / (total - 1));
}

export function computeDerivedCombat(
  upgrades: Partial<Record<UpgradeId, number>>,
  classId: ClassId = 'knight',
  activePowerUp: PowerUpId | null = null,
  activeCurses: readonly CurseId[] = [],
  modifier: RunModifierId = 'standard',
  relicDamage = 1,
  weapon?: WeaponId
) {
  const cls = getHeroDef(classId, weapon);
  const swift = upgrades.swift_boots ?? 0;
  const edge = upgrades.iron_edge ?? 0;
  const dash = upgrades.quick_dash ?? 0;
  const twin = upgrades.twin_slash ?? 0;
  const flame = upgrades.flame_trail ?? 0;
  const vamp = upgrades.vampiric_blade ?? 0;
  const lightning = upgrades.chain_lightning ?? 0;
  const searing = upgrades.searing_brand ?? 0;
  const frostbite = upgrades.frostbite ?? 0;
  const wrath = upgrades.wrath ?? 0;
  const ricochet = upgrades.ricochet ?? 0;
  const frostNova = upgrades.frost_nova ?? 0;
  const comboGuard = upgrades.combo_guard ?? 0;
  const echoDash = upgrades.echo_dash ?? 0;
  const greed = upgrades.gilded_greed ?? 0;

  const isFury = activePowerUp === 'fury';
  const isHaste = activePowerUp === 'haste';
  const isOvercharge = activePowerUp === 'overcharge';
  const isFrost = activePowerUp === 'frost';
  const isWrath = activePowerUp === 'wrath';

  const hasBloodPact = activeCurses.includes('blood_pact');
  const hasEmberTithe = activeCurses.includes('ember_tithe');
  const hasGildedGamble = activeCurses.includes('gilded_gamble');
  const hasHeavyHand = activeCurses.includes('heavy_hand');

  const baseMoveSpeed = HERO_WALK_SPEED * cls.speedMult * (1 + swift * 0.16) * (hasHeavyHand ? 0.88 : 1);
  const moveSpeed = isHaste ? baseMoveSpeed * 1.2 : baseMoveSpeed;

  const damageMult =
    (1 + edge * 0.22) *
    (hasBloodPact ? 1.3 : 1) *
    (modifier === 'glass_cannon' ? 2 : 1) *
    relicDamage;
  const slashDamage = Math.round(cls.baseDamage * damageMult * (isFury ? 1.45 : 1));
  // Special moves and skills are the hero's own, whatever the weapon
  const heroDamage = Math.round(CLASS_DEFS[classId].baseDamage * damageMult * (isFury ? 1.45 : 1));

  const baseRadius = cls.slashRadius + edge * (cls.dualArc ? 2 : 3) + (hasHeavyHand ? 6 : 0);
  const slashRadius = isOvercharge ? baseRadius + 8 : baseRadius;

  const baseCooldown = Math.max(
    cls.id === 'rogue' ? 0.13 : 0.19,
    (cls.attackCooldown - swift * 0.015) * (hasEmberTithe ? 0.78 : 1)
  );
  const minHasteCooldown = cls.id === 'rogue' ? 0.09 : 0.13;
  const slashCooldown = isHaste
    ? Math.max(minHasteCooldown, baseCooldown * 0.62)
    : baseCooldown;

  const slashHalfArc = isOvercharge
    ? Math.min(Math.PI * 0.78, (cls.slashHalfArc ?? Math.PI * 0.48) + 0.2)
    : cls.slashHalfArc ?? Math.PI * 0.48;

  const slashColor = activePowerUp
    ? POWERUP_DEFS[activePowerUp].accent
    : cls.slashColor;

  const burnLevel = searing + (cls.burnLevel ?? 0) + (isFury ? 2 : 0) + (hasEmberTithe ? 1 : 0);
  const frostLevel = frostbite + (isFrost ? 2 : 0);

  const critChance = Math.min(
    0.85,
    wrath * 0.14 + (isWrath ? 0.45 : 0) + (activeCurses.includes('open_wound') ? 0.25 : 0)
  );
  const critMultiplier = Math.max(
    wrath > 0 ? 1.65 + wrath * 0.15 : 1.5,
    isWrath ? 2.0 : 0
  );

  return {
    moveSpeed,
    slashDamage,
    heroDamage,
    breaksShields: Boolean(cls.breaksShields),
    dashStrikeMult: cls.dashStrikeMult ?? 1,
    slashRadius,
    slashHalfArc,
    dualArc: Boolean(cls.dualArc),
    slashCooldown,
    dashCooldown: Math.max(
      0.34,
      0.92 * cls.dashCooldownMult * Math.pow(0.75, dash) * (1 - swift * 0.06) * (activeCurses.includes('bound_fury') ? 1.4 : 1)
    ),
    dashInvuln: 0.24 + dash * 0.06,
    twinSlashLevel: twin,
    flameTrailLevel: flame,
    vampEveryKills: modifier === 'no_hearts' ? 0 : vamp > 0 ? Math.max(3, 7 - vamp) : 0,
    lightningLevel: lightning,
    lightningDamage: lightning > 0 ? 8 + lightning * 6 : 0,
    attackStyle: cls.attackStyle,
    slashColor,
    projectileStyle: cls.projectileStyle ?? 'arrow',
    projectileSpeed: (cls.projectileSpeed ?? 180) * (1 + swift * 0.05) * (isHaste ? 1.12 : 1),
    projectilePierce:
      (cls.projectilePierce ?? 0) +
      (edge >= 2 && cls.id === 'mage' ? 1 : 0) +
      (hasHeavyHand ? 1 : 0) +
      (isOvercharge ? 1 : 0),
    projectileLife: cls.projectileLife ?? 1.5,
    bonusProjectiles: (cls.extraShots ?? 0) + (isOvercharge ? 1 : 0),
    maxProjectiles: (cls.extraShots ?? 0) + (isOvercharge ? OVERCHARGE_MAX_PROJECTILES : MAX_PLAYER_PROJECTILES),
    projectileDropStartDist: cls.projectileDropStartDist ?? 0,
    projectileMaxDist: cls.projectileMaxDist ?? 0,
    knockback: cls.knockback * (isFury ? 1.28 : 1),
    burnLevel,
    frostLevel,
    frostDuration: isFrost
      ? ENEMY_FROST_DURATION
      : frostbite > 0
        ? 1.8 + frostbite * 0.4
        : 0,
    frostSlowFactor: isFrost
      ? ENEMY_FROST_SLOW_FACTOR
      : frostbite > 0
        ? Math.max(0.48, 0.74 - frostbite * 0.08)
        : 1,
    critChance,
    critMultiplier,
    ricochetLevel: ricochet,
    ricochetBounces: ricochet,
    frostNovaLevel: frostNova,
    frostNovaRadius: frostNova > 0 ? 30 + frostNova * 6 : 0,
    frostNovaDamage: frostNova > 0 ? 10 + frostNova * 6 : 0,
    comboGuardMax: comboGuard,
    echoDashLevel: echoDash,
    echoDashDamage: echoDash > 0 ? Math.max(8, Math.round(slashDamage * (0.75 + echoDash * 0.25))) : 0,
    greedLevel: greed,
    coinValueMult: (1 + greed * 0.35) * (hasGildedGamble ? 2 : 1),
    magnetBonus: greed * 22,
    activePowerUp,
  };
}

export interface ResolvedAttackHit {
  damage: number;
  isCrit: boolean;
  applyBurn: boolean;
  burnTickDamage: number;
  burnDuration: number;
  applyFrost: boolean;
  frostDuration: number;
  frostSlowFactor: number;
}

export function resolveAttackHit(
  derived: ReturnType<typeof computeDerivedCombat>,
  wave: number,
  isBoss = false,
  rng: () => number = Math.random
): ResolvedAttackHit {
  const isCrit = derived.critChance > 0 && rng() < derived.critChance;
  const damage = Math.max(
    1,
    Math.round(derived.slashDamage * (isCrit ? derived.critMultiplier : 1))
  );
  const waveScale = 1 + (Math.max(1, wave) - 1) * 0.08;
  const applyBurn = derived.burnLevel > 0;
  const burnTickDamage = applyBurn
    ? Math.max(2, Math.round((3 + derived.burnLevel * 2.5) * waveScale))
    : 0;
  const applyFrost = derived.frostLevel > 0;
  const frostDuration = applyFrost
    ? isBoss
      ? Math.min(BOSS_FROST_DURATION, derived.frostDuration * 0.5)
      : derived.frostDuration
    : 0;
  const frostSlowFactor = applyFrost
    ? isBoss
      ? Math.max(BOSS_FROST_SLOW_FACTOR, derived.frostSlowFactor)
      : derived.frostSlowFactor
    : 1;

  return {
    damage,
    isCrit,
    applyBurn,
    burnTickDamage,
    burnDuration: applyBurn ? ENEMY_BURN_DURATION : 0,
    applyFrost,
    frostDuration,
    frostSlowFactor,
  };
}

export interface SpawnModifier {
  isElite: boolean;
  isChampion: boolean;
}

export interface WavePlan {
  wave: number;
  isBossWave: boolean;
  spawns: EnemyKind[];
  spawnModifiers: SpawnModifier[];
  hpScale: number;
  speedScale: number;
}

export function computeEnemyHpScale(
  wave: number,
  playerLevel = 1,
  isBoss = false
): number {
  const w = Math.max(1, Math.floor(wave));
  const lvl = Math.max(1, Math.floor(playerLevel));
  const waveScale = 1 + (w - 1) * 0.11;
  const levelScale = 1 + (lvl - 1) * 0.05;
  const bossBonus = isBoss
    ? (1 + (lvl - 1) * 0.04) * (w <= FIRST_BOSS_WAVE ? FIRST_BOSS_HP_MULT : 1)
    : 1;
  return waveScale * levelScale * bossBonus;
}

/** Up to this wave no hit takes more than half a heart, so a newcomer has time to learn. */
const LAST_SOFT_HIT_WAVE = 7;
const FIRST_BOSS_WAVE = 5;
/** Half hearts given back after each cleared wave, up to and including this wave. */
const WAVE_HEAL = 1;
const LAST_HEAL_WAVE = 9;
const FIRST_BOSS_HP_MULT = 0.75;
const FIRST_VOLATILE_WAVE = 3;
const FIRST_SHIELDBEARER_WAVE = 4;
const FIRST_ELITE_WAVE = 3;
const FIRST_CHAMPION_WAVE = 9;
/** Foes start slower and are back to full pace by this wave. */
const FULL_SPEED_WAVE = 7;
const OPENING_SPEED = 0.8;

/** How many foes may be up at once. Grows with the waves so a newcomer is not swarmed. */
export function getMaxFoesAlive(wave: number, limit: number): number {
  return Math.min(limit, 2 + Math.max(1, Math.floor(wave)));
}

/** Healing for clearing a wave: a breather early on, plus the Battle Mend upgrade. */
export function getWaveClearHeal(wave: number, battleMend: number): number {
  return battleMend + (wave <= LAST_HEAL_WAVE ? WAVE_HEAL : 0);
}

/** Pause between two arrivals. */
export function getSpawnInterval(wave: number, base: number): number {
  const opening = Math.max(0, FULL_SPEED_WAVE - wave) * 0.12;
  return Math.max(base - 0.45, base - wave * 0.04) + opening;
}

export function buildWavePlan(
  wave: number,
  playerLevel = 1,
  modifier: RunModifierId = 'standard',
  biome?: BiomeId
): WavePlan {
  const w = Math.max(1, Math.floor(wave));
  const isBossWave = modifier === 'boss_rush' ? true : w % 5 === 0;
  const spawns: EnemyKind[] = [];
  const spawnModifiers: SpawnModifier[] = [];
  const hpScale = computeEnemyHpScale(w, playerLevel, false) * getModifierEnemyHpMult(modifier);
  const opening = Math.min(1, (w - 1) / (FULL_SPEED_WAVE - 1));
  const rawSpeedScale =
    Math.min(1.55, 1 + (w - 1) * 0.045) * (OPENING_SPEED + (1 - OPENING_SPEED) * opening);
  const speedScale = modifier === 'fast_waves' ? Math.min(1.85, rawSpeedScale * 1.22) : rawSpeedScale;

  if (isBossWave) {
    spawns.push('boss');
    spawnModifiers.push({ isElite: false, isChampion: false });
    const escorts =
      modifier === 'boss_rush'
        ? Math.min(2, 1 + Math.floor(w / 4))
        : Math.min(4, 1 + Math.floor(w / 5));
    for (let i = 0; i < escorts; i++) {
      spawns.push(
        w >= 3 && i === 1 ? 'volatile' : i % 2 === 0 ? 'skeleton' : 'bat'
      );
      spawnModifiers.push({
        isElite: modifier === 'hyper_gold' || (w >= 10 && i === 0),
        isChampion: false,
      });
    }
    return { wave: w, isBossWave, spawns, spawnModifiers, hpScale, speedScale };
  }

  const baseCount = Math.min(14, 3 + Math.floor(w * 0.95));
  const totalCount = modifier === 'fast_waves' ? Math.min(16, baseCount + 1) : baseCount;
  for (let i = 0; i < totalCount; i++) {
    if (w === 1) {
      spawns.push(i === totalCount - 1 ? 'bat' : 'slime');
    } else if (w === 2) {
      spawns.push(i % 3 === 0 ? 'skeleton' : i % 3 === 1 ? 'bat' : 'slime');
    } else {
      const mod = (i + w) % 7;
      if (mod === 0 || mod === 1) spawns.push('slime');
      else if (mod === 2) spawns.push('skeleton');
      else if (mod === 3) spawns.push('bat');
      else if (mod === 4) spawns.push(w >= FIRST_SHIELDBEARER_WAVE ? 'shieldbearer' : 'skeleton');
      else if (mod === 5) spawns.push(w >= FIRST_VOLATILE_WAVE ? 'volatile' : 'slime');
      else spawns.push(i % 2 === 0 ? 'slime' : 'skeleton');
    }
    spawnModifiers.push({ isElite: false, isChampion: false });
  }

  if (biome) addBiomeFoes(spawns, w, BIOME_FOES[biome]);
  addDeepFoes(spawns, w);

  // Promote elite variants after the first waves, plus periodic mini-boss Champions
  if (w >= FIRST_ELITE_WAVE || modifier === 'hyper_gold') {
    const bonusElites = modifier === 'hyper_gold' ? 2 : 0;
    const eliteQuota = Math.min(
      Math.max(1, Math.floor(totalCount / 2) + bonusElites),
      1 + Math.floor(Math.max(0, w - FIRST_ELITE_WAVE) / 2) + bonusElites
    );
    const hasChampion = w >= FIRST_CHAMPION_WAVE && (w % 3 === 0 || w % 5 === 4);
    for (let i = 0; i < eliteQuota; i++) {
      const idx =
        i * 2 < totalCount
          ? totalCount - 1 - i * 2
          : Math.max(0, totalCount - 1 - (i - Math.ceil(totalCount / 2)) * 2 - 1);
      if (idx >= 0 && spawnModifiers[idx]) {
        const isChamp = hasChampion && i === 0;
        spawnModifiers[idx] = { isElite: true, isChampion: isChamp };
      }
    }
  }

  return { wave: w, isBossWave, spawns, spawnModifiers, hpScale, speedScale };
}

export type BiomeFoeKind = 'cinderToad' | 'tombShade' | 'sporecap' | 'rimeRam';

/** The one enemy that only lives in each area. */
export const BIOME_FOES: Record<BiomeId, BiomeFoeKind> = {
  crypt: 'tombShade',
  magma: 'cinderToad',
  moss: 'sporecap',
  frost: 'rimeRam',
};

export function isBiomeFoe(kind: EnemyKind): kind is BiomeFoeKind {
  return (Object.values(BIOME_FOES) as EnemyKind[]).includes(kind);
}

/** Swaps a few Bone Throwers (then slimes) for the area's own enemy. */
function addBiomeFoes(spawns: EnemyKind[], wave: number, foe: BiomeFoeKind): void {
  if (wave < 2) return;
  let remaining = wave < 5 ? 1 : wave < 10 ? 2 : 3;
  for (const replaced of ['skeleton', 'slime'] as const) {
    for (let i = 0; i < spawns.length && remaining > 0; i++) {
      if (spawns[i] !== replaced) continue;
      spawns[i] = foe;
      remaining -= 1;
    }
  }
}

export type DeepFoeKind = 'gravebinder' | 'cryptColossus' | 'lanternWisp';

/** Late-game enemies that turn up in every area. */
export const DEEP_FOES: readonly DeepFoeKind[] = ['gravebinder', 'cryptColossus', 'lanternWisp'];
export const DEEP_FOE_WAVE = 10;

export function isDeepFoe(kind: EnemyKind): kind is DeepFoeKind {
  return (DEEP_FOES as readonly EnemyKind[]).includes(kind);
}

/** Swaps slimes, then bats and Shieldbearers, for deep foes. More of them the deeper you go. */
function addDeepFoes(spawns: EnemyKind[], wave: number): void {
  if (wave < DEEP_FOE_WAVE) return;
  const count = wave < 14 ? 2 : wave < 20 ? 3 : 4;
  let added = 0;
  for (const replaced of ['slime', 'bat', 'shieldbearer'] as const) {
    for (let i = 0; i < spawns.length && added < count; i++) {
      if (spawns[i] !== replaced) continue;
      spawns[i] = DEEP_FOES[(wave + added) % DEEP_FOES.length];
      added += 1;
    }
  }
}

export function shouldSlimeSplit(kind: EnemyKind, wave: number): boolean {
  return kind === 'slime' && wave >= 2;
}

export function getEnemyBaseStats(kind: EnemyKind, hpScale = 1, speedScale = 1) {
  switch (kind) {
    case 'slime':
      return {
        hp: Math.round(32 * hpScale),
        speed: 26 * speedScale,
        radius: 6,
        xp: 14,
        coins: 1,
        score: 50,
        damage: 1,
      };
    case 'miniSlime':
      return {
        hp: Math.round(18 * hpScale),
        speed: 36 * speedScale,
        radius: 4,
        xp: 8,
        coins: 1,
        score: 30,
        damage: 1,
      };
    case 'skeleton':
      return {
        hp: Math.round(40 * hpScale),
        speed: 22 * speedScale,
        radius: 6,
        xp: 20,
        coins: 2,
        score: 80,
        damage: 1,
      };
    case 'bat':
      return {
        hp: Math.round(26 * hpScale),
        speed: 44 * speedScale,
        radius: 5,
        xp: 18,
        coins: 1,
        score: 70,
        damage: 1,
      };
    case 'shieldbearer':
      return {
        hp: Math.round(56 * hpScale),
        speed: 20 * speedScale,
        radius: 6,
        xp: 28,
        coins: 3,
        score: 115,
        damage: 1,
      };
    case 'volatile':
      return {
        hp: Math.round(24 * hpScale),
        speed: 38 * speedScale,
        radius: 6,
        xp: 22,
        coins: 2,
        score: 95,
        damage: 2,
      };
    case 'cinderToad':
      return {
        hp: Math.round(44 * hpScale),
        speed: 24 * speedScale,
        radius: 6,
        xp: 26,
        coins: 3,
        score: 105,
        damage: 1,
      };
    case 'tombShade':
      return {
        hp: Math.round(32 * hpScale),
        speed: 26 * speedScale,
        radius: 5,
        xp: 24,
        coins: 3,
        score: 100,
        damage: 1,
      };
    case 'sporecap':
      return {
        hp: Math.round(46 * hpScale),
        speed: 20 * speedScale,
        radius: 6,
        xp: 26,
        coins: 3,
        score: 105,
        damage: 1,
      };
    case 'rimeRam':
      return {
        hp: Math.round(58 * hpScale),
        speed: 24 * speedScale,
        radius: 7,
        xp: 28,
        coins: 3,
        score: 115,
        damage: 1,
      };
    case 'mirrorShade':
      return {
        hp: Math.round(235 * hpScale),
        speed: 46 * Math.min(1.25, speedScale),
        radius: 6,
        // Its reward is the upgrade at the end of the room
        xp: 0,
        coins: 0,
        score: 260,
        damage: 1,
      };
    case 'gravebinder':
      return {
        hp: Math.round(46 * hpScale),
        speed: 20 * speedScale,
        radius: 6,
        xp: 34,
        coins: 4,
        score: 140,
        damage: 1,
      };
    case 'cryptColossus':
      return {
        hp: Math.round(78 * hpScale),
        speed: 16 * speedScale,
        radius: 8,
        xp: 40,
        coins: 5,
        score: 170,
        damage: 1,
      };
    case 'lanternWisp':
      return {
        hp: Math.round(34 * hpScale),
        speed: 26 * speedScale,
        radius: 5,
        xp: 30,
        coins: 4,
        score: 130,
        damage: 1,
      };
    case 'boss':
      return {
        hp: Math.round(310 * hpScale),
        speed: 28 * Math.min(1.28, speedScale),
        radius: 10,
        xp: 120,
        coins: 12,
        score: 550,
        damage: 2,
      };
  }
}

export function applyEliteModifiers<
  T extends {
    hp: number;
    speed: number;
    radius: number;
    xp: number;
    coins: number;
    score: number;
    damage: number;
  },
>(base: T, isElite = false, isChampion = false): T {
  if (!isElite && !isChampion) return base;
  if (isChampion) {
    return {
      ...base,
      hp: Math.round(base.hp * 3.6),
      speed: base.speed * 1.28,
      radius: base.radius + 2,
      xp: Math.round(base.xp * 3.6),
      coins: Math.round(base.coins * 3),
      score: Math.round(base.score * 4),
      damage: base.damage + 1,
    };
  }
  return {
    ...base,
    hp: Math.round(base.hp * 2.3),
    speed: base.speed * 1.22,
    radius: base.radius + 1,
    xp: Math.round(base.xp * 2.4),
    coins: Math.round(base.coins * 2),
    score: Math.round(base.score * 2.5),
    damage: base.damage + 1,
  };
}

export function normalizeVector(dx: number, dy: number): Vec2 {
  const len = Math.hypot(dx, dy);
  if (len <= 0.0001) return { x: 0, y: 0 };
  return { x: dx / len, y: dy / len };
}

export function clampEntityToRoom(x: number, y: number, radius: number): Vec2 {
  return {
    x: Math.max(ROOM_LEFT + radius, Math.min(ROOM_RIGHT - radius, x)),
    y: Math.max(ROOM_TOP + radius, Math.min(ROOM_BOTTOM - radius, y)),
  };
}

export function resolveCircleRect(
  cx: number,
  cy: number,
  radius: number,
  rect: Rect
): Vec2 {
  const closestX = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
  const closestY = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
  const dx = cx - closestX;
  const dy = cy - closestY;
  const distSq = dx * dx + dy * dy;

  if (distSq >= radius * radius) {
    return { x: cx, y: cy };
  }

  if (distSq > 0.0001) {
    const dist = Math.sqrt(distSq);
    const push = radius - dist;
    return { x: cx + (dx / dist) * push, y: cy + (dy / dist) * push };
  }

  // Center inside rect: push out along shallowest axis
  const leftPen = Math.abs(cx - rect.x);
  const rightPen = Math.abs(rect.x + rect.w - cx);
  const topPen = Math.abs(cy - rect.y);
  const bottomPen = Math.abs(rect.y + rect.h - cy);
  const minPen = Math.min(leftPen, rightPen, topPen, bottomPen);

  if (minPen === leftPen) return { x: rect.x - radius, y: cy };
  if (minPen === rightPen) return { x: rect.x + rect.w + radius, y: cy };
  if (minPen === topPen) return { x: cx, y: rect.y - radius };
  return { x: cx, y: rect.y + rect.h + radius };
}

export function resolveWorldObstacles(
  x: number,
  y: number,
  radius: number,
  obstacles: readonly Rect[]
): Vec2 {
  let rx = x;
  let ry = y;
  for (let i = 0; i < obstacles.length; i++) {
    const pushed = resolveCircleRect(rx, ry, radius, obstacles[i]);
    rx = pushed.x;
    ry = pushed.y;
  }
  return clampEntityToRoom(rx, ry, radius);
}

export function isPointInSlashArc(
  originX: number,
  originY: number,
  facingAngle: number,
  targetX: number,
  targetY: number,
  targetRadius: number,
  slashRadius: number,
  halfArcRad = Math.PI * 0.44
): boolean {
  const dx = targetX - originX;
  const dy = targetY - originY;
  const dist = Math.hypot(dx, dy);
  if (dist > slashRadius + targetRadius) return false;
  if (dist <= targetRadius + 4) return true;

  const angleToTarget = Math.atan2(dy, dx);
  let diff = angleToTarget - facingAngle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return Math.abs(diff) <= halfArcRad;
}

export interface MeleeStrikeSpec {
  x: number;
  y: number;
  angle: number;
  halfArc: number;
  sweep: number;
  handIndex: number;
}

/**
 * Generates per-hand strike geometry for melee attacks.
 * Rogue swings two angled mini dagger arcs (left & right hand),
 * while Knight swings a single broad crescent arc.
 */
export function getMeleeStrikeSpecs(
  originX: number,
  originY: number,
  facingAngle: number,
  classId: ClassId,
  weapon?: WeaponId
): MeleeStrikeSpec[] {
  const cls = getHeroDef(classId, weapon);
  if (cls.dualArc) {
    const perpX = -Math.sin(facingAngle);
    const perpY = Math.cos(facingAngle);
    const fwdX = Math.cos(facingAngle);
    const fwdY = Math.sin(facingAngle);
    return [
      {
        x: originX + perpX * ROGUE_DAGGER_HAND_OFFSET + fwdX * 2,
        y: originY + perpY * ROGUE_DAGGER_HAND_OFFSET + fwdY * 2,
        angle: facingAngle + ROGUE_DAGGER_SPREAD,
        halfArc: ROGUE_DAGGER_HALF_ARC,
        sweep: Math.PI * 0.52,
        handIndex: 0,
      },
      {
        x: originX - perpX * ROGUE_DAGGER_HAND_OFFSET + fwdX * 2,
        y: originY - perpY * ROGUE_DAGGER_HAND_OFFSET + fwdY * 2,
        angle: facingAngle - ROGUE_DAGGER_SPREAD,
        halfArc: ROGUE_DAGGER_HALF_ARC,
        sweep: Math.PI * 0.52,
        handIndex: 1,
      },
    ];
  }

  return [
    {
      x: originX,
      y: originY,
      angle: facingAngle,
      halfArc: cls.slashHalfArc ?? Math.PI * 0.48,
      sweep: Math.PI * 0.88,
      handIndex: 0,
    },
  ];
}

export interface ScheduledMeleeStrike {
  timer: number;
  angleOffset: number;
  color: string;
  damage: number;
  handIndex: number;
}

/**
 * Schedules staggered hand swings for Rogue and delayed rear/echo
 * follow-ups for melee Twin Slash upgrades.
 */
export function buildMeleeSlashSchedule(
  classId: ClassId,
  twinSlashLevel: number,
  slashColor: string,
  goldColor: string,
  damage: number,
  weapon?: WeaponId
): ScheduledMeleeStrike[] {
  const isDual = Boolean(getHeroDef(classId, weapon).dualArc);
  const delayed: ScheduledMeleeStrike[] = [];

  if (isDual) {
    delayed.push({
      timer: ROGUE_HAND_DELAY,
      angleOffset: 0,
      color: slashColor,
      damage,
      handIndex: 1,
    });
  }

  if (twinSlashLevel >= 1) {
    delayed.push({
      timer: TWIN_SLASH_DELAY,
      angleOffset: Math.PI,
      color: goldColor,
      damage,
      handIndex: 0,
    });
    if (isDual) {
      delayed.push({
        timer: TWIN_SLASH_DELAY + ROGUE_HAND_DELAY,
        angleOffset: Math.PI,
        color: goldColor,
        damage,
        handIndex: 1,
      });
    }
  }

  if (twinSlashLevel >= 2) {
    delayed.push({
      timer: TWIN_SLASH_DELAY * 2,
      angleOffset: 0,
      color: goldColor,
      damage,
      handIndex: 0,
    });
    if (isDual) {
      delayed.push({
        timer: TWIN_SLASH_DELAY * 2 + ROGUE_HAND_DELAY,
        angleOffset: 0,
        color: goldColor,
        damage,
        handIndex: 1,
      });
    }
  }

  return delayed;
}

export interface ArrowBallisticsInput {
  x: number;
  y: number;
  vx: number;
  vy: number;
  dist: number;
  drop: number;
  dropVy: number;
  angle: number;
  dropStartDist: number;
  maxDist: number;
}

export interface ArrowBallisticsOutput {
  x: number;
  y: number;
  vx: number;
  vy: number;
  dist: number;
  drop: number;
  dropVy: number;
  angle: number;
  landed: boolean;
}

/**
 * Advances archer arrow flight: travels flat until dropStartDist,
 * then gently slows and arcs downward to the floor before maxDist.
 */
export function stepArrowBallistics(
  state: ArrowBallisticsInput,
  dt: number
): ArrowBallisticsOutput {
  const stepDist = Math.hypot(state.vx * dt, state.vy * dt);
  const nextDist = state.dist + stepDist;
  let vx = state.vx;
  let vy = state.vy;
  let drop = state.drop;
  let dropVy = state.dropVy;
  let angle = state.angle;

  if (nextDist >= state.dropStartDist) {
    const drag = Math.pow(0.28, dt);
    vx *= drag;
    vy *= drag;
    dropVy += ARROW_DROP_GRAVITY * dt;
    drop += dropVy * dt;
    // Slightly tilt arrow nose downward as it drops toward the crypt floor
    const dirX = Math.cos(state.angle) >= 0 ? 1 : -1;
    angle = state.angle + dirX * Math.min(0.42, drop * 0.032) * Math.min(1, dt * 8);
  }

  const nextX = state.x + vx * dt;
  const nextY = state.y + vy * dt;
  const landed = nextDist >= state.maxDist || drop >= ARROW_MAX_DROP;

  return {
    x: nextX,
    y: nextY,
    vx,
    vy,
    dist: nextDist,
    drop: Math.min(ARROW_MAX_DROP, drop),
    dropVy,
    angle,
    landed,
  };
}

export type BoomerangPhase = 'out' | 'return';

export interface BoomerangBoneInput {
  x: number;
  y: number;
  vx: number;
  vy: number;
  outboundDirX: number;
  outboundDirY: number;
  baseSpeed: number;
  dist: number;
  maxDist: number;
  phase: BoomerangPhase;
  spinAngle: number;
}

export interface BoomerangBoneOutput {
  x: number;
  y: number;
  vx: number;
  vy: number;
  dist: number;
  phase: BoomerangPhase;
  spinAngle: number;
  turnedAround: boolean;
  caught: boolean;
}

/**
 * Advances a skeleton's thrown boomerang bone:
 * - Outbound: travels along outboundDir while decelerating into a brief apex hang at maxDist.
 * - Return: accelerates toward the target point (live thrower or launch origin) until caught.
 */
export function stepBoomerangBone(
  state: BoomerangBoneInput,
  targetX: number,
  targetY: number,
  dt: number
): BoomerangBoneOutput {
  const spinAngle = state.spinAngle + BONE_BOOMERANG_SPIN_RATE * dt;
  const maxDist = Math.max(16, state.maxDist);

  if (state.phase === 'out') {
    const progress = Math.min(1, Math.max(0, state.dist / maxDist));
    const speedMult = Math.max(0.24, Math.cos(progress * Math.PI * 0.48));
    const speed = state.baseSpeed * speedMult;
    const vx = state.outboundDirX * speed;
    const vy = state.outboundDirY * speed;
    const stepDist = speed * dt;
    const nextDist = state.dist + stepDist;
    const x = state.x + vx * dt;
    const y = state.y + vy * dt;
    const turnedAround = nextDist >= maxDist;
    return {
      x,
      y,
      vx,
      vy,
      dist: nextDist,
      phase: turnedAround ? 'return' : 'out',
      spinAngle,
      turnedAround,
      caught: false,
    };
  }

  const dx = targetX - state.x;
  const dy = targetY - state.y;
  const distToTarget = Math.hypot(dx, dy);
  if (distToTarget <= BONE_BOOMERANG_CATCH_RADIUS) {
    return {
      x: targetX,
      y: targetY,
      vx: 0,
      vy: 0,
      dist: state.dist,
      phase: 'return',
      spinAngle,
      turnedAround: false,
      caught: true,
    };
  }

  const prevSpeed = Math.hypot(state.vx, state.vy);
  const maxReturnSpeed = state.baseSpeed * 1.18;
  const nextSpeed = Math.min(
    maxReturnSpeed,
    Math.max(state.baseSpeed * 0.34, prevSpeed + state.baseSpeed * 2.4 * dt)
  );
  const inv = 1 / distToTarget;
  const vx = dx * inv * nextSpeed;
  const vy = dy * inv * nextSpeed;
  const stepDist = nextSpeed * dt;
  if (stepDist >= distToTarget - BONE_BOOMERANG_CATCH_RADIUS * 0.5) {
    return {
      x: targetX,
      y: targetY,
      vx,
      vy,
      dist: state.dist + distToTarget,
      phase: 'return',
      spinAngle,
      turnedAround: false,
      caught: true,
    };
  }

  return {
    x: state.x + vx * dt,
    y: state.y + vy * dt,
    vx,
    vy,
    dist: state.dist + stepDist,
    phase: 'return',
    spinAngle,
    turnedAround: false,
    caught: false,
  };
}

export function isSpikePhaseDangerous(phase: number): 'off' | 'warn' | 'on' {
  // 4.2s full cycle: 0..2.2 off, 2.2..3.1 warn telegraph, 3.1..4.2 active spikes
  const t = ((phase % 4.2) + 4.2) % 4.2;
  if (t < 2.2) return 'off';
  if (t < 3.1) return 'warn';
  return 'on';
}

export function isPointInLavaPool(x: number, y: number, pool: LavaPoolDef): boolean {
  if (pool.phase !== 'active') return false;
  return x > pool.x + 2 && x < pool.x + 14 && y > pool.y + 2 && y < pool.y + 14;
}

export function getLavaEnemyBurnDamage(wave: number): number {
  return Math.round(6 * (1 + (Math.max(1, wave) - 1) * 0.08));
}

export function findRandomLavaEruptionSpot(
  playerPositions: readonly Vec2[],
  pillars: readonly Rect[],
  spikes: readonly Vec2[],
  props: readonly Rect[],
  existingLava: readonly LavaPoolDef[],
  rng: () => number = Math.random,
  shapeId: RoomShapeId = 'hall'
): Vec2 | null {
  if (existingLava.length >= MAX_LAVA_POOLS) return null;

  const candidates: Vec2[] = [];
  for (let row = 1; row <= ROOM_GRID_ROWS - 2; row++) {
    for (let col = 1; col <= ROOM_GRID_COLS - 2; col++) {
      if (getShapeTile(shapeId, col, row) !== 'floor') continue;
      candidates.push({ x: ROOM_LEFT + col * TILE, y: ROOM_TOP + row * TILE });
    }
  }

  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(Math.min(0.999999, Math.max(0, rng())) * (i + 1));
    const tmp = candidates[i];
    candidates[i] = candidates[j];
    candidates[j] = tmp;
  }

  for (const spot of candidates) {
    const cx = spot.x + 8;
    const cy = spot.y + 8;

    let blocked = false;
    for (const p of playerPositions) {
      if (Math.hypot(cx - p.x, cy - p.y) < 26) {
        blocked = true;
        break;
      }
    }
    if (blocked) continue;

    for (const pl of pillars) {
      if (Math.hypot(cx - (pl.x + pl.w / 2), cy - (pl.y + pl.h / 2)) < 22) {
        blocked = true;
        break;
      }
    }
    if (blocked) continue;

    for (const sp of spikes) {
      if (Math.hypot(cx - (sp.x + 8), cy - (sp.y + 8)) < 22) {
        blocked = true;
        break;
      }
    }
    if (blocked) continue;

    for (const pr of props) {
      if (Math.hypot(cx - (pr.x + pr.w / 2), cy - (pr.y + pr.h / 2)) < 20) {
        blocked = true;
        break;
      }
    }
    if (blocked) continue;

    for (const lv of existingLava) {
      if (Math.hypot(cx - (lv.x + 8), cy - (lv.y + 8)) < 20) {
        blocked = true;
        break;
      }
    }
    if (blocked) continue;

    return spot;
  }

  return null;
}

export function tickLavaPools(
  pools: readonly LavaPoolDef[],
  dt: number
): { next: LavaPoolDef[]; erupted: LavaPoolDef[]; cooled: LavaPoolDef[] } {
  const next: LavaPoolDef[] = [];
  const erupted: LavaPoolDef[] = [];
  const cooled: LavaPoolDef[] = [];

  for (const pool of pools) {
    if (pool.phase === 'telegraph') {
      const timer = pool.timer - dt;
      if (timer <= 0) {
        const active: LavaPoolDef = {
          ...pool,
          phase: 'active',
          timer: pool.permanent ? 0 : pool.activeSeconds ?? LAVA_ACTIVE_SECONDS,
        };
        next.push(active);
        erupted.push(active);
      } else {
        next.push({ ...pool, timer });
      }
    } else if (!pool.permanent) {
      const timer = pool.timer - dt;
      if (timer <= 0) {
        cooled.push(pool);
      } else {
        next.push({ ...pool, timer });
      }
    } else {
      next.push(pool);
    }
  }

  return { next, erupted, cooled };
}

// ---------------------------------------------------------------------------
// Area enemies. Solo and co-op both run them through these step functions.
// ---------------------------------------------------------------------------

export interface BiomeFoeState {
  x: number;
  y: number;
  speed: number;
  state: 'idle' | 'telegraph' | 'attack' | 'recover';
  stateTimer: number;
  cooldown: number;
  hopPhase: number;
  flashTimer: number;
  aimX: number;
  aimY: number;
  isElite?: boolean;
  /** Extra strikes (Tomb Shade) or wall bounces (Rime Ram) left in this attack. */
  chain?: number;
  /** Where a charging Rime Ram was last frame, to notice when a wall stopped it. */
  chargeFrom?: { x: number; y: number; dt: number };
}

export type FoeFx =
  | 'strike'
  | 'puff'
  | 'bounce'
  | 'crash'
  | 'phase'
  | 'raise'
  | 'mirror_cut'
  | 'mirror_quake'
  | 'stomp'
  | 'beam';

export interface FoeStep {
  moveX: number;
  moveY: number;
  startedAttack: boolean;
  fx?: FoeFx;
  /** Centre of the effect, when it is not the foe itself. */
  at?: Vec2;
}

const FOE_STILL: FoeStep = { moveX: 0, moveY: 0, startedAttack: false };

/** Counts down a rest. Returns true while the foe is still resting. */
export function restFoe(foe: BiomeFoeState, dt: number): boolean {
  if (foe.state !== 'recover') return false;
  foe.stateTimer -= dt;
  if (foe.stateTimer <= 0) foe.state = 'idle';
  return true;
}

export const SHADE_WINDUP_SECONDS = 0.9;
export const SHADE_CHAIN_WINDUP_SECONDS = 0.65;
/** The mark stops following the hero this long before the strike. */
export const SHADE_LOCK_SECONDS = 0.5;
export const SHADE_RECOVER_SECONDS = 1.1;
export const SHADE_STRIKE_RADIUS = 16;
export const SHADE_LANDING_GAP = 14;
export const SHADE_RANGE = 170;

/** Tomb Shade (crypt): fades out, then reappears on the marked spot with a slash. */
export function stepTombShade(
  foe: BiomeFoeState,
  target: Vec2,
  dt: number,
  canAttack: boolean
): FoeStep {
  foe.hopPhase += dt * 4;
  if (restFoe(foe, dt)) return FOE_STILL;
  if (foe.state === 'telegraph') {
    foe.stateTimer -= dt;
    if (foe.stateTimer > SHADE_LOCK_SECONDS) {
      foe.aimX = target.x;
      foe.aimY = target.y;
    }
    if (foe.stateTimer > 0) return FOE_STILL;
    // Lands on the near side of the mark, so it stays visible and does not hit twice
    const at = { x: foe.aimX, y: foe.aimY };
    const approach = normalizeVector(foe.x - at.x, foe.y - at.y);
    foe.x = at.x + approach.x * SHADE_LANDING_GAP;
    foe.y = at.y + approach.y * SHADE_LANDING_GAP;
    if ((foe.chain ?? 0) > 0) {
      foe.chain = (foe.chain ?? 0) - 1;
      foe.stateTimer = SHADE_CHAIN_WINDUP_SECONDS;
      foe.aimX = target.x;
      foe.aimY = target.y;
    } else {
      foe.state = 'recover';
      foe.stateTimer = SHADE_RECOVER_SECONDS;
      foe.cooldown = SHADE_RECOVER_SECONDS + 1.6;
    }
    return { ...FOE_STILL, fx: 'strike', at };
  }
  const dir = normalizeVector(target.x - foe.x, target.y - foe.y);
  const dist = Math.hypot(target.x - foe.x, target.y - foe.y);
  if (canAttack && foe.cooldown <= 0 && dist < SHADE_RANGE) {
    foe.state = 'telegraph';
    foe.stateTimer = SHADE_WINDUP_SECONDS;
    foe.chain = foe.isElite ? 1 : 0;
    foe.aimX = target.x;
    foe.aimY = target.y;
    return { ...FOE_STILL, startedAttack: true };
  }
  // Circles at a distance until it is ready
  const drift = dist < 52 ? -0.8 : dist > 90 ? 0.9 : 0;
  return {
    moveX: (dir.x * drift - dir.y * 0.6) * foe.speed,
    moveY: (dir.y * drift + dir.x * 0.6) * foe.speed,
    startedAttack: false,
  };
}

export const SPORE_WINDUP_SECONDS = 1;
export const SPORE_RECOVER_SECONDS = 0.8;
export const SPORE_HEAL_FRACTION = 0.25;

export function sporeRadius(isElite?: boolean): number {
  return isElite ? 50 : 40;
}

type SporeAlly = Vec2 & { kind: EnemyKind; hp: number; maxHp: number; dyingTimer: number };

/** Sporecaps never heal bosses or each other, so a pack of them cannot stall a wave. */
function canSporeHeal(ally: SporeAlly): boolean {
  return (
    ally.dyingTimer <= 0 && ally.kind !== 'boss' && ally.kind !== 'sporecap' && ally.hp < ally.maxHp
  );
}

/** Sporecap (moss): swells up, then puffs a cloud that hurts heroes and heals foes. */
export function stepSporecap(
  foe: BiomeFoeState,
  target: Vec2,
  allies: readonly SporeAlly[],
  dt: number,
  canAttack: boolean
): FoeStep {
  if (restFoe(foe, dt)) return FOE_STILL;
  if (foe.state === 'telegraph') {
    foe.stateTimer -= dt;
    if (foe.stateTimer > 0) return FOE_STILL;
    foe.state = 'recover';
    foe.stateTimer = SPORE_RECOVER_SECONDS;
    foe.cooldown = SPORE_RECOVER_SECONDS + 2.6;
    return { ...FOE_STILL, fx: 'puff' };
  }
  let goal = target;
  let goalDist = Infinity;
  for (const ally of allies) {
    if (!canSporeHeal(ally)) continue;
    const d = Math.hypot(ally.x - foe.x, ally.y - foe.y);
    if (d < goalDist) {
      goal = ally;
      goalDist = d;
    }
  }
  const reach = sporeRadius(foe.isElite) - 10;
  const heroDist = Math.hypot(target.x - foe.x, target.y - foe.y);
  if (canAttack && foe.cooldown <= 0 && (heroDist < reach || goalDist < reach)) {
    foe.state = 'telegraph';
    foe.stateTimer = SPORE_WINDUP_SECONDS;
    foe.flashTimer = 0.14;
    return { ...FOE_STILL, startedAttack: true };
  }
  foe.hopPhase += dt * 6;
  const dir = normalizeVector(goal.x - foe.x, goal.y - foe.y);
  const shuffle = foe.speed * (Math.sin(foe.hopPhase) > 0 ? 1.4 : 0.4);
  const close = Math.hypot(goal.x - foe.x, goal.y - foe.y) < 18;
  return {
    moveX: close ? 0 : dir.x * shuffle,
    moveY: close ? 0 : dir.y * shuffle,
    startedAttack: false,
  };
}

/** Heals every wounded foe in the cloud and returns where they stand. */
export function healFromSpores(foe: BiomeFoeState, allies: readonly SporeAlly[]): Vec2[] {
  const healed: Vec2[] = [];
  for (const ally of allies) {
    if (!canSporeHeal(ally)) continue;
    if (Math.hypot(ally.x - foe.x, ally.y - foe.y) > sporeRadius(foe.isElite)) continue;
    ally.hp = Math.min(ally.maxHp, ally.hp + Math.ceil(ally.maxHp * SPORE_HEAL_FRACTION));
    healed.push({ x: Math.round(ally.x), y: Math.round(ally.y) });
  }
  return healed;
}

export const RAM_WINDUP_SECONDS = 0.8;
export const RAM_LOCK_SECONDS = 0.3;
export const RAM_CHARGE_SECONDS = 1.7;
export const RAM_CHARGE_MULT = 6;
export const RAM_DIZZY_SECONDS = 1.4;
export const RAM_RANGE = 160;
/** While winding up, a ram's aim is a point this far along its charge. */
export const RAM_LANE_LENGTH = 200;

/** Which way a wall stopped a charging foe since last frame, if any. */
export function blockedAxes(
  foe: Pick<BiomeFoeState, 'x' | 'y' | 'aimX' | 'aimY' | 'chargeFrom'>,
  speed: number
): { x: boolean; y: boolean } {
  const from = foe.chargeFrom;
  if (!from) return { x: false, y: false };
  // An axis is blocked when the foe covered under a quarter of the ground it should have
  const blocked = (aim: number, moved: number) =>
    Math.abs(aim) > 0.15 && moved * Math.sign(aim) < Math.abs(aim) * speed * from.dt * 0.25;
  return { x: blocked(foe.aimX, foe.x - from.x), y: blocked(foe.aimY, foe.y - from.y) };
}

/** Rime Ram (frost): charges in a straight line, bounces off walls, ends up dizzy. */
export function stepRimeRam(
  foe: BiomeFoeState,
  target: Vec2,
  dt: number,
  canAttack: boolean
): FoeStep {
  if (restFoe(foe, dt)) return FOE_STILL;
  const dir = normalizeVector(target.x - foe.x, target.y - foe.y);
  const dist = Math.hypot(target.x - foe.x, target.y - foe.y);
  const aimAtTarget = () => {
    foe.aimX = foe.x + dir.x * RAM_LANE_LENGTH;
    foe.aimY = foe.y + dir.y * RAM_LANE_LENGTH;
  };

  if (foe.state === 'telegraph') {
    foe.stateTimer -= dt;
    if (foe.stateTimer > RAM_LOCK_SECONDS) aimAtTarget();
    if (foe.stateTimer > 0) return FOE_STILL;
    const lane = normalizeVector(foe.aimX - foe.x, foe.aimY - foe.y);
    foe.aimX = lane.x;
    foe.aimY = lane.y;
    foe.state = 'attack';
    foe.stateTimer = RAM_CHARGE_SECONDS;
    foe.chain = foe.isElite ? 3 : 1;
    foe.chargeFrom = undefined;
  }

  if (foe.state === 'attack') {
    const v = foe.speed * RAM_CHARGE_MULT;
    foe.stateTimer -= dt;
    let fx: FoeFx | undefined;
    if (foe.chargeFrom) {
      const { x: blockedX, y: blockedY } = blockedAxes(foe, v);
      if (blockedX || blockedY) {
        if ((foe.chain ?? 0) <= 0) {
          foe.state = 'recover';
          foe.stateTimer = RAM_DIZZY_SECONDS;
          foe.cooldown = RAM_DIZZY_SECONDS + 1.2;
          return { ...FOE_STILL, fx: 'crash' };
        }
        foe.chain = (foe.chain ?? 0) - 1;
        if (blockedX) foe.aimX = -foe.aimX;
        if (blockedY) foe.aimY = -foe.aimY;
        fx = 'bounce';
      }
    }
    if (foe.stateTimer <= 0) {
      foe.state = 'recover';
      foe.stateTimer = RAM_DIZZY_SECONDS;
      foe.cooldown = RAM_DIZZY_SECONDS + 1.2;
      return FOE_STILL;
    }
    foe.chargeFrom = { x: foe.x, y: foe.y, dt };
    return { moveX: foe.aimX * v, moveY: foe.aimY * v, startedAttack: false, fx };
  }

  if (canAttack && foe.cooldown <= 0 && dist < RAM_RANGE) {
    foe.state = 'telegraph';
    foe.stateTimer = RAM_WINDUP_SECONDS;
    foe.flashTimer = 0.14;
    aimAtTarget();
    return { ...FOE_STILL, startedAttack: true };
  }
  foe.hopPhase += dt * 7;
  const drift = dist < 60 ? -0.7 : dist > 100 ? 1 : 0;
  return {
    moveX: (dir.x * drift + dir.y * 0.5) * foe.speed,
    moveY: (dir.y * drift - dir.x * 0.5) * foe.speed,
    startedAttack: false,
  };
}

// ---------------------------------------------------------------------------
// Cinder Toad: lobs molten globs that land as short-lived lava pools.
// ---------------------------------------------------------------------------

export const CINDER_WINDUP_SECONDS = 0.65;
export const CINDER_RECOVER_SECONDS = 0.7;
export const CINDER_POOL_SECONDS = 3.2;
export const CINDER_SPIT_RANGE = 150;
export const MAX_CINDER_POOLS = 4;

export type CinderToadState = Omit<BiomeFoeState, 'aimX' | 'aimY'>;

/** Advances one toad. `spit` is true on the frame its glob leaves its mouth. */
export function stepCinderToad(
  toad: CinderToadState,
  target: Vec2,
  dt: number,
  canAttack: boolean
): { moveX: number; moveY: number; spit: boolean; startedAttack: boolean } {
  const still = { moveX: 0, moveY: 0, spit: false, startedAttack: false };
  if (toad.state === 'telegraph') {
    toad.stateTimer -= dt;
    if (toad.stateTimer > 0) return still;
    toad.state = 'recover';
    toad.stateTimer = CINDER_RECOVER_SECONDS;
    toad.cooldown = toad.isElite ? 2.6 : 3.2;
    return { ...still, spit: true };
  }
  if (toad.state !== 'idle') {
    toad.stateTimer -= dt;
    if (toad.stateTimer <= 0) toad.state = 'idle';
    return still;
  }

  const dx = target.x - toad.x;
  const dy = target.y - toad.y;
  const dist = Math.hypot(dx, dy);
  if (canAttack && toad.cooldown <= 0 && dist < CINDER_SPIT_RANGE) {
    toad.state = 'telegraph';
    toad.stateTimer = CINDER_WINDUP_SECONDS;
    toad.flashTimer = 0.14;
    return { ...still, startedAttack: true };
  }

  toad.hopPhase += dt * 5;
  const hop = toad.speed * (Math.sin(toad.hopPhase) > 0 ? 1.5 : 0.3);
  const ux = dist > 0 ? dx / dist : 0;
  const uy = dist > 0 ? dy / dist : 0;
  if (dist < 58) return { ...still, moveX: -ux * hop, moveY: -uy * hop };
  if (dist > 112) return { ...still, moveX: ux * hop, moveY: uy * hop };
  return { ...still, moveX: -uy * hop * 0.5, moveY: ux * hop * 0.5 };
}

/** Top-left of a pool centred on (x, y), nudged onto the floor next to walls and chasms. */
function fitPoolToFloor(shapeId: RoomShapeId, x: number, y: number): Vec2 | null {
  const cx = Math.round(x - TILE / 2);
  const cy = Math.round(y - TILE / 2);
  const tileX = ROOM_LEFT + Math.floor((x - ROOM_LEFT) / TILE) * TILE;
  const tileY = ROOM_TOP + Math.floor((y - ROOM_TOP) / TILE) * TILE;
  const isFloor = (px: number, py: number) =>
    getShapeTile(
      shapeId,
      Math.floor((px - ROOM_LEFT) / TILE),
      Math.floor((py - ROOM_TOP) / TILE)
    ) === 'floor';
  for (const spot of [
    { x: cx, y: cy },
    { x: tileX, y: cy },
    { x: cx, y: tileY },
    { x: tileX, y: tileY },
  ]) {
    const right = spot.x + TILE - 1;
    const bottom = spot.y + TILE - 1;
    if (
      isFloor(spot.x, spot.y) &&
      isFloor(right, spot.y) &&
      isFloor(spot.x, bottom) &&
      isFloor(right, bottom)
    ) {
      return spot;
    }
  }
  return null;
}

/**
 * The pools for one spit: one under the target and, from elites, one behind it, so
 * backing straight away is not enough. Spots that already hold lava are skipped.
 */
export function createCinderPools(
  toad: Vec2 & { isElite?: boolean },
  target: Vec2,
  shapeId: RoomShapeId,
  blockers: readonly Rect[],
  existingLava: readonly LavaPoolDef[],
  nextId: () => number,
  rng: () => number = Math.random
): LavaPoolDef[] {
  const dx = target.x - toad.x;
  const dy = target.y - toad.y;
  const aims = [{ x: target.x, y: target.y }];
  if (toad.isElite) {
    const sideways = Math.abs(dx) > Math.abs(dy);
    aims.push({
      x: target.x + (sideways ? Math.sign(dx) * TILE : 0),
      y: target.y + (sideways ? 0 : (Math.sign(dy) || 1) * TILE),
    });
  }

  const pools: LavaPoolDef[] = [];
  let airborneOrMolten = existingLava.filter((lv) => lv.spitFromX !== undefined).length;
  for (const [i, aim] of aims.entries()) {
    if (airborneOrMolten >= MAX_CINDER_POOLS) break;
    const spot = fitPoolToFloor(shapeId, aim.x, aim.y);
    if (!spot) continue;
    const { x, y } = spot;
    const overlaps = (r: Rect) => x < r.x + r.w && x + TILE > r.x && y < r.y + r.h && y + TILE > r.y;
    const taken = [...existingLava, ...pools].some(
      (lv) => Math.abs(lv.x - x) < TILE / 2 && Math.abs(lv.y - y) < TILE / 2
    );
    // Only the pool under the target may brush against a pillar or prop
    if (taken || (i > 0 && blockers.some(overlaps))) continue;
    pools.push({
      id: nextId(),
      x,
      y,
      phase: 'telegraph',
      timer: LAVA_TELEGRAPH_SECONDS,
      permanent: false,
      phaseOffset: rng() * Math.PI * 2,
      activeSeconds: CINDER_POOL_SECONDS,
      spitFromX: Math.round(toad.x),
      spitFromY: Math.round(toad.y - 6),
    });
    airborneOrMolten += 1;
  }
  return pools;
}

/** Bats fly over lava and Cinder Toads live in it. */
export function isLavaProof(kind: EnemyKind): boolean {
  return kind === 'bat' || kind === 'cinderToad' || kind === 'lanternWisp';
}

// ---------------------------------------------------------------------------
// Dynamic Dungeon Biomes, Room Shapes, Shifting Walls & Connected Doors
// ---------------------------------------------------------------------------

export type BiomeId = 'crypt' | 'magma' | 'moss' | 'frost';

export const BIOME_ORDER: readonly BiomeId[] = ['crypt', 'magma', 'moss', 'frost'];

export interface BiomeDef {
  id: BiomeId;
  name: string;
  shortName: string;
  accent: string;
  floorColors: readonly [string, string, string, string];
  floorMortar: string;
  wallTop: string;
  wallFront: string;
  wallBrick: string;
  wallHighlight: string;
  wallShadow: string;
  rugPrimary: string;
  rugSecondary: string;
  rugAccent: string;
  torchOuter: string;
  torchInner: string;
  particleColor: string;
  particleStyle: 'dust' | 'ember' | 'spore' | 'snow';
  hazardTint: string;
}

export const BIOME_DEFS: Record<BiomeId, BiomeDef> = {
  crypt: {
    id: 'crypt',
    name: 'EMBER CRYPT',
    shortName: 'CRYPT',
    accent: '#c92a3e',
    floorColors: ['#2e223d', '#342744', '#291e37', '#261b33'],
    floorMortar: '#1b1326',
    wallTop: '#1c1428',
    wallFront: '#382c4b',
    wallBrick: '#463959',
    wallHighlight: '#6b5d7a',
    wallShadow: '#0d0814',
    rugPrimary: 'rgba(201, 42, 62, 0.28)',
    rugSecondary: 'rgba(13, 8, 20, 0.36)',
    rugAccent: 'rgba(247, 207, 79, 0.30)',
    torchOuter: 'rgba(232, 106, 36, 0.10)',
    torchInner: 'rgba(247, 207, 79, 0.11)',
    particleColor: '#f7cf4f',
    particleStyle: 'dust',
    hazardTint: '#e86a24',
  },
  magma: {
    id: 'magma',
    name: 'MAGMA CRUCIBLE',
    shortName: 'MAGMA',
    accent: '#e86a24',
    floorColors: ['#2b1b1d', '#342022', '#261719', '#3b1e16'],
    floorMortar: '#160c0e',
    wallTop: '#1a0f12',
    wallFront: '#3d221f',
    wallBrick: '#4d2b24',
    wallHighlight: '#8f472e',
    wallShadow: '#0d0608',
    rugPrimary: 'rgba(232, 106, 36, 0.28)',
    rugSecondary: 'rgba(201, 42, 62, 0.26)',
    rugAccent: 'rgba(247, 207, 79, 0.38)',
    torchOuter: 'rgba(232, 106, 36, 0.13)',
    torchInner: 'rgba(247, 207, 79, 0.13)',
    particleColor: '#e86a24',
    particleStyle: 'ember',
    hazardTint: '#f7cf4f',
  },
  moss: {
    id: 'moss',
    name: 'MOSS RUINS',
    shortName: 'MOSS',
    accent: '#6de058',
    floorColors: ['#21322e', '#263b35', '#1d2b28', '#233c2a'],
    floorMortar: '#121d1a',
    wallTop: '#15221d',
    wallFront: '#2c4239',
    wallBrick: '#355245',
    wallHighlight: '#4e8a5c',
    wallShadow: '#0b120f',
    rugPrimary: 'rgba(44, 140, 79, 0.32)',
    rugSecondary: 'rgba(13, 24, 18, 0.34)',
    rugAccent: 'rgba(109, 224, 88, 0.34)',
    torchOuter: 'rgba(109, 224, 88, 0.09)',
    torchInner: 'rgba(247, 207, 79, 0.10)',
    particleColor: '#6de058',
    particleStyle: 'spore',
    hazardTint: '#6de058',
  },
  frost: {
    id: 'frost',
    name: 'FROST OSSUARY',
    shortName: 'FROST',
    accent: '#38b6d6',
    floorColors: ['#1e2b3d', '#24344a', '#192434', '#264159'],
    floorMortar: '#101824',
    wallTop: '#131d2b',
    wallFront: '#2d4259',
    wallBrick: '#38526e',
    wallHighlight: '#79b8d4',
    wallShadow: '#090e17',
    rugPrimary: 'rgba(56, 182, 214, 0.25)',
    rugSecondary: 'rgba(13, 20, 36, 0.36)',
    rugAccent: 'rgba(244, 238, 220, 0.36)',
    torchOuter: 'rgba(56, 182, 214, 0.11)',
    torchInner: 'rgba(244, 238, 220, 0.11)',
    particleColor: '#d9f4ff',
    particleStyle: 'snow',
    hazardTint: '#38b6d6',
  },
};

export function sanitizeBiomeId(raw: unknown): BiomeId {
  if (raw === 'magma' || raw === 'moss' || raw === 'frost' || raw === 'crypt') {
    return raw;
  }
  return 'crypt';
}

export const ROOM_GRID_COLS = 18;
export const ROOM_GRID_ROWS = 8;

export type RoomTileKind = 'floor' | 'rock' | 'chasm';

export type RoomShapeId =
  | 'hall'
  | 'octagon'
  | 'diamond'
  | 'cross'
  | 'l_wing'
  | 't_sanctuary'
  | 'hourglass'
  | 'twin_court'
  | 'ember_throne';

export const ROOM_SHAPE_ORDER: readonly RoomShapeId[] = [
  'hall',
  'octagon',
  'diamond',
  'cross',
  'l_wing',
  't_sanctuary',
  'hourglass',
  'twin_court',
];

export const BOSS_ROOM_SHAPES: readonly RoomShapeId[] = [
  'octagon',
  'diamond',
  'cross',
];

export interface RoomShapeDef {
  id: RoomShapeId;
  name: string;
  isBossArena: boolean;
  /** 8 rows × 18 cols: '.' walkable floor, '#' solid cavern rock, '~' open biome chasm */
  grid: readonly string[];
  validDoorSides: readonly DoorSide[];
  centerAnchor: Vec2;
  carvedWalls: readonly Rect[];
  shiftSlots: readonly Rect[];
}

function parseGridRects(grid: readonly string[], targetChar: '#' | '~'): Rect[] {
  const rects: Rect[] = [];
  for (let row = 0; row < ROOM_GRID_ROWS; row++) {
    const line = grid[row] ?? '';
    let col = 0;
    while (col < ROOM_GRID_COLS) {
      if (line[col] !== targetChar) {
        col += 1;
        continue;
      }
      const start = col;
      while (col < ROOM_GRID_COLS && line[col] === targetChar) {
        col += 1;
      }
      rects.push({
        x: ROOM_LEFT + start * TILE,
        y: ROOM_TOP + row * TILE,
        w: (col - start) * TILE,
        h: TILE,
      });
    }
  }
  return rects;
}

const RAW_ROOM_SHAPES: Record<
  RoomShapeId,
  Omit<RoomShapeDef, 'carvedWalls'>
> = {
  hall: {
    id: 'hall',
    name: 'GRAND HALL',
    isBossArena: false,
    grid: [
      '..................',
      '..................',
      '..................',
      '..................',
      '..................',
      '..................',
      '..................',
      '..................',
    ],
    validDoorSides: ['north', 'south', 'east', 'west'],
    centerAnchor: { x: 160, y: 96 },
    shiftSlots: [
      { x: 96, y: 64, w: 16, h: 16 },
      { x: 208, y: 64, w: 16, h: 16 },
      { x: 96, y: 112, w: 16, h: 16 },
      { x: 208, y: 112, w: 16, h: 16 },
    ],
  },
  octagon: {
    id: 'octagon',
    name: 'OCTAGON SANCTUM',
    isBossArena: true,
    grid: [
      '~###..........###~',
      '~#..............#~',
      '#................#',
      '..................',
      '..................',
      '#................#',
      '~#..............#~',
      '~###..........###~',
    ],
    validDoorSides: ['north', 'south', 'east', 'west'],
    centerAnchor: { x: 160, y: 96 },
    shiftSlots: [
      { x: 112, y: 64, w: 16, h: 16 },
      { x: 192, y: 64, w: 16, h: 16 },
      { x: 112, y: 112, w: 16, h: 16 },
      { x: 192, y: 112, w: 16, h: 16 },
    ],
  },
  diamond: {
    id: 'diamond',
    name: 'DIAMOND VAULT',
    isBossArena: true,
    grid: [
      '~~~###......###~~~',
      '~~#............#~~',
      '~#..............#~',
      '..................',
      '..................',
      '~#..............#~',
      '~~#............#~~',
      '~~~###......###~~~',
    ],
    validDoorSides: ['north', 'south', 'east', 'west'],
    centerAnchor: { x: 160, y: 96 },
    shiftSlots: [
      { x: 112, y: 64, w: 16, h: 16 },
      { x: 192, y: 64, w: 16, h: 16 },
      { x: 112, y: 112, w: 16, h: 16 },
      { x: 192, y: 112, w: 16, h: 16 },
    ],
  },
  cross: {
    id: 'cross',
    name: 'CROSS ARENA',
    isBossArena: true,
    grid: [
      '~~~##........##~~~',
      '~~~##........##~~~',
      '~##............##~',
      '..................',
      '..................',
      '~##............##~',
      '~~~##........##~~~',
      '~~~##........##~~~',
    ],
    validDoorSides: ['north', 'south', 'east', 'west'],
    centerAnchor: { x: 160, y: 96 },
    shiftSlots: [
      { x: 112, y: 64, w: 16, h: 16 },
      { x: 192, y: 64, w: 16, h: 16 },
      { x: 112, y: 112, w: 16, h: 16 },
      { x: 192, y: 112, w: 16, h: 16 },
    ],
  },
  l_wing: {
    id: 'l_wing',
    name: 'L-WING GALLERY',
    isBossArena: false,
    grid: [
      '~~~~~~~#..........',
      '~~~~~~~#..........',
      '~~~~~~~#..........',
      '~~~~~~~#..........',
      '~#######..........',
      '..................',
      '..................',
      '..................',
    ],
    validDoorSides: ['north', 'south', 'east'],
    centerAnchor: { x: 208, y: 112 },
    shiftSlots: [
      { x: 176, y: 64, w: 16, h: 16 },
      { x: 240, y: 64, w: 16, h: 16 },
      { x: 96, y: 128, w: 16, h: 16 },
      { x: 192, y: 128, w: 16, h: 16 },
    ],
  },
  t_sanctuary: {
    id: 't_sanctuary',
    name: 'T-SANCTUARY',
    isBossArena: false,
    grid: [
      '..................',
      '..................',
      '..................',
      '~###..........###~',
      '~~~~#........#~~~~',
      '~~~~#........#~~~~',
      '~~~~#........#~~~~',
      '~~~~#........#~~~~',
    ],
    validDoorSides: ['north', 'south'],
    centerAnchor: { x: 160, y: 72 },
    shiftSlots: [
      { x: 64, y: 48, w: 16, h: 16 },
      { x: 240, y: 48, w: 16, h: 16 },
      { x: 112, y: 112, w: 16, h: 16 },
      { x: 192, y: 112, w: 16, h: 16 },
    ],
  },
  hourglass: {
    id: 'hourglass',
    name: 'HOURGLASS BRIDGE',
    isBossArena: false,
    grid: [
      '.....##~~~~##.....',
      '......#~~~~#......',
      '.......~~~~.......',
      '..................',
      '..................',
      '.......~~~~.......',
      '......#~~~~#......',
      '.....##~~~~##.....',
    ],
    validDoorSides: ['east', 'west'],
    centerAnchor: { x: 160, y: 96 },
    shiftSlots: [
      { x: 48, y: 48, w: 16, h: 16 },
      { x: 256, y: 48, w: 16, h: 16 },
      { x: 48, y: 128, w: 16, h: 16 },
      { x: 256, y: 128, w: 16, h: 16 },
    ],
  },
  twin_court: {
    id: 'twin_court',
    name: 'TWIN COURTYARD',
    isBossArena: false,
    grid: [
      '..................',
      '..................',
      '.......#~~#.......',
      '.......~~~~.......',
      '.......~~~~.......',
      '.......#~~#.......',
      '..................',
      '..................',
    ],
    validDoorSides: ['north', 'south', 'east', 'west'],
    centerAnchor: { x: 72, y: 96 },
    shiftSlots: [
      { x: 64, y: 80, w: 16, h: 16 },
      { x: 240, y: 80, w: 16, h: 16 },
      { x: 64, y: 112, w: 16, h: 16 },
      { x: 240, y: 112, w: 16, h: 16 },
    ],
  },
  // The Ember Tyrant's arena. Left out of ROOM_SHAPE_ORDER so it is never rolled.
  ember_throne: {
    id: 'ember_throne',
    name: 'EMBER THRONE',
    isBossArena: true,
    grid: [
      '~~~~~........~~~~~',
      '~~..............~~',
      '~................~',
      '..................',
      '..................',
      '~................~',
      '~~..............~~',
      '~~~~~........~~~~~',
    ],
    validDoorSides: ['north', 'south', 'east', 'west'],
    centerAnchor: { x: 160, y: 96 },
    shiftSlots: [],
  },
};

const SHAPE_ROCK_RECTS: Record<RoomShapeId, Rect[]> = {} as Record<RoomShapeId, Rect[]>;
const SHAPE_CHASM_RECTS: Record<RoomShapeId, Rect[]> = {} as Record<RoomShapeId, Rect[]>;
const SHAPE_GROUND_BLOCKED: Record<RoomShapeId, Rect[]> = {} as Record<RoomShapeId, Rect[]>;

export const ROOM_SHAPE_DEFS: Record<RoomShapeId, RoomShapeDef> = {} as Record<
  RoomShapeId,
  RoomShapeDef
>;

for (const id of [...ROOM_SHAPE_ORDER, 'ember_throne'] as const) {
  const base = RAW_ROOM_SHAPES[id];
  const rock = parseGridRects(base.grid, '#');
  const chasm = parseGridRects(base.grid, '~');
  SHAPE_ROCK_RECTS[id] = rock;
  SHAPE_CHASM_RECTS[id] = chasm;
  SHAPE_GROUND_BLOCKED[id] = [...rock, ...chasm];
  ROOM_SHAPE_DEFS[id] = {
    ...base,
    carvedWalls: rock,
  };
}

export function getShapeTile(shapeId: RoomShapeId, col: number, row: number): RoomTileKind {
  if (col < 0 || col >= ROOM_GRID_COLS || row < 0 || row >= ROOM_GRID_ROWS) {
    return 'rock';
  }
  const ch = ROOM_SHAPE_DEFS[shapeId].grid[row]?.[col];
  if (ch === '#') return 'rock';
  if (ch === '~') return 'chasm';
  return 'floor';
}

export function getShapeRockRects(shapeId: RoomShapeId): readonly Rect[] {
  return SHAPE_ROCK_RECTS[shapeId];
}

export function getShapeChasmRects(shapeId: RoomShapeId): readonly Rect[] {
  return SHAPE_CHASM_RECTS[shapeId];
}

export function getShapeBlockedRects(
  shapeId: RoomShapeId,
  mode: 'ground' | 'flying' | 'projectile'
): readonly Rect[] {
  if (mode === 'ground') return SHAPE_GROUND_BLOCKED[shapeId];
  return SHAPE_ROCK_RECTS[shapeId];
}

export function isPointOnFloor(
  shapeId: RoomShapeId,
  x: number,
  y: number
): boolean {
  const col = Math.floor((x - ROOM_LEFT) / TILE);
  const row = Math.floor((y - ROOM_TOP) / TILE);
  return getShapeTile(shapeId, col, row) === 'floor';
}

export function isPointInSolidRock(
  shapeId: RoomShapeId,
  x: number,
  y: number
): boolean {
  const col = Math.floor((x - ROOM_LEFT) / TILE);
  const row = Math.floor((y - ROOM_TOP) / TILE);
  return getShapeTile(shapeId, col, row) === 'rock';
}

export function isRectOnWalkableFloor(shapeId: RoomShapeId, rect: Rect): boolean {
  const samples: Vec2[] = [
    { x: rect.x + 1, y: rect.y + 1 },
    { x: rect.x + rect.w - 1, y: rect.y + 1 },
    { x: rect.x + 1, y: rect.y + rect.h - 1 },
    { x: rect.x + rect.w - 1, y: rect.y + rect.h - 1 },
    { x: rect.x + rect.w / 2, y: rect.y + rect.h / 2 },
  ];
  return samples.every((pt) => isPointOnFloor(shapeId, pt.x, pt.y));
}

export function isAreaWalkable(
  shapeId: RoomShapeId,
  cx: number,
  cy: number,
  radiusTiles = 1
): boolean {
  const cCol = Math.floor((cx - ROOM_LEFT) / TILE);
  const cRow = Math.floor((cy - ROOM_TOP) / TILE);
  for (let r = cRow - radiusTiles; r <= cRow + radiusTiles; r++) {
    for (let c = cCol - radiusTiles; c <= cCol + radiusTiles; c++) {
      if (getShapeTile(shapeId, c, r) !== 'floor') return false;
    }
  }
  return true;
}

export function pickShapeEnemySpawnPoint(
  shapeId: RoomShapeId,
  kind: EnemyKind,
  playerPositions: readonly Vec2[],
  rng: () => number = Math.random
): Vec2 {
  const isFlying = kind === 'bat';
  const candidates: Vec2[] = [];

  for (let row = 0; row < ROOM_GRID_ROWS; row++) {
    for (let col = 0; col < ROOM_GRID_COLS; col++) {
      const tile = getShapeTile(shapeId, col, row);
      if (tile === 'rock') continue;
      if (!isFlying && tile !== 'floor') continue;

      const isOuterEdge =
        row === 0 || row === ROOM_GRID_ROWS - 1 || col === 0 || col === ROOM_GRID_COLS - 1;
      const touchesBoundary =
        isOuterEdge ||
        getShapeTile(shapeId, col - 1, row) !== 'floor' ||
        getShapeTile(shapeId, col + 1, row) !== 'floor' ||
        getShapeTile(shapeId, col, row - 1) !== 'floor' ||
        getShapeTile(shapeId, col, row + 1) !== 'floor';

      if (touchesBoundary) {
        candidates.push({
          x: ROOM_LEFT + col * TILE + TILE / 2,
          y: ROOM_TOP + row * TILE + TILE / 2,
        });
      }
    }
  }

  if (candidates.length === 0) {
    return { ...ROOM_SHAPE_DEFS[shapeId].centerAnchor };
  }

  let fallback = candidates[0];
  let bestDist = -1;
  for (let attempt = 0; attempt < 20; attempt++) {
    const idx = Math.floor(Math.min(0.999999, Math.max(0, rng())) * candidates.length);
    const pt = candidates[idx];
    let minPlayerDist = Infinity;
    for (const p of playerPositions) {
      minPlayerDist = Math.min(minPlayerDist, Math.hypot(pt.x - p.x, pt.y - p.y));
    }
    if (minPlayerDist > bestDist) {
      bestDist = minPlayerDist;
      fallback = pt;
    }
    if (minPlayerDist > 64) {
      return pt;
    }
  }
  return fallback;
}

export function sanitizeRoomShapeId(raw: unknown): RoomShapeId {
  if (raw === 'corners') return 'octagon';
  if (raw === 'colonnade') return 'twin_court';
  if (raw === 'island') return 'hourglass';
  if (raw === 'alcoves') return 't_sanctuary';
  if (
    raw === 'hall' ||
    raw === 'ember_throne' ||
    raw === 'octagon' ||
    raw === 'diamond' ||
    raw === 'cross' ||
    raw === 'l_wing' ||
    raw === 't_sanctuary' ||
    raw === 'hourglass' ||
    raw === 'twin_court'
  ) {
    return raw;
  }
  return 'hall';
}

export type DoorSide = 'north' | 'south' | 'east' | 'west';

export interface ChamberDoorDef {
  id: number;
  side: DoorSide;
  x: number;
  y: number;
  w: number;
  h: number;
  triggerX: number;
  triggerY: number;
  targetBiome: BiomeId;
  targetShape: RoomShapeId;
  isBossDoor: boolean;
  targetBossKind?: BossKind;
  isMerchantDoor?: boolean;
  /** Hides a surprise room. The door itself does not say which. */
  surprise?: SurpriseKind;
}

export type ShiftBlockPhase = 'retracted' | 'telegraph_rise' | 'solid' | 'telegraph_drop';

export interface ShiftBlockDef {
  id: number;
  x: number;
  y: number;
  w: number;
  h: number;
  phase: ShiftBlockPhase;
  timer: number;
}

export const SHIFT_TELEGRAPH_SECONDS = 1.5;
export const SHIFT_INTERVAL_MIN = 10.5;
export const SHIFT_INTERVAL_MAX = 14.0;
export const CHAMBER_WIPE_SECONDS = 0.45;
export const COOP_DOOR_COUNTDOWN_SECONDS = 3.0;
export const DOOR_TRIGGER_RADIUS = 13;

export function biomeForBoss(bossKind: BossKind): BiomeId {
  if (bossKind === 'magma_golem' || bossKind === 'ember_tyrant') return 'magma';
  if (bossKind === 'frost_warden') return 'frost';
  if (bossKind === 'briar_sovereign') return 'moss';
  return 'crypt';
}

/**
 * Chamber progression cadence:
 * Waves 1–2 (clear W2 → 2 doors) → Waves 3–4 (clear W4 → Boss door)
 * → Wave 5 Boss (clear W5 → 2 doors) → repeats every 5 waves.
 * In Boss Rush, every clear opens a Boss door (plus a guaranteed Merchant door).
 */
export function isChamberClearWave(
  wave: number,
  modifier: RunModifierId = 'standard'
): boolean {
  if (modifier === 'boss_rush') return true;
  const w = Math.max(1, Math.floor(wave));
  const mod = w % 5;
  return mod === 0 || mod === 2 || mod === 4;
}

export function isNextWaveBoss(
  wave: number,
  modifier: RunModifierId = 'standard'
): boolean {
  if (modifier === 'boss_rush') return true;
  return (Math.max(1, Math.floor(wave)) + 1) % 5 === 0;
}

export function oppositeDoorSide(side: DoorSide): DoorSide {
  switch (side) {
    case 'north':
      return 'south';
    case 'south':
      return 'north';
    case 'east':
      return 'west';
    case 'west':
      return 'east';
  }
}

export function getDoorGeometry(side: DoorSide): {
  x: number;
  y: number;
  w: number;
  h: number;
  triggerX: number;
  triggerY: number;
} {
  switch (side) {
    case 'north':
      return { x: 148, y: 16, w: 24, h: 16, triggerX: 160, triggerY: 36 };
    case 'south':
      return { x: 148, y: 160, w: 24, h: 16, triggerX: 160, triggerY: 154 };
    case 'west':
      return { x: 0, y: 84, w: 16, h: 24, triggerX: 24, triggerY: 96 };
    case 'east':
      return { x: 304, y: 84, w: 16, h: 24, triggerX: 296, triggerY: 96 };
  }
}

export function getDoorSpawnPoint(entrySide: DoorSide, intoShop = false): Vec2 {
  switch (entrySide) {
    case 'north':
      // The merchant's stall stands in front of a shop's north wall
      return { x: 160, y: intoShop ? 124 : 48 };
    case 'south':
      return { x: 160, y: 142 };
    case 'west':
      return { x: 36, y: 96 };
    case 'east':
      return { x: 284, y: 96 };
  }
}

export function getDoorwayAprons(): Rect[] {
  return [
    { x: 142, y: 32, w: 36, h: 24 }, // North entry apron
    { x: 142, y: 136, w: 36, h: 24 }, // South entry apron
    { x: 16, y: 78, w: 28, h: 36 }, // West entry apron
    { x: 276, y: 78, w: 28, h: 36 }, // East entry apron
  ];
}

export function pickNextRoomShape(
  prevShape: RoomShapeId | undefined,
  isBoss: boolean,
  rng: () => number = Math.random,
  requiredEntrySide?: DoorSide
): RoomShapeId {
  let pool: readonly RoomShapeId[] = isBoss
    ? BOSS_ROOM_SHAPES
    : ROOM_SHAPE_ORDER.filter((s) => s !== prevShape && s !== 'hall');

  if (requiredEntrySide) {
    const compat = pool.filter((s) =>
      ROOM_SHAPE_DEFS[s].validDoorSides.includes(requiredEntrySide)
    );
    if (compat.length > 0) {
      pool = compat;
    } else {
      const anyCompat = ROOM_SHAPE_ORDER.filter((s) =>
        ROOM_SHAPE_DEFS[s].validDoorSides.includes(requiredEntrySide)
      );
      if (anyCompat.length > 0) pool = anyCompat;
    }
  }

  const candidates = pool.length > 0 ? pool : ROOM_SHAPE_ORDER;
  const idx = Math.floor(Math.min(0.999999, Math.max(0, rng())) * candidates.length);
  return candidates[idx];
}

export function rollChamberDoors(
  currentWave: number,
  currentBiome: BiomeId,
  currentShape: RoomShapeId,
  entrySide: DoorSide,
  rng: () => number = Math.random,
  forcedBossKind?: BossKind,
  allowMerchantDoor = true,
  modifier: RunModifierId = 'standard',
  bossProgress?: BossProgress,
  inShop = false
): ChamberDoorDef[] {
  const randPick = <T,>(arr: readonly T[]): T =>
    arr[Math.floor(Math.min(0.999999, Math.max(0, rng())) * arr.length)];

  // The merchant's stall would hide a north exit
  const allowedCurrentSides = ROOM_SHAPE_DEFS[currentShape].validDoorSides.filter(
    (s) => !inShop || s !== 'north'
  );

  if (isNextWaveBoss(currentWave, modifier)) {
    const bossKind = forcedBossKind ?? pickBossForWave(currentWave + 1, modifier, rng, bossProgress);
    const preferredSides: DoorSide[] = allowedCurrentSides.filter((s) => s !== entrySide);
    const sidePool = preferredSides.length > 0 ? preferredSides : allowedCurrentSides;
    const side: DoorSide = sidePool.includes('north')
      ? 'north'
      : sidePool.includes('east')
        ? 'east'
        : sidePool[0] ?? 'north';
    const geo = getDoorGeometry(side);
    const doors: ChamberDoorDef[] = [
      {
        id: 1,
        side,
        ...geo,
        targetBiome: biomeForBoss(bossKind),
        targetShape:
          bossKind === 'ember_tyrant'
            ? 'ember_throne'
            : pickNextRoomShape(currentShape, true, rng, oppositeDoorSide(side)),
        isBossDoor: true,
        targetBossKind: bossKind,
      },
    ];
    if (modifier === 'boss_rush' && allowMerchantDoor) {
      const shopSideCandidates = sidePool.filter((s) => s !== side);
      const shopSide = shopSideCandidates[0] ?? (allowedCurrentSides.find((s) => s !== side) ?? 'east');
      const shopGeo = getDoorGeometry(shopSide);
      doors.push({
        id: 2,
        side: shopSide,
        ...shopGeo,
        targetBiome: currentBiome,
        targetShape: 'octagon',
        isBossDoor: false,
        isMerchantDoor: true,
      });
    }
    return doors;
  }

  // Pick 2 distinct doorway walls from the current shape's valid anchor sides
  const filteredSides: DoorSide[] = allowedCurrentSides.filter((s) => s !== entrySide);
  const sidePool = filteredSides.length >= 2 ? [...filteredSides] : [...allowedCurrentSides];
  const chosenSides: DoorSide[] = [];
  for (let i = 0; i < 2 && sidePool.length > 0; i++) {
    const idx = Math.floor(Math.min(0.999999, Math.max(0, rng())) * sidePool.length);
    chosenSides.push(sidePool.splice(idx, 1)[0]);
  }

  // Pick 2 distinct target biomes, preferring biomes different from the current chamber
  const otherBiomes = BIOME_ORDER.filter((b) => b !== currentBiome);
  const biomePool = otherBiomes.length >= 2 ? [...otherBiomes] : [...BIOME_ORDER];
  const doors: ChamberDoorDef[] = [];

  for (let i = 0; i < chosenSides.length; i++) {
    const side = chosenSides[i];
    const bIdx = Math.floor(Math.min(0.999999, Math.max(0, rng())) * biomePool.length);
    const targetBiome = biomePool.splice(bIdx, 1)[0] ?? randPick(BIOME_ORDER);
    const geo = getDoorGeometry(side);
    const isBossClear = currentWave >= 5 && currentWave % 5 === 0;
    const isMerchantDoor =
      allowMerchantDoor &&
      currentWave >= 2 &&
      i === 1 &&
      (isBossClear || rng() < 0.3);
    doors.push({
      id: i + 1,
      side,
      ...geo,
      targetBiome,
      targetShape: isMerchantDoor
        ? 'octagon'
        : pickNextRoomShape(currentShape, false, rng, oppositeDoorSide(side)),
      isBossDoor: false,
      ...(isMerchantDoor ? { isMerchantDoor: true } : {}),
    });
  }

  return doors;
}

export function createInitialShiftBlocks(shapeId: RoomShapeId): ShiftBlockDef[] {
  const slots = ROOM_SHAPE_DEFS[shapeId].shiftSlots;
  return slots.map((rect, idx) => ({
    id: idx + 1,
    x: rect.x,
    y: rect.y,
    w: rect.w,
    h: rect.h,
    phase: 'retracted' as const,
    timer: 0,
  }));
}

export function stepShiftBlocks(
  blocks: readonly ShiftBlockDef[],
  dt: number
): {
  next: ShiftBlockDef[];
  lockedSolid: ShiftBlockDef[];
  finishedDrop: ShiftBlockDef[];
} {
  const next: ShiftBlockDef[] = [];
  const lockedSolid: ShiftBlockDef[] = [];
  const finishedDrop: ShiftBlockDef[] = [];

  for (const b of blocks) {
    if (b.phase === 'telegraph_rise') {
      const timer = b.timer - dt;
      if (timer <= 0) {
        const updated: ShiftBlockDef = { ...b, phase: 'solid', timer: 0 };
        next.push(updated);
        lockedSolid.push(updated);
      } else {
        next.push({ ...b, timer });
      }
    } else if (b.phase === 'telegraph_drop') {
      const timer = b.timer - dt;
      if (timer <= 0) {
        const updated: ShiftBlockDef = { ...b, phase: 'retracted', timer: 0 };
        next.push(updated);
        finishedDrop.push(updated);
      } else {
        next.push({ ...b, timer });
      }
    } else {
      next.push(b);
    }
  }

  return { next, lockedSolid, finishedDrop };
}

export function triggerRandomShift(
  blocks: readonly ShiftBlockDef[],
  rng: () => number = Math.random,
  maxCount = 2
): { next: ShiftBlockDef[]; started: ShiftBlockDef[] } {
  const eligibleIndices: number[] = [];
  for (let i = 0; i < blocks.length; i++) {
    if (blocks[i].phase === 'retracted' || blocks[i].phase === 'solid') {
      eligibleIndices.push(i);
    }
  }
  if (eligibleIndices.length === 0) {
    return { next: [...blocks], started: [] };
  }

  const pickCount = Math.min(maxCount, eligibleIndices.length);
  const chosen = new Set<number>();
  const pool = [...eligibleIndices];
  for (let i = 0; i < pickCount && pool.length > 0; i++) {
    const idx = Math.floor(Math.min(0.999999, Math.max(0, rng())) * pool.length);
    chosen.add(pool.splice(idx, 1)[0]);
  }

  const started: ShiftBlockDef[] = [];
  const next = blocks.map((b, i) => {
    if (!chosen.has(i)) return b;
    const phase: ShiftBlockPhase = b.phase === 'retracted' ? 'telegraph_rise' : 'telegraph_drop';
    const updated: ShiftBlockDef = {
      ...b,
      phase,
      timer: SHIFT_TELEGRAPH_SECONDS,
    };
    started.push(updated);
    return updated;
  });

  return { next, started };
}

export const MAX_HIGH_SCORES = 10;
export const MAX_INITIALS_LEN = 6;

export interface LocalScoreEntry {
  id: string;
  initials: string;
  score: number;
  wave: number;
  kills: number;
  gold: number;
  classId: ClassId;
  mode: 'solo' | 'coop';
  modifier?: RunModifierId;
  createdAt: number;
}

export type ScreenShakeMode = 'off' | 'low' | 'full';
export type TouchControlsMode = 'auto' | 'on' | 'off';
export type TextSize = 'normal' | 'large';

export interface UserSettings {
  muted: boolean;
  musicMuted: boolean;
  sfxVolume: number;
  musicVolume: number;
  crt: boolean;
  screenShake: ScreenShakeMode;
  hitFlashes: boolean;
  damageNumbers: boolean;
  vibration: boolean;
  directionalPointers: boolean;
  storyText: boolean;
  touchControlsMode: TouchControlsMode;
  textSize: TextSize;
}

export const DEFAULT_USER_SETTINGS: UserSettings = {
  muted: false,
  musicMuted: false,
  sfxVolume: 1,
  musicVolume: 1,
  crt: true,
  screenShake: 'full',
  hitFlashes: true,
  damageNumbers: true,
  vibration: true,
  directionalPointers: true,
  storyText: true,
  touchControlsMode: 'auto',
  textSize: 'normal',
};

export function sanitizeVolume(raw: unknown, fallback = 1): number {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return fallback;
  return Math.max(0, Math.min(1, Math.round(raw * 100) / 100));
}

export function sanitizeScreenShakeMode(raw: unknown): ScreenShakeMode {
  if (raw === 'off' || raw === 'low' || raw === 'full') return raw;
  return 'full';
}

export function sanitizeTouchControlsMode(raw: unknown): TouchControlsMode {
  if (raw === 'auto' || raw === 'on' || raw === 'off') return raw;
  return 'auto';
}

export function getScreenShakeScale(mode: ScreenShakeMode): number {
  if (mode === 'off') return 0;
  if (mode === 'low') return 0.45;
  return 1;
}

export interface PersistedRecords {
  highScore: number;
  bestWave: number;
  muted: boolean;
  musicMuted: boolean;
  sfxVolume?: number;
  musicVolume?: number;
  crt: boolean;
  screenShake?: ScreenShakeMode;
  hitFlashes?: boolean;
  damageNumbers?: boolean;
  vibration?: boolean;
  directionalPointers?: boolean;
  storyText?: boolean;
  touchControlsMode?: TouchControlsMode;
  textSize?: TextSize;
  selectedClass: ClassId;
  lastInitials: string;
  highScores: LocalScoreEntry[];
  highScoresByModifier?: Partial<Record<RunModifierId, LocalScoreEntry[]>>;
}

export function sanitizeInitials(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, MAX_INITIALS_LEN);
}

export function compareHighScores(a: LocalScoreEntry, b: LocalScoreEntry): number {
  if (b.score !== a.score) return b.score - a.score;
  if (b.wave !== a.wave) return b.wave - a.wave;
  if (b.kills !== a.kills) return b.kills - a.kills;
  return a.createdAt - b.createdAt;
}

function sanitizeScoreEntry(raw: unknown, index: number): LocalScoreEntry | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Partial<LocalScoreEntry>;
  const score = Number.isFinite(r.score) ? Math.max(0, Math.floor(r.score!)) : -1;
  if (score <= 0) return null;
  const initials = sanitizeInitials(r.initials) || 'HERO';
  const wave = Number.isFinite(r.wave) ? Math.max(1, Math.floor(r.wave!)) : 1;
  const kills = Number.isFinite(r.kills) ? Math.max(0, Math.floor(r.kills!)) : 0;
  const gold = Number.isFinite(r.gold) ? Math.max(0, Math.floor(r.gold!)) : 0;
  const createdAt = Number.isFinite(r.createdAt) ? Math.max(0, Math.floor(r.createdAt!)) : 0;
  const id = typeof r.id === 'string' && r.id.length > 0 ? r.id : `legacy_${createdAt}_${index}`;
  const mode: 'solo' | 'coop' = r.mode === 'coop' ? 'coop' : 'solo';
  const modifier = sanitizeRunModifier(r.modifier);
  return {
    id,
    initials,
    score,
    wave,
    kills,
    gold,
    classId: sanitizeClassId(r.classId),
    mode,
    modifier,
    createdAt,
  };
}

export function createEmptyModifierScores(): Record<RunModifierId, LocalScoreEntry[]> {
  return {
    standard: [],
    fast_waves: [],
    boss_rush: [],
    no_hearts: [],
    hyper_gold: [],
    glass_cannon: [],
    easy: [],
  };
}

export function getScoresForModifier(
  records: Pick<PersistedRecords, 'highScores' | 'highScoresByModifier'>,
  modifier: RunModifierId
): LocalScoreEntry[] {
  const byMod = records.highScoresByModifier;
  if (byMod && Array.isArray(byMod[modifier])) {
    return byMod[modifier]!;
  }
  return modifier === 'standard' ? records.highScores : [];
}

export function qualifiesForHighScores(
  score: number,
  entries: readonly LocalScoreEntry[],
  limit = MAX_HIGH_SCORES
): boolean {
  const cleanScore = Math.max(0, Math.floor(score));
  if (cleanScore <= 0 || limit <= 0) return false;
  if (entries.length < limit) return true;
  const sorted = [...entries].sort(compareHighScores);
  return cleanScore > sorted[limit - 1].score;
}

export function insertHighScore(
  entries: readonly LocalScoreEntry[],
  entry: LocalScoreEntry,
  limit = MAX_HIGH_SCORES
): LocalScoreEntry[] {
  const clean = sanitizeScoreEntry(entry, entries.length);
  const base = entries
    .map((e, i) => sanitizeScoreEntry(e, i))
    .filter((e): e is LocalScoreEntry => e !== null);
  if (clean && !base.some((e) => e.id === clean.id)) {
    base.push(clean);
  }
  return base.sort(compareHighScores).slice(0, Math.max(0, limit));
}

export function insertModifierHighScore(
  records: PersistedRecords,
  modifier: RunModifierId,
  entry: LocalScoreEntry,
  limit = MAX_HIGH_SCORES
): PersistedRecords {
  const current = createEmptyModifierScores();
  for (const mod of RUN_MODIFIER_ORDER) {
    current[mod] = [...getScoresForModifier(records, mod)];
  }
  const taggedEntry: LocalScoreEntry = { ...entry, modifier };
  current[modifier] = insertHighScore(current[modifier], taggedEntry, limit);
  return {
    ...records,
    highScores: current.standard,
    highScoresByModifier: current,
  };
}

const STORAGE_KEY = 'ember_crypt_records_v1';

export function loadRecords(): PersistedRecords {
  const fallback: PersistedRecords = {
    highScore: 0,
    bestWave: 0,
    ...DEFAULT_USER_SETTINGS,
    selectedClass: 'knight',
    lastInitials: '',
    highScores: [],
    highScoresByModifier: createEmptyModifierScores(),
  };
  try {
    if (typeof localStorage === 'undefined') return fallback;
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedRecords>;
    const rawScores = Array.isArray(parsed.highScores) ? parsed.highScores : [];
    const legacyStandard = rawScores
      .map((item, idx) => sanitizeScoreEntry(item, idx))
      .filter((item): item is LocalScoreEntry => item !== null)
      .sort(compareHighScores)
      .slice(0, MAX_HIGH_SCORES);

    const byModifier = createEmptyModifierScores();
    const rawMap = parsed.highScoresByModifier;
    if (rawMap && typeof rawMap === 'object') {
      for (const mod of RUN_MODIFIER_ORDER) {
        const list = Array.isArray(rawMap[mod]) ? rawMap[mod]! : [];
        byModifier[mod] = list
          .map((item, idx) => sanitizeScoreEntry({ ...item, modifier: mod }, idx))
          .filter((item): item is LocalScoreEntry => item !== null)
          .sort(compareHighScores)
          .slice(0, MAX_HIGH_SCORES);
      }
    }
    if (byModifier.standard.length === 0 && legacyStandard.length > 0) {
      byModifier.standard = legacyStandard;
    }

    return {
      highScore: Number.isFinite(parsed.highScore) ? Math.max(0, Math.floor(parsed.highScore!)) : 0,
      bestWave: Number.isFinite(parsed.bestWave) ? Math.max(0, Math.floor(parsed.bestWave!)) : 0,
      muted: Boolean(parsed.muted),
      musicMuted: Boolean(parsed.musicMuted),
      sfxVolume: sanitizeVolume(parsed.sfxVolume, 1),
      musicVolume: sanitizeVolume(parsed.musicVolume, 1),
      crt: parsed.crt === undefined ? true : Boolean(parsed.crt),
      screenShake: sanitizeScreenShakeMode(parsed.screenShake),
      hitFlashes: parsed.hitFlashes === undefined ? true : Boolean(parsed.hitFlashes),
      damageNumbers: parsed.damageNumbers === undefined ? true : Boolean(parsed.damageNumbers),
      vibration: parsed.vibration === undefined ? true : Boolean(parsed.vibration),
      directionalPointers:
        parsed.directionalPointers === undefined ? true : Boolean(parsed.directionalPointers),
      storyText: parsed.storyText === undefined ? true : Boolean(parsed.storyText),
      touchControlsMode: sanitizeTouchControlsMode(parsed.touchControlsMode),
      textSize: parsed.textSize === 'large' ? 'large' : 'normal',
      selectedClass: sanitizeClassId(parsed.selectedClass),
      lastInitials: sanitizeInitials(parsed.lastInitials),
      highScores: byModifier.standard,
      highScoresByModifier: byModifier,
    };
  } catch {
    return fallback;
  }
}

export function saveRecords(records: PersistedRecords): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota or sandbox errors
  }
}

// ============================================================
// COMBO SYSTEM & 3-HIT CLASS FINISHERS
// ============================================================

export type ComboTierId = 'none' | 'warm' | 'blazing' | 'inferno' | 'legend';

export interface ComboTierDef {
  id: ComboTierId;
  minCombo: number;
  label: string;
  accent: string;
  scoreMult: number;
  xpMult: number;
  damageMult: number;
}

export const COMBO_TIERS: readonly ComboTierDef[] = [
  { id: 'none', minCombo: 0, label: '', accent: '#f4eedc', scoreMult: 1.0, xpMult: 1.0, damageMult: 1.0 },
  { id: 'warm', minCombo: 5, label: 'WARM', accent: '#e86a24', scoreMult: 1.2, xpMult: 1.1, damageMult: 1.05 },
  { id: 'blazing', minCombo: 15, label: 'BLAZING', accent: '#f7cf4f', scoreMult: 1.5, xpMult: 1.25, damageMult: 1.1 },
  { id: 'inferno', minCombo: 30, label: 'INFERNO', accent: '#ff4d6d', scoreMult: 2.0, xpMult: 1.4, damageMult: 1.15 },
  { id: 'legend', minCombo: 50, label: 'LEGEND', accent: '#38b6d6', scoreMult: 2.5, xpMult: 1.6, damageMult: 1.2 },
];

export const COMBO_BREAK_CUE_MIN = 3;
export const ATTACK_COMBO_WINDOW = 1.0;

export function getComboTierIndex(combo: number): number {
  const c = Math.max(0, Math.floor(combo));
  for (let i = COMBO_TIERS.length - 1; i >= 0; i--) {
    if (c >= COMBO_TIERS[i].minCombo) return i;
  }
  return 0;
}

export function getComboTier(combo: number): ComboTierDef {
  return COMBO_TIERS[getComboTierIndex(combo)];
}

export function applyComboDamageBonus(baseDamage: number, combo: number): number {
  const mult = getComboTier(combo).damageMult;
  return Math.max(1, Math.round(baseDamage * mult));
}

export function applyComboScoreBonus(baseScore: number, combo: number): number {
  const mult = getComboTier(combo).scoreMult;
  return Math.max(0, Math.round(baseScore * mult));
}

export function applyComboXpBonus(baseXp: number, combo: number): number {
  const mult = getComboTier(combo).xpMult;
  return Math.max(1, Math.round(baseXp * mult));
}

export interface ClassFinisherSpec {
  damageMult: number;
  knockbackMult: number;
  radiusMult: number;
  speedMult: number;
  bonusPierce: number;
  splashRadius: number;
  splashDamageRatio: number;
  color: string;
}

export const FINISHER_SPECS: Record<ClassId, ClassFinisherSpec> = {
  knight: {
    damageMult: 1.45,
    knockbackMult: 1.45,
    radiusMult: 1.3,
    speedMult: 1.0,
    bonusPierce: 0,
    splashRadius: 0,
    splashDamageRatio: 0,
    color: '#f7cf4f',
  },
  rogue: {
    damageMult: 1.4,
    knockbackMult: 1.2,
    radiusMult: 1.12,
    speedMult: 1.0,
    bonusPierce: 0,
    splashRadius: 0,
    splashDamageRatio: 0,
    color: '#f7cf4f',
  },
  archer: {
    damageMult: 1.45,
    knockbackMult: 1.35,
    radiusMult: 1.0,
    speedMult: 1.25,
    bonusPierce: 1,
    splashRadius: 0,
    splashDamageRatio: 0,
    color: '#f7cf4f',
  },
  mage: {
    damageMult: 1.35,
    knockbackMult: 1.25,
    radiusMult: 1.0,
    speedMult: 1.08,
    bonusPierce: 0,
    splashRadius: 26,
    splashDamageRatio: 0.6,
    color: '#f7cf4f',
  },
};

export function stepAttackCombo(
  currentStep: number,
  currentTimer: number
): { isFinisher: boolean; executedStep: number; nextStep: number; nextTimer: number } {
  const activeStep = currentTimer > 0 ? Math.max(0, Math.min(2, currentStep)) : 0;
  const isFinisher = activeStep === 2;
  const nextStep = isFinisher ? 0 : activeStep + 1;
  return {
    isFinisher,
    executedStep: activeStep,
    nextStep,
    nextTimer: isFinisher ? 0 : ATTACK_COMBO_WINDOW,
  };
}

// ============================================================
// ELEMENTAL SYNERGIES
// ============================================================

export const SHATTER_RADIUS = 34;
export const THERMAL_SHOCK_RADIUS = 26;
export const WILDFIRE_BURST_MULT = 1.6;
export const RICOCHET_SEARCH_RADIUS = 88;

export function computeShatterDamage(lightningDamage: number, wave: number): number {
  return Math.max(10, Math.round(lightningDamage * 1.45 + Math.max(1, wave) * 1.5));
}

export function computeThermalShockDamage(wave: number): number {
  return Math.max(8, Math.round(9 + Math.max(1, wave) * 1.8));
}

export function computeWildfireDamage(baseDamage: number, wave: number): number {
  return Math.max(8, Math.round(Math.max(baseDamage, 6 + Math.max(1, wave) * 1.2) * WILDFIRE_BURST_MULT));
}

export function scaleCoinValue(baseValue: number, coinValueMult: number): number {
  const scaled = baseValue * Math.max(1, coinValueMult);
  return Math.max(1, Math.round(scaled));
}

// ============================================================
// MERCHANT ECONOMY, PEDESTALS & CURSED SHRINES
// ============================================================

export type CurseId =
  | 'blood_pact'
  | 'ember_tithe'
  | 'gilded_gamble'
  | 'hollow_heart'
  | 'heavy_hand'
  | 'bound_fury'
  | 'open_wound'
  | 'scholars_debt';

export interface CurseDef {
  id: CurseId;
  name: string;
  shortLabel: string;
  gift: string;
  curse: string;
  accent: string;
}

export const CURSE_ORDER: readonly CurseId[] = [
  'blood_pact',
  'ember_tithe',
  'gilded_gamble',
  'hollow_heart',
  'heavy_hand',
  'bound_fury',
  'open_wound',
  'scholars_debt',
];

export const CURSE_DEFS: Record<CurseId, CurseDef> = {
  blood_pact: {
    id: 'blood_pact',
    name: 'BLOOD PACT',
    shortLabel: 'PACT',
    gift: '+30% DMG',
    curse: '-1 MAX HEART',
    accent: '#c92a3e',
  },
  ember_tithe: {
    id: 'ember_tithe',
    name: 'EMBER TITHE',
    shortLabel: 'TITHE',
    gift: '+SPD & BURN',
    curse: 'FOES +20% SPD',
    accent: '#e86a24',
  },
  gilded_gamble: {
    id: 'gilded_gamble',
    name: 'GILDED GAMBLE',
    shortLabel: 'GAMBLE',
    gift: '2X COINS',
    curse: '+2 ELITES/WAVE',
    accent: '#f7cf4f',
  },
  hollow_heart: {
    id: 'hollow_heart',
    name: 'HOLLOW HEART',
    shortLabel: 'HOLLOW',
    gift: 'HEAL 1 HEART/WAVE',
    curse: 'NO HEART DROPS',
    accent: '#e0668c',
  },
  heavy_hand: {
    id: 'heavy_hand',
    name: 'HEAVY HAND',
    shortLabel: 'HEAVY',
    gift: '+REACH & PIERCE',
    curse: '-12% MOVE SPD',
    accent: '#b1b9cf',
  },
  bound_fury: {
    id: 'bound_fury',
    name: 'BOUND FURY',
    shortLabel: 'BOUND',
    gift: 'SPECIAL FILLS +60%',
    curse: 'DASH 40% SLOWER',
    accent: '#a86be0',
  },
  open_wound: {
    id: 'open_wound',
    name: 'OPEN WOUND',
    shortLabel: 'WOUND',
    gift: '+25% CRIT',
    curse: 'LESS SAFE AFTER HIT',
    accent: '#ff5a4d',
  },
  scholars_debt: {
    id: 'scholars_debt',
    name: "SCHOLAR'S DEBT",
    shortLabel: 'DEBT',
    gift: '+50% XP',
    curse: 'SHOP COSTS +50%',
    accent: '#38b6d6',
  },
};

/** Boss rewards that cost nothing: a curse's price is the curse, a relic is a gift. */
export function isFreePedestal(kind: PedestalKind): boolean {
  return kind === 'shrine' || kind === 'relic' || kind === 'chest' || kind === 'soul_free' || kind === 'mirror' || kind === 'stake_blood';
}

export type PedestalKind =
  | 'supply_heart'
  | 'supply_powerup'
  | 'supply_xp'
  | 'upgrade'
  | 'reroll'
  | 'shrine'
  | 'relic'
  | 'chest'
  | 'soul_free'
  | 'soul_take'
  | 'mirror'
  | 'stake_gold'
  | 'stake_blood';

export interface MerchantPedestal {
  id: number;
  kind: PedestalKind;
  x: number;
  y: number;
  cost: number;
  purchased: boolean;
  progress: number;
  upgradeId?: UpgradeId;
  powerUpId?: PowerUpId;
  curseId?: CurseId;
  relicId?: RelicId;
  label: string;
  subLabel: string;
  accent: string;
}

export const PEDESTAL_TRIGGER_RADIUS = 17;
export const PEDESTAL_BUY_SECONDS = 0.45;

export const MERCHANT_INDIVIDUAL_DISCOUNT = 0.7;
export const MERCHANT_BUY_ESCALATION = 0.5;

export function merchantPriceScale(wave: number): number {
  return 1 + Math.max(0, Math.floor(wave) - 1) * 0.08;
}

export function getSupplyPedestalCost(kind: 'supply_heart' | 'supply_powerup' | 'supply_xp', wave: number): number {
  const base = kind === 'supply_heart' ? 12 : kind === 'supply_powerup' ? 16 : 14;
  return Math.max(base, Math.round(base * merchantPriceScale(wave)));
}

export function getMerchantUpgradeCost(
  wave: number,
  purchasesInVisit = 0,
  isIndividualMode = false
): number {
  const teamBase = Math.max(24, Math.round(24 * merchantPriceScale(wave)));
  const modeBase = isIndividualMode
    ? Math.max(16, Math.round(teamBase * MERCHANT_INDIVIDUAL_DISCOUNT))
    : teamBase;
  const escalation = 1 + Math.max(0, Math.floor(purchasesInVisit)) * MERCHANT_BUY_ESCALATION;
  return Math.max(modeBase, Math.round(modeBase * escalation));
}

export function getMerchantRerollCost(wave: number, rerollCount: number): number {
  return Math.max(10, Math.round((10 + Math.max(0, rerollCount) * 8) * (1 + Math.max(0, wave - 1) * 0.04)));
}

export function pickRandomCurse(
  activeCurses: readonly CurseId[],
  rng: () => number = Math.random
): CurseId | null {
  const available = CURSE_ORDER.filter((c) => !activeCurses.includes(c));
  if (available.length === 0) return null;
  const idx = Math.floor(Math.min(0.999999, Math.max(0, rng())) * available.length);
  return available[idx] ?? available[0];
}

export function rollPostBossPedestals(
  wave: number,
  activeCurses: readonly CurseId[],
  rng: () => number = Math.random,
  allocId: () => number
): MerchantPedestal[] {
  const pwr = POWERUP_ORDER[Math.floor(Math.min(0.999999, Math.max(0, rng())) * POWERUP_ORDER.length)];
  const pwrDef = POWERUP_DEFS[pwr];
  const curseCandidate = rng() < 0.45 ? pickRandomCurse(activeCurses, rng) : null;
  const third: MerchantPedestal = curseCandidate
    ? {
        id: allocId(),
        kind: 'shrine',
        x: 212,
        y: 92,
        cost: 0,
        purchased: false,
        progress: 0,
        curseId: curseCandidate,
        label: CURSE_DEFS[curseCandidate].name,
        subLabel: `${CURSE_DEFS[curseCandidate].gift} · ${CURSE_DEFS[curseCandidate].curse}`,
        accent: CURSE_DEFS[curseCandidate].accent,
      }
    : {
        id: allocId(),
        kind: 'supply_xp',
        x: 212,
        y: 92,
        cost: getSupplyPedestalCost('supply_xp', wave),
        purchased: false,
        progress: 0,
        label: 'EMBER TOME',
        subLabel: '+BOOST XP',
        accent: '#38b6d6',
      };

  return [
    {
      id: allocId(),
      kind: 'supply_heart',
      x: 108,
      y: 92,
      cost: getSupplyPedestalCost('supply_heart', wave),
      purchased: false,
      progress: 0,
      label: 'HEART TONIC',
      subLabel: 'HEAL +4 HP',
      accent: '#ff6b81',
    },
    {
      id: allocId(),
      kind: 'supply_powerup',
      x: 160,
      y: 92,
      cost: getSupplyPedestalCost('supply_powerup', wave),
      purchased: false,
      progress: 0,
      powerUpId: pwr,
      label: pwrDef.shortName,
      subLabel: 'TEMP BUFF',
      accent: pwrDef.accent,
    },
    third,
  ];
}

export function rollMerchantRoomPedestals(
  wave: number,
  rerollCount: number,
  ownedUpgrades: Partial<Record<UpgradeId, number>>,
  activeCurses: readonly CurseId[],
  rng: () => number = Math.random,
  allocId: () => number,
  purchasesInVisit = 0,
  isIndividualMode = false
): MerchantPedestal[] {
  const upgChoices = rollUpgradeChoices(ownedUpgrades, rng, 2);
  const upgCost = getMerchantUpgradeCost(wave, purchasesInVisit, isIndividualMode);
  const rerollCost = getMerchantRerollCost(wave, rerollCount);
  const curse = pickRandomCurse(activeCurses, rng);
  const fallbackPwr = POWERUP_ORDER[Math.floor(Math.min(0.999999, Math.max(0, rng())) * POWERUP_ORDER.length)];

  const pedestals: MerchantPedestal[] = [];
  const positions = [
    { x: 88, y: 86 },
    { x: 136, y: 86 },
    { x: 184, y: 86 },
    { x: 232, y: 86 },
  ];

  upgChoices.forEach((u, idx) => {
    const pos = positions[idx];
    pedestals.push({
      id: allocId(),
      kind: 'upgrade',
      x: pos.x,
      y: pos.y,
      cost: upgCost,
      purchased: false,
      progress: 0,
      upgradeId: u.id,
      label: u.name,
      subLabel: isIndividualMode ? '1 HERO' : u.desc,
      accent: u.accent,
    });
  });

  pedestals.push({
    id: allocId(),
    kind: 'reroll',
    x: positions[2].x,
    y: positions[2].y,
    cost: rerollCost,
    purchased: false,
    progress: 0,
    label: 'RESTOCK',
    subLabel: 'REFRESH OFFERS',
    accent: '#f7cf4f',
  });

  if (curse) {
    const def = CURSE_DEFS[curse];
    pedestals.push({
      id: allocId(),
      kind: 'shrine',
      x: positions[3].x,
      y: positions[3].y,
      cost: 0,
      purchased: false,
      progress: 0,
      curseId: curse,
      label: def.name,
      subLabel: `${def.gift} · ${def.curse}`,
      accent: def.accent,
    });
  } else {
    const def = POWERUP_DEFS[fallbackPwr];
    pedestals.push({
      id: allocId(),
      kind: 'supply_powerup',
      x: positions[3].x,
      y: positions[3].y,
      cost: getSupplyPedestalCost('supply_powerup', wave),
      purchased: false,
      progress: 0,
      powerUpId: fallbackPwr,
      label: def.shortName,
      subLabel: 'TEMP BUFF',
      accent: def.accent,
    });
  }

  return pedestals;
}

// ============================================================
// RUN MODIFIERS & TACTICAL ENEMY CONSTANTS / HELPERS
// ============================================================

export type RunModifierId =
  | 'easy'
  | 'standard'
  | 'fast_waves'
  | 'boss_rush'
  | 'no_hearts'
  | 'hyper_gold'
  | 'glass_cannon';

export interface RunModifierDef {
  id: RunModifierId;
  name: string;
  shortLabel: string;
  desc: string;
  scoreMult: number;
  accent: string;
}

export const RUN_MODIFIER_ORDER: readonly RunModifierId[] = [
  'standard',
  'easy',
  'fast_waves',
  'boss_rush',
  'no_hearts',
  'hyper_gold',
  'glass_cannon',
];

export const RUN_MODIFIER_DEFS: Record<RunModifierId, RunModifierDef> = {
  standard: {
    id: 'standard',
    name: 'STANDARD',
    shortLabel: 'STD',
    desc: 'Classic crypt run',
    scoreMult: 1.0,
    accent: '#f7cf4f',
  },
  easy: {
    id: 'easy',
    name: 'EASY',
    shortLabel: 'EASY',
    desc: 'More hearts, softer hits',
    scoreMult: 0.5,
    accent: '#6de058',
  },
  fast_waves: {
    id: 'fast_waves',
    name: 'FAST WAVES',
    shortLabel: 'FAST',
    desc: 'Faster spawns & foes',
    scoreMult: 1.2,
    accent: '#e86a24',
  },
  boss_rush: {
    id: 'boss_rush',
    name: 'BOSS RUSH',
    shortLabel: 'BOSS',
    desc: 'Boss every wave + shop',
    scoreMult: 1.5,
    accent: '#c92a3e',
  },
  no_hearts: {
    id: 'no_hearts',
    name: 'NO HEARTS',
    shortLabel: 'NO HP',
    desc: 'No heart drops or vamp',
    scoreMult: 1.35,
    accent: '#ff6b81',
  },
  hyper_gold: {
    id: 'hyper_gold',
    name: 'HYPER GOLD',
    shortLabel: 'GOLD',
    desc: '2x coins & extra elites',
    scoreMult: 1.1,
    accent: '#f7cf4f',
  },
  glass_cannon: {
    id: 'glass_cannon',
    name: 'GLASS CANNON',
    shortLabel: 'GLASS',
    desc: '2x DMG, half max HP',
    scoreMult: 1.6,
    accent: '#8d48c4',
  },
};

export function sanitizeRunModifier(raw: unknown): RunModifierId {
  if (
    raw === 'standard' ||
    raw === 'easy' ||
    raw === 'fast_waves' ||
    raw === 'boss_rush' ||
    raw === 'no_hearts' ||
    raw === 'hyper_gold' ||
    raw === 'glass_cannon'
  ) {
    return raw;
  }
  return 'standard';
}

export function computeGlassCannonMaxHp(baseMaxHp: number): number {
  return Math.max(2, Math.floor(baseMaxHp / 2));
}

/** Easy gives two more hearts, on top of a class's usual limit. */
const EASY_BONUS_HP = 4;
const EASY_ENEMY_HP_MULT = 0.8;

export function applyModifierMaxHp(baseMaxHp: number, modifier: RunModifierId): number {
  if (modifier === 'glass_cannon') return computeGlassCannonMaxHp(baseMaxHp);
  return modifier === 'easy' ? baseMaxHp + EASY_BONUS_HP : baseMaxHp;
}

export function getModifierEnemyHpMult(modifier: RunModifierId): number {
  return modifier === 'easy' ? EASY_ENEMY_HP_MULT : 1;
}

/** On Easy, and in the first waves, no single hit takes more than half a heart. */
export function getHitDamage(amount: number, modifier: RunModifierId, wave: number): number {
  return modifier === 'easy' || wave <= LAST_SOFT_HIT_WAVE ? Math.min(1, amount) : amount;
}

/** How long a hero cannot be hurt again after a hit. */
export function getHitInvulnSeconds(modifier: RunModifierId): number {
  return modifier === 'easy' ? 1.4 : 1.1;
}

export const SHIELDBEARER_BLOCK_HALF_ARC = Math.PI * 0.42;
export const SHIELDBEARER_BLOCK_MULT = 0.2;
/** How long his sword swing shows after he hurts someone by touch. Looks only. */
export const SHIELDBEARER_SWING_SECONDS = 0.34;

export function isShieldBlockingHit(
  shieldAngle: number,
  enemyX: number,
  enemyY: number,
  sourceX: number,
  sourceY: number
): boolean {
  const dx = sourceX - enemyX;
  const dy = sourceY - enemyY;
  if (dx * dx + dy * dy < 0.01) return false;
  const toSource = Math.atan2(dy, dx);
  let diff = toSource - shieldAngle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return Math.abs(diff) <= SHIELDBEARER_BLOCK_HALF_ARC;
}

export const VOLATILE_TRIGGER_RADIUS = 26;
export const VOLATILE_FUSE_SECONDS = 1.0;
export const VOLATILE_BLAST_RADIUS = 38;
export const VOLATILE_BLAST_PLAYER_DAMAGE = 2;

export function getVolatileBlastEnemyDamage(wave: number): number {
  return Math.max(28, Math.round(32 + Math.max(1, wave) * 4));
}



/** Where to stand in a cleared room without setting off a door or a purchase. */
export function findRestingSpot(
  entrySide: DoorSide,
  doors: readonly ChamberDoorDef[],
  pedestals: readonly MerchantPedestal[],
  obstacles: readonly Rect[],
  radius: number,
  margin = 0
): Vec2 {
  const spots = [
    getDoorSpawnPoint(entrySide),
    { x: 160, y: 96 },
    { x: 160, y: 122 },
    { x: 84, y: 108 },
    { x: 236, y: 108 },
    { x: 84, y: 76 },
    { x: 236, y: 76 },
  ].map((pt) => resolveWorldObstacles(pt.x, pt.y, radius, obstacles));
  return (
    spots.find(
      (pt) =>
        doors.every(
          (d) => Math.hypot(pt.x - d.triggerX, pt.y - d.triggerY) > DOOR_TRIGGER_RADIUS + margin
        ) &&
        pedestals.every(
          (pk) =>
            pk.purchased || Math.hypot(pt.x - pk.x, pt.y - pk.y) > PEDESTAL_TRIGGER_RADIUS + margin
        )
    ) ?? spots[0]
  );
}
