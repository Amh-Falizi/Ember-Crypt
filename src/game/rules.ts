export const GAME_W = 320;
export const GAME_H = 180;
export const TILE = 16;

// Exact 18x8 playable interior tile grid framed by crypt stone walls
export const ROOM_LEFT = 16;
export const ROOM_TOP = 32;
export const ROOM_RIGHT = 304;
export const ROOM_BOTTOM = 160;

export type GameMode = 'title' | 'playing' | 'paused' | 'upgrade' | 'gameover';

export type EnemyKind = 'slime' | 'miniSlime' | 'skeleton' | 'bat' | 'boss';

export type ClassId = 'knight' | 'rogue' | 'mage' | 'archer';
export type AttackStyle = 'melee' | 'projectile';
export type ProjectileStyle = 'arrow' | 'bolt' | 'fireball' | 'soul';
export type BossKind = 'crypt_knight' | 'magma_golem' | 'bone_lich';

export const CLASS_ORDER: readonly ClassId[] = ['knight', 'rogue', 'mage', 'archer'];
export const BOSS_KINDS: readonly BossKind[] = ['crypt_knight', 'magma_golem', 'bone_lich'];

export const TWIN_SLASH_DELAY = 0.1;
export const ROGUE_HAND_DELAY = 0.055;
export const ARROW_DROP_START_DIST = 40;
export const ARROW_MAX_DIST = 72;
export const ARROW_DROP_GRAVITY = 260;
export const ARROW_MAX_DROP = 12;
export const ROGUE_DAGGER_SPREAD = 0.36;
export const ROGUE_DAGGER_HAND_OFFSET = 4;
export const ROGUE_DAGGER_HALF_ARC = Math.PI * 0.24;
export const MAX_PLAYER_PROJECTILES = 3;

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
  projectileStyle?: 'arrow' | 'bolt';
  projectileSpeed?: number;
  projectilePierce?: number;
  projectileDropStartDist?: number;
  projectileMaxDist?: number;
  knockback: number;
  accent: string;
}

