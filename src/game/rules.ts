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
    desc: 'Add rear blade arc on attack',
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
    desc: '+35% sword damage & wider arc',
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

export interface ArenaLayout {
  pillars: PillarDef[];
  spikes: SpikeDef[];
  props: PropSlotDef[];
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

  const overlapsExisting = (
    x: number,
    y: number,
    size: number,
    minCenterGap: number,
    checkPillars = true,
    checkSpikes = true,
    checkProps = true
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
    if (overlapsExisting(spot.x, spot.y, 16, 44, true, false, false)) continue;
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
    if (overlapsExisting(spot.x, spot.y, 16, 30, true, true, false)) continue;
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
    if (overlapsExisting(spot.x, spot.y, 14, 26, true, true, true)) continue;
    const kind: 'crate' | 'pot' = rng() < 0.5 ? 'crate' : 'pot';
    props.push({ x: spot.x, y: spot.y, kind });
  }

  return { pillars, spikes, props };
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

export function createInitialStats(): PlayerStats {
  return {
    level: 1,
    xp: 0,
    xpToNext: xpThresholdForLevel(1),
    hp: 8,
    maxHp: 8,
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
  count = 3
): UpgradeDef[] {
  const eligible = UPGRADE_POOL.filter((u) => (currentUpgrades[u.id] ?? 0) < u.maxLevel);
  const pool = [...(eligible.length >= count ? eligible : UPGRADE_POOL)];
  const picks: UpgradeDef[] = [];

  while (picks.length < count && pool.length > 0) {
    const idx = Math.floor(rng() * pool.length);
    const clampedIdx = Math.max(0, Math.min(pool.length - 1, idx));
    picks.push(pool.splice(clampedIdx, 1)[0]);
  }
  return picks;
}

export function applyUpgrade(stats: PlayerStats, id: UpgradeId): PlayerStats {
  const prevLvl = stats.upgrades[id] ?? 0;
  const nextUpgrades = { ...stats.upgrades, [id]: prevLvl + 1 };
  let maxHp = stats.maxHp;
  let hp = stats.hp;

  if (id === 'max_heart') {
    maxHp = Math.min(16, maxHp + 2);
    hp = Math.min(maxHp, hp + 2);
  }

  return {
    ...stats,
    maxHp,
    hp,
    upgrades: nextUpgrades,
  };
}

export function computeDerivedCombat(upgrades: Partial<Record<UpgradeId, number>>) {
  const swift = upgrades.swift_boots ?? 0;
  const edge = upgrades.iron_edge ?? 0;
  const dash = upgrades.quick_dash ?? 0;
  const twin = upgrades.twin_slash ?? 0;
  const flame = upgrades.flame_trail ?? 0;
  const vamp = upgrades.vampiric_blade ?? 0;
  const lightning = upgrades.chain_lightning ?? 0;

  return {
    moveSpeed: 68 * (1 + swift * 0.16),
    slashDamage: Math.round(22 * (1 + edge * 0.35)),
    slashRadius: 24 + edge * 3,
    slashCooldown: Math.max(0.18, 0.27 - swift * 0.015),
    dashCooldown: Math.max(0.45, 0.92 * Math.pow(0.75, dash) * (1 - swift * 0.06)),
    dashInvuln: 0.24 + dash * 0.06,
    twinSlashLevel: twin,
    flameTrailLevel: flame,
    vampEveryKills: vamp > 0 ? Math.max(3, 7 - vamp) : 0,
    lightningLevel: lightning,
    lightningDamage: lightning > 0 ? 10 + lightning * 7 : 0,
  };
}

export interface WavePlan {
  wave: number;
  isBossWave: boolean;
  spawns: EnemyKind[];
  hpScale: number;
  speedScale: number;
}

export function buildWavePlan(wave: number): WavePlan {
  const w = Math.max(1, Math.floor(wave));
  const isBossWave = w % 5 === 0;
  const spawns: EnemyKind[] = [];
  const hpScale = 1 + (w - 1) * 0.12;
  const speedScale = Math.min(1.55, 1 + (w - 1) * 0.045);

  if (isBossWave) {
    spawns.push('boss');
    const escorts = Math.min(4, 1 + Math.floor(w / 5));
    for (let i = 0; i < escorts; i++) {
      spawns.push(i % 2 === 0 ? 'skeleton' : 'bat');
    }
    return { wave: w, isBossWave, spawns, hpScale, speedScale };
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
  }

  return { wave: w, isBossWave, spawns, hpScale, speedScale };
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
        coins: 2,
        score: 50,
        damage: 1,
      };
    case 'miniSlime':
      return {
        hp: Math.round(16 * hpScale),
        speed: 36 * speedScale,
        radius: 4,
        xp: 8,
        coins: 1,
        score: 30,
        damage: 1,
      };
    case 'skeleton':
      return {
        hp: Math.round(36 * hpScale),
        speed: 22 * speedScale,
        radius: 6,
        xp: 20,
        coins: 3,
        score: 80,
        damage: 1,
      };
    case 'bat':
      return {
        hp: Math.round(24 * hpScale),
        speed: 44 * speedScale,
        radius: 5,
        xp: 18,
        coins: 2,
        score: 70,
        damage: 1,
      };
    case 'boss':
      return {
        hp: Math.round(220 * hpScale),
        speed: 28 * Math.min(1.28, speedScale),
        radius: 10,
        xp: 110,
        coins: 18,
        score: 500,
        damage: 2,
      };
  }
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

export function isSpikePhaseDangerous(phase: number): 'off' | 'warn' | 'on' {
  // 4.2s full cycle: 0..2.2 off, 2.2..3.1 warn telegraph, 3.1..4.2 active spikes
  const t = ((phase % 4.2) + 4.2) % 4.2;
  if (t < 2.2) return 'off';
  if (t < 3.1) return 'warn';
  return 'on';
}

export interface PersistedRecords {
  highScore: number;
  bestWave: number;
  muted: boolean;
  crt: boolean;
}

const STORAGE_KEY = 'ember_crypt_records_v1';

export function loadRecords(): PersistedRecords {
  const fallback: PersistedRecords = {
    highScore: 0,
    bestWave: 0,
    muted: false,
    crt: true,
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
      crt: parsed.crt === undefined ? true : Boolean(parsed.crt),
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