export const CLASS_DEFS: Record<ClassId, ClassDef> = {
  knight: {
    id: 'knight',
    name: 'KNIGHT',
    weapon: 'BROADSWORD',
    role: 'TANK',
    maxHp: 8,
    maxHpCap: 14,
    speedMult: 1.0,
    dashCooldownMult: 1.0,
    attackStyle: 'melee',
    baseDamage: 11,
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
    maxHp: 6,
    maxHpCap: 10,
    speedMult: 1.28,
    dashCooldownMult: 0.68,
    attackStyle: 'melee',
    baseDamage: 12,
    attackCooldown: 0.22,
    slashRadius: 16,
    slashHalfArc: ROGUE_DAGGER_HALF_ARC,
    dualArc: true,
    slashColor: '#38b6d6',
    knockback: 72,
    accent: '#6de058',
  },
  mage: {
    id: 'mage',
    name: 'MAGE',
    weapon: 'STAFF',
    role: 'GLASS CANNON',
    maxHp: 2,
    maxHpCap: 6,
    speedMult: 0.94,
    dashCooldownMult: 1.08,
    attackStyle: 'projectile',
    baseDamage: 22,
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
    maxHp: 4,
    maxHpCap: 8,
    speedMult: 1.08,
    dashCooldownMult: 0.94,
    attackStyle: 'projectile',
    baseDamage: 9,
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
};

export function getBossDef(kind?: BossKind): BossDef {
  if (kind && BOSS_DEFS[kind]) return BOSS_DEFS[kind];
  return BOSS_DEFS.crypt_knight;
}

export function pickRandomBossKind(rng: () => number = Math.random): BossKind {
  const idx = Math.floor(Math.min(0.999999, Math.max(0, rng())) * BOSS_KINDS.length);
  return BOSS_KINDS[idx];
}

export type UpgradeId =
  | 'twin_slash'
  | 'flame_trail'
  | 'vampiric_blade'
  | 'swift_boots'
  | 'chain_lightning'
  | 'max_heart'
  | 'iron_edge'
  | 'quick_dash';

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
    desc: '+18% move speed & shorter dash',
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
  rng: () => number = Math.random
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

  // Build candidate 16x16 interior tile positions avoiding perimeter wall lanes
  // Playable floor is cols 1..18 (x: 16..288) and rows 2..9 (y: 32..144)
  const candidates: Vec2[] = [];
  for (let row = 2; row <= 9; row++) {
    for (let col = 1; col <= 18; col++) {
      // Keep outer edge rows/cols mostly clear for smooth wall kiting & enemy spawns
      if (col === 1 || col === 18) continue;
      if (row === 2 || row === 9) continue;
      candidates.push({ x: col * TILE, y: row * TILE });
    }
  }

  // Also allow a few side-wall alcoves for crates/pots only
  const propCandidates: Vec2[] = [...candidates];
  for (let row = 2; row <= 9; row++) {
    propCandidates.push({ x: 1 * TILE + 2, y: row * TILE + 1 });
    propCandidates.push({ x: 18 * TILE + 0, y: row * TILE + 1 });
  }
  for (let col = 2; col <= 17; col++) {
    propCandidates.push({ x: col * TILE + 1, y: 2 * TILE + 2 });
    propCandidates.push({ x: col * TILE + 1, y: 9 * TILE - 1 });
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

  const isCenterRugZone = (cx: number, cy: number): boolean =>
    cx >= 128 && cx <= 192 && cy >= 66 && cy <= 126;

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
  currentMaxHp?: number
): UpgradeDef[] {
  const heartCapped =
    classId !== undefined &&
    currentMaxHp !== undefined &&
    currentMaxHp >= CLASS_DEFS[classId].maxHpCap;

  const eligible = UPGRADE_POOL.filter((u) => {
    if (u.id === 'max_heart' && heartCapped) return false;
    return (currentUpgrades[u.id] ?? 0) < u.maxLevel;
  });
  const fallbackPool = UPGRADE_POOL.filter((u) => !(u.id === 'max_heart' && heartCapped));
  const pool = [...(eligible.length >= count ? eligible : fallbackPool)];
  const picks: UpgradeDef[] = [];

  while (picks.length < count && pool.length > 0) {
    const idx = Math.floor(rng() * pool.length);
    const clampedIdx = Math.max(0, Math.min(pool.length - 1, idx));
    picks.push(pool.splice(clampedIdx, 1)[0]);
  }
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
  twinSlashLevel: number
): number[] {
  const level = Math.max(0, Math.floor(twinSlashLevel));
  if (level <= 0) return [baseAngle];
  if (level === 1) return [baseAngle - 0.11, baseAngle + 0.11];
  return [baseAngle, baseAngle - 0.22, baseAngle + 0.22];
}

export function computeDerivedCombat(
  upgrades: Partial<Record<UpgradeId, number>>,
  classId: ClassId = 'knight'
) {
  const cls = CLASS_DEFS[classId];
  const swift = upgrades.swift_boots ?? 0;
  const edge = upgrades.iron_edge ?? 0;
  const dash = upgrades.quick_dash ?? 0;
  const twin = upgrades.twin_slash ?? 0;
  const flame = upgrades.flame_trail ?? 0;
  const vamp = upgrades.vampiric_blade ?? 0;
  const lightning = upgrades.chain_lightning ?? 0;

  return {
    moveSpeed: 68 * cls.speedMult * (1 + swift * 0.16),
    slashDamage: Math.round(cls.baseDamage * (1 + edge * 0.22)),
    slashRadius: cls.slashRadius + edge * (cls.dualArc ? 2 : 3),
    slashHalfArc: cls.slashHalfArc ?? Math.PI * 0.48,
    dualArc: Boolean(cls.dualArc),
    slashCooldown: Math.max(cls.id === 'rogue' ? 0.13 : 0.19, cls.attackCooldown - swift * 0.015),
    dashCooldown: Math.max(
      0.34,
      0.92 * cls.dashCooldownMult * Math.pow(0.75, dash) * (1 - swift * 0.06)
    ),
    dashInvuln: 0.24 + dash * 0.06,
    twinSlashLevel: twin,
    flameTrailLevel: flame,
    vampEveryKills: vamp > 0 ? Math.max(3, 7 - vamp) : 0,
    lightningLevel: lightning,
    lightningDamage: lightning > 0 ? 8 + lightning * 6 : 0,
    attackStyle: cls.attackStyle,
    slashColor: cls.slashColor,
    projectileStyle: cls.projectileStyle ?? 'arrow',
    projectileSpeed: (cls.projectileSpeed ?? 180) * (1 + swift * 0.05),
    projectilePierce: (cls.projectilePierce ?? 0) + (edge >= 2 && cls.id === 'mage' ? 1 : 0),
    projectileDropStartDist: cls.projectileDropStartDist ?? 0,
    projectileMaxDist: cls.projectileMaxDist ?? 0,
    knockback: cls.knockback,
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
  const waveScale = 1 + (w - 1) * 0.14;
  const levelScale = 1 + (lvl - 1) * 0.11;
  const bossBonus = isBoss ? 1 + (lvl - 1) * 0.08 : 1;
  return waveScale * levelScale * bossBonus;
}

export function buildWavePlan(wave: number, playerLevel = 1): WavePlan {
  const w = Math.max(1, Math.floor(wave));
  const isBossWave = w % 5 === 0;
  const spawns: EnemyKind[] = [];
  const spawnModifiers: SpawnModifier[] = [];
  const hpScale = computeEnemyHpScale(w, playerLevel, false);
  const speedScale = Math.min(1.55, 1 + (w - 1) * 0.045);

  if (isBossWave) {
    spawns.push('boss');
    spawnModifiers.push({ isElite: false, isChampion: false });
    const escorts = Math.min(4, 1 + Math.floor(w / 5));
    for (let i = 0; i < escorts; i++) {
      spawns.push(i % 2 === 0 ? 'skeleton' : 'bat');
      spawnModifiers.push({
        isElite: w >= 10 && i === 0,
        isChampion: false,
      });
    }
    return { wave: w, isBossWave, spawns, spawnModifiers, hpScale, speedScale };
  }

  const totalCount = Math.min(14, 3 + Math.floor(w * 1.45));
  for (let i = 0; i < totalCount; i++) {
    if (w === 1) {
      spawns.push(i === totalCount - 1 ? 'bat' : 'slime');
    } else if (w === 2) {
      spawns.push(i % 3 === 0 ? 'skeleton' : i % 3 === 1 ? 'bat' : 'slime');
    } else {
      const mod = (i + w) % 5;
      if (mod === 0 || mod === 1) spawns.push('slime');
      else if (mod === 2 || mod === 3) spawns.push('skeleton');
      else spawns.push('bat');
    }
    spawnModifiers.push({ isElite: false, isChampion: false });
  }

  // Promote elite variants starting Wave 2, plus periodic mini-boss Champions
  if (w >= 2) {
    const eliteQuota = Math.min(
      Math.max(1, Math.floor(totalCount / 3)),
      1 + Math.floor((w - 2) / 2)
    );
    const hasChampion = w >= 3 && (w % 3 === 0 || w % 5 === 4);
    for (let i = 0; i < eliteQuota; i++) {
      const idx = Math.min(totalCount - 1, totalCount - 1 - i * 2);
      if (idx >= 0 && spawnModifiers[idx]) {
        const isChamp = hasChampion && i === 0;
        spawnModifiers[idx] = { isElite: true, isChampion: isChamp };
      }
    }
  }

  return { wave: w, isBossWave, spawns, spawnModifiers, hpScale, speedScale };
}

export function shouldSlimeSplit(kind: EnemyKind, wave: number): boolean {
  return kind === 'slime' && wave >= 2;
}

export function getEnemyBaseStats(kind: EnemyKind, hpScale = 1, speedScale = 1) {
  switch (kind) {
    case 'slime':
      return {
        hp: Math.round(42 * hpScale),
        speed: 26 * speedScale,
        radius: 6,
        xp: 14,
        coins: 2,
        score: 50,
        damage: 1,
      };
    case 'miniSlime':
      return {
        hp: Math.round(22 * hpScale),
        speed: 36 * speedScale,
        radius: 4,
        xp: 8,
        coins: 1,
        score: 30,
        damage: 1,
      };
    case 'skeleton':
      return {
        hp: Math.round(48 * hpScale),
        speed: 22 * speedScale,
        radius: 6,
        xp: 20,
        coins: 3,
        score: 80,
        damage: 1,
      };
    case 'bat':
      return {
        hp: Math.round(32 * hpScale),
        speed: 44 * speedScale,
        radius: 5,
        xp: 18,
        coins: 2,
        score: 70,
        damage: 1,
      };
    case 'boss':
      return {
        hp: Math.round(340 * hpScale),
        speed: 28 * Math.min(1.28, speedScale),
        radius: 10,
        xp: 120,
        coins: 20,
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
      coins: Math.round(base.coins * 4),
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
    coins: Math.round(base.coins * 2.5),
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
  classId: ClassId
): MeleeStrikeSpec[] {
  const cls = CLASS_DEFS[classId];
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
  damage: number
): ScheduledMeleeStrike[] {
  const isDual = Boolean(CLASS_DEFS[classId].dualArc);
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
  rng: () => number = Math.random
): Vec2 | null {
  if (existingLava.length >= MAX_LAVA_POOLS) return null;

  const candidates: Vec2[] = [];
  for (let row = 3; row <= 8; row++) {
    for (let col = 2; col <= 17; col++) {
      candidates.push({ x: col * TILE, y: row * TILE });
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
          timer: pool.permanent ? 0 : LAVA_ACTIVE_SECONDS,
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

export interface PersistedRecords {
  highScore: number;
  bestWave: number;
  muted: boolean;
  musicMuted: boolean;
  crt: boolean;
  selectedClass: ClassId;
}

const STORAGE_KEY = 'ember_crypt_records_v1';

export function loadRecords(): PersistedRecords {
  const fallback: PersistedRecords = {
    highScore: 0,
    bestWave: 0,
    muted: false,
    musicMuted: false,
    crt: true,
    selectedClass: 'knight',
  };
  try {
    if (typeof localStorage === 'undefined') return fallback;
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedRecords>;
    return {
      highScore: Number.isFinite(parsed.highScore) ? Math.max(0, Math.floor(parsed.highScore!)) : 0,
      bestWave: Number.isFinite(parsed.bestWave) ? Math.max(0, Math.floor(parsed.bestWave!)) : 0,
      muted: Boolean(parsed.muted),
      musicMuted: Boolean(parsed.musicMuted),
      crt: parsed.crt === undefined ? true : Boolean(parsed.crt),
      selectedClass: sanitizeClassId(parsed.selectedClass),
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
