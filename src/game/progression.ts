import { addRun, RunLog, RunRecord, sanitizeRunLog } from './runLog';
import { MAX_TRIAL, sanitizeTrial } from './trials';
import { CLASS_WEAPONS, isSecondWeapon, sanitizeWeapon, WEAPON_DEFS, WeaponId } from './weapons';
import {
  BiomeId,
  BIOME_ORDER,
  BossKind,
  BOSS_KINDS,
  BOSS_RUSH_VICTORY_WAVE,
  getVictoryWaveForModifier,
  STANDARD_VICTORY_WAVE,
  ChamberDoorDef,
  CLASS_DEFS,
  CLASS_ORDER,
  ClassId,
  CURSE_DEFS,
  CURSE_ORDER,
  CurseId,
  DoorSide,
  EnemyKind,
  LocalScoreEntry,
  MAX_HIGH_SCORES,
  MerchantPedestal,
  POWERUP_ORDER,
  RoomShapeId,
  RunModifierId,
  RUN_MODIFIER_DEFS,
  RUN_MODIFIER_ORDER,
  TILE,
  compareHighScores,
  getDoorGeometry,
  sanitizeClassId,
  sanitizeInitials,
  sanitizeRoomShapeId,
  sanitizeRunModifier,
  UPGRADE_POOL,
  UpgradeId,
} from './rules';
import { GuideStepId, sanitizeGuideSeen } from './guide';
import { MAX_RELICS, RELIC_DEFS, RELIC_POOL, RelicId } from './relics';
import { sanitizeCharge } from './specials';
import { DICE_THROWS, isSurpriseKind, SURPRISE_KINDS, SurpriseKind } from './surpriseRooms';

// ============================================================
// DETERMINISTIC SEEDED RNG & DAILY RUN
// ============================================================

export function hashStringToSeed(input: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h === 0 ? 0x6d2b79f5 : h;
}

export function createSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getUtcDateKey(date: Date = new Date()): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export interface DailyRunConfig {
  dateKey: string;
  seed: number;
  modifier: RunModifierId;
  featuredClass: ClassId;
  label: string;
}

const DAILY_MODIFIER_POOL: readonly RunModifierId[] = [
  'standard',
  'boss_rush',
  'fast_waves',
  'glass_cannon',
  'hyper_gold',
  'no_hearts',
];

const DAILY_CLASS_POOL: readonly ClassId[] = ['knight', 'rogue', 'archer', 'mage'];

export function getDailyRunConfig(date: Date = new Date()): DailyRunConfig {
  const dateKey = getUtcDateKey(date);
  const seed = hashStringToSeed(`ember-crypt-daily:${dateKey}`);
  const rng = createSeededRng(seed);
  const modifier = DAILY_MODIFIER_POOL[Math.floor(rng() * DAILY_MODIFIER_POOL.length)];
  const featuredClass = DAILY_CLASS_POOL[Math.floor(rng() * DAILY_CLASS_POOL.length)];
  return {
    dateKey,
    seed,
    modifier,
    featuredClass,
    label: `${dateKey} · ${RUN_MODIFIER_DEFS[modifier].shortLabel}`,
  };
}

// ============================================================
// VICTORY MILESTONE
// ============================================================

export { BOSS_RUSH_VICTORY_WAVE, getVictoryWaveForModifier, STANDARD_VICTORY_WAVE };

export function isVictoryMilestoneWave(wave: number, modifier: RunModifierId): boolean {
  return wave >= getVictoryWaveForModifier(modifier);
}

// ============================================================
// UPGRADE SYNERGIES
// ============================================================

export interface UpgradeSynergyInfo {
  id: string;
  name: string;
  desc: string;
  accent: string;
  active: boolean;
  requiresLabel: string;
}

export function getUpgradeSynergies(
  upgrades: Partial<Record<UpgradeId, number>>,
  curses: readonly CurseId[] = []
): UpgradeSynergyInfo[] {
  const has = (id: UpgradeId) => (upgrades[id] ?? 0) > 0;
  const hasBurn = has('searing_brand') || has('flame_trail') || curses.includes('ember_tithe');
  const hasFrost = has('frostbite') || has('frost_nova');
  const hasLightning = has('chain_lightning');
  const hasTwin = has('twin_slash');
  const hasRicochet = has('ricochet');
  const hasCrit = has('wrath');
  const hasVamp = has('vampiric_blade');
  const hasEcho = has('echo_dash');

  return [
    {
      id: 'shatter',
      name: 'SHATTER',
      desc: 'Chain Lightning on chilled foes triggers bonus ice shatter burst.',
      accent: '#9cecff',
      active: hasFrost && hasLightning,
      requiresLabel: 'Frostbite + Chain Lightning',
    },
    {
      id: 'thermal_shock',
      name: 'THERMAL SHOCK',
      desc: 'Mixing burn & frost detonates shockwaves on enemies.',
      accent: '#f7cf4f',
      active: hasBurn && hasFrost,
      requiresLabel: 'Burn + Frostbite',
    },
    {
      id: 'wildfire',
      name: 'WILDFIRE',
      desc: 'Burning foes hit by dash flames ignite neighboring targets.',
      accent: '#e86a24',
      active: has('flame_trail') && (has('searing_brand') || hasEcho),
      requiresLabel: 'Flame Trail + Searing/Echo',
    },
    {
      id: 'storm_volley',
      name: 'STORM VOLLEY',
      desc: 'Extra strikes trigger extra bounces and chain lightning procs.',
      accent: '#38b6d6',
      active: hasTwin && (hasRicochet || hasLightning),
      requiresLabel: 'Twin Slash + Ricochet/Lightning',
    },
    {
      id: 'blood_wrath',
      name: 'CRIMSON REAPER',
      desc: 'Heavy crits & vampiric drains sustain deep endless waves.',
      accent: '#c92a3e',
      active: hasCrit && hasVamp,
      requiresLabel: 'Wrath + Vampiric Blade',
    },
    {
      id: 'burning_ward',
      name: 'BURNING WARD',
      desc: 'Ember Ward sets every foe it touches on fire.',
      accent: '#ff9a3d',
      active: has('ember_ward') && hasBurn,
      requiresLabel: 'Ember Ward + Burn',
    },
    {
      id: 'frozen_briar',
      name: 'FROZEN BRIAR',
      desc: 'Thornmail chills the foes it strikes.',
      accent: '#7fdcff',
      active: has('thornmail') && hasFrost,
      requiresLabel: 'Thornmail + Frostbite/Nova',
    },
    {
      id: 'headsman',
      name: 'HEADSMAN',
      desc: 'Executioner works on foes below half health.',
      accent: '#c92a3e',
      active: has('executioner') && has('patient_blade'),
      requiresLabel: 'Executioner + Patient Blade',
    },
  ];
}

// ============================================================
// FEATS / ACHIEVEMENTS & CODEX DEFINITIONS
// ============================================================

export type FeatId =
  | 'first_blood'
  | 'slayer_100'
  | 'unscathed_wave'
  | 'boss_slayer'
  | 'all_bosses'
  | 'crypt_victor'
  | 'combo_legend'
  | 'cursed_pact'
  | 'merchant_patron'
  | 'overgeared'
  | 'daily_runner'
  | 'synergy_master'
  | 'tyrant_slain'
  | 'last_standing'
  | 'grand_finish'
  | 'mirror_breaker'
  | 'soul_mercy'
  | 'hammer_oath'
  | 'katana_flow'
  | 'pyre_keeper'
  | 'dead_eye';

export type FeatReward =
  | { kind: 'class'; classId: ClassId }
  | { kind: 'upgrade'; upgradeId: UpgradeId }
  | { kind: 'weapon'; weaponId: WeaponId };

export interface FeatDef {
  id: FeatId;
  name: string;
  desc: string;
  accent: string;
  reward: FeatReward;
}

export const FEAT_DEFS: readonly FeatDef[] = [
  { id: 'first_blood', name: 'FIRST BLOOD', desc: 'Defeat your first crypt foe.', accent: '#e86a24', reward: { kind: 'upgrade', upgradeId: 'quick_dash' } },
  { id: 'slayer_100', name: 'CENTURION', desc: 'Defeat 100 foes across all runs.', accent: '#f7cf4f', reward: { kind: 'class', classId: 'archer' } },
  { id: 'unscathed_wave', name: 'UNSCATHED', desc: 'Clear any wave without taking damage.', accent: '#6de058', reward: { kind: 'class', classId: 'rogue' } },
  { id: 'boss_slayer', name: 'WARDEN BANE', desc: 'Defeat any crypt boss.', accent: '#c92a3e', reward: { kind: 'class', classId: 'mage' } },
  { id: 'all_bosses', name: 'PANTHEON', desc: 'Defeat all 5 unique bosses.', accent: '#f7cf4f', reward: { kind: 'upgrade', upgradeId: 'wrath' } },
  { id: 'crypt_victor', name: 'EMBER VICTOR', desc: 'Reach the Victory milestone.', accent: '#f7cf4f', reward: { kind: 'upgrade', upgradeId: 'twin_slash' } },
  { id: 'combo_legend', name: 'UNSTOPPABLE', desc: 'Reach a 25+ hit combo.', accent: '#ff7b3b', reward: { kind: 'upgrade', upgradeId: 'combo_guard' } },
  { id: 'cursed_pact', name: 'DARK PACT', desc: 'Accept a shrine curse.', accent: '#8d48c4', reward: { kind: 'upgrade', upgradeId: 'vampiric_blade' } },
  { id: 'merchant_patron', name: 'PATRON', desc: 'Buy from the Ember Merchant.', accent: '#f7cf4f', reward: { kind: 'upgrade', upgradeId: 'gilded_greed' } },
  { id: 'overgeared', name: 'ARSENAL', desc: 'Hold 6 or more upgrade levels.', accent: '#38b6d6', reward: { kind: 'upgrade', upgradeId: 'iron_edge' } },
  { id: 'daily_runner', name: 'DAILY DELVER', desc: 'Finish a Daily Seed run.', accent: '#38b6d6', reward: { kind: 'upgrade', upgradeId: 'swift_boots' } },
  { id: 'synergy_master', name: 'ALCHEMIST', desc: 'Activate an upgrade synergy.', accent: '#9cecff', reward: { kind: 'upgrade', upgradeId: 'chain_lightning' } },
  { id: 'tyrant_slain', name: 'KINGBREAKER', desc: 'Defeat the Ember Tyrant.', accent: '#ff7b3b', reward: { kind: 'upgrade', upgradeId: 'searing_brand' } },
  { id: 'last_standing', name: 'LAST ONE STANDING', desc: 'Outlive a survival room.', accent: '#ff6b81', reward: { kind: 'upgrade', upgradeId: 'thornmail' } },
  { id: 'grand_finish', name: 'GRAND FINISH', desc: 'Defeat a boss with a special move.', accent: '#a86be0', reward: { kind: 'upgrade', upgradeId: 'unleashed' } },
  { id: 'mirror_breaker', name: 'MIRROR BREAKER', desc: 'Beat your own shadow in the dark mirror.', accent: '#b79bf0', reward: { kind: 'upgrade', upgradeId: 'rising_fury' } },
  { id: 'soul_mercy', name: 'MERCY', desc: 'Pay in blood to free a trapped soul.', accent: '#8fd3e8', reward: { kind: 'upgrade', upgradeId: 'ember_ward' } },
  { id: 'hammer_oath', name: 'HAMMER OATH', desc: 'Defeat a boss as the Knight.', accent: '#ffb35c', reward: { kind: 'weapon', weaponId: 'warhammer' } },
  { id: 'katana_flow', name: 'FLOWING BLADE', desc: 'Reach a 20 hit combo as the Rogue.', accent: '#e8edff', reward: { kind: 'weapon', weaponId: 'katana' } },
  { id: 'pyre_keeper', name: 'PYRE KEEPER', desc: 'Defeat 4 foes with one Ring of Fire.', accent: '#ff8a3b', reward: { kind: 'weapon', weaponId: 'flame_staff' } },
  { id: 'dead_eye', name: 'DEAD EYE', desc: 'Clear a wave from 5 on unhurt as the Archer.', accent: '#cfd8a8', reward: { kind: 'weapon', weaponId: 'crossbow' } },
];

/** What the feats that earn a weapon ask for. */
export const KATANA_COMBO = 20;
export const PYRE_KILLS = 4;
export const DEAD_EYE_WAVE = 5;

export interface CodexEnemyDef {
  kind: Exclude<EnemyKind, 'boss'>;
  name: string;
  trait: string;
  accent: string;
}

export const CODEX_ENEMIES: readonly CodexEnemyDef[] = [
  { kind: 'slime', name: 'CRYPT SLIME', trait: 'Splits into mini slimes in Wave 2+.', accent: '#6de058' },
  { kind: 'miniSlime', name: 'SLIMELET', trait: 'Fast fragment born from larger slimes.', accent: '#6de058' },
  { kind: 'skeleton', name: 'BONE THROWER', trait: 'Hurls spinning boomerang bones that curve back.', accent: '#f4eedc' },
  { kind: 'bat', name: 'GLOOM BAT', trait: 'Flies over chasms and swoops in tight packs.', accent: '#8d48c4' },
  { kind: 'shieldbearer', name: 'SHIELDBEARER', trait: 'Blocks frontal hits; flank or blast behind.', accent: '#9ea2b8' },
  { kind: 'volatile', name: 'VOLATILE IMP', trait: 'Fuses near you and explodes, hurting foes too.', accent: '#e86a24' },
  { kind: 'cinderToad', name: 'CINDER TOAD', trait: 'Magma only. Lobs lava at your feet that burns foes too.', accent: '#ff9c3b' },
  { kind: 'tombShade', name: 'TOMB SHADE', trait: 'Crypt only. Fades away and strikes from the marked spot.', accent: '#b79bf0' },
  { kind: 'sporecap', name: 'SPORECAP', trait: 'Moss only. Its spore cloud hurts you and heals foes.', accent: '#e0668c' },
  { kind: 'rimeRam', name: 'RIME RAM', trait: 'Frost only. Charges, bounces off walls, then gets dizzy.', accent: '#8fd3f0' },
  { kind: 'mirrorShade', name: 'YOUR SHADOW', trait: 'Dark Mirror only. Fights with your weapon. Every third attack is a quake.', accent: '#a86be0' },
  { kind: 'gravebinder', name: 'GRAVEBINDER', trait: 'Wave 10+. Raises the dead, who fall when it does.', accent: '#6fe0a8' },
  { kind: 'cryptColossus', name: 'CRYPT COLOSSUS', trait: 'Wave 10+. Armour halves damage until it slams and rests.', accent: '#c3cbdc' },
  { kind: 'lanternWisp', name: 'LANTERN WISP', trait: 'Wave 10+. Marks a line, then burns it. Walls stop the beam.', accent: '#ffe08a' },
];

export interface CodexBossDef {
  kind: BossKind;
  name: string;
  biome: BiomeId;
  trait: string;
  accent: string;
}

export const CODEX_BOSSES: readonly CodexBossDef[] = [
  { kind: 'crypt_knight', name: 'CRYPT KNIGHT', biome: 'crypt', trait: 'Heavy charge lanes & radial slam shockwaves.', accent: '#c92a3e' },
  { kind: 'magma_golem', name: 'MAGMA GOLEM', biome: 'magma', trait: 'Erupts molten pools and fires ember arcs.', accent: '#e86a24' },
  { kind: 'bone_lich', name: 'BONE LICH', biome: 'crypt', trait: 'Summons skeletons and launches soul volleys.', accent: '#8d48c4' },
  { kind: 'frost_warden', name: 'FROST WARDEN', biome: 'frost', trait: 'Freezing ring slams & sweeping glacial lanes.', accent: '#38b6d6' },
  { kind: 'briar_sovereign', name: 'BRIAR SOVEREIGN', biome: 'moss', trait: 'Summon circles & 3-ray briar volleys.', accent: '#6de058' },
  { kind: 'ember_tyrant', name: 'EMBER TYRANT', biome: 'magma', trait: 'Final boss. Wakes once all five wardens have fallen.', accent: '#ff7b3b' },
];

// ============================================================
// PROGRESSION PERSISTENCE
// ============================================================

const PROGRESSION_STORAGE_KEY = 'ember_crypt_progression_v1';

export interface ProgressionData extends RunLog {
  discoveredEnemies: Exclude<EnemyKind, 'boss'>[];
  discoveredBosses: BossKind[];
  defeatedBosses: BossKind[];
  discoveredUpgrades: UpgradeId[];
  discoveredCurses: CurseId[];
  discoveredRelics: RelicId[];
  /** Surprise rooms the player has walked into. */
  discoveredRooms: SurpriseKind[];
  unlockedFeats: FeatId[];
  totalKills: number;
  totalRuns: number;
  victories: number;
  bestCombo: number;
  merchantBuys: number;
  hasMetMerchant?: boolean;
  /** The panel for the fifth stone has been shown. */
  awakeningSeen?: boolean;
  /** Hints of the first-run guide that are done with. */
  guideSeen: GuideStepId[];
  /** Set for players from before classes had to be unlocked, who keep all of them. */
  allClassesUnlocked: boolean;
  startingUpgrade: UpgradeId | null;
  /** The weapon picked for each hero; heroes left out carry their first one. */
  weapons: Partial<Record<ClassId, WeaponId>>;
  /** The highest trial open to the player; the first win opens one. */
  trialsOpen: number;
  selectedTrial: number;
  dailyBestScore: Record<string, number>;
  dailyHighScores: LocalScoreEntry[];
  dailyHighScoresByDate: Record<string, LocalScoreEntry[]>;
}

export function createEmptyProgression(): ProgressionData {
  return {
    discoveredEnemies: [],
    discoveredBosses: [],
    defeatedBosses: [],
    discoveredUpgrades: [],
    discoveredCurses: [],
    discoveredRelics: [],
    discoveredRooms: [],
    unlockedFeats: [],
    totalKills: 0,
    totalRuns: 0,
    victories: 0,
    bestCombo: 0,
    merchantBuys: 0,
    hasMetMerchant: false,
    awakeningSeen: false,
    guideSeen: [],
    allClassesUnlocked: false,
    startingUpgrade: null,
    weapons: {},
    trialsOpen: 0,
    selectedTrial: 0,
    runs: [],
    bestRuns: {},
    dailyBestScore: {},
    dailyHighScores: [],
    dailyHighScoresByDate: {},
  };
}

const VALID_ENEMY_SET = new Set<string>(CODEX_ENEMIES.map((e) => e.kind));
const VALID_BOSS_SET = new Set<string>(CODEX_BOSSES.map((b) => b.kind));
const VALID_UPGRADE_SET = new Set<string>(UPGRADE_POOL.map((u) => u.id));
const VALID_CURSE_SET = new Set<string>(CURSE_ORDER);
const VALID_RELIC_SET = new Set<string>(Object.keys(RELIC_DEFS));
const CODEX_RELIC_SET = new Set<string>(RELIC_POOL);
const VALID_FEAT_SET = new Set<string>(FEAT_DEFS.map((f) => f.id));

function uniqueStrings<T extends string>(raw: unknown, allowed: Set<string>): T[] {
  if (!Array.isArray(raw)) return [];
  const out: T[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    if (typeof item === 'string' && allowed.has(item) && !seen.has(item)) {
      seen.add(item);
      out.push(item as T);
    }
  }
  return out;
}

function sanitizeDailyScoreList(raw: unknown): LocalScoreEntry[] {
  if (!Array.isArray(raw)) return [];
  const parsed: LocalScoreEntry[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const score = Number.isFinite(item.score) ? Math.max(0, Math.floor(item.score)) : 0;
    if (score <= 0) continue;
    parsed.push({
      id: typeof item.id === 'string' && item.id.trim() ? item.id.slice(0, 64) : `daily_${parsed.length}`,
      initials: sanitizeInitials(item.initials) || 'HERO',
      score,
      wave: Number.isFinite(item.wave) ? Math.max(1, Math.floor(item.wave)) : 1,
      kills: Number.isFinite(item.kills) ? Math.max(0, Math.floor(item.kills)) : 0,
      gold: Number.isFinite(item.gold) ? Math.max(0, Math.floor(item.gold)) : 0,
      classId: sanitizeClassId(item.classId),
      mode: item.mode === 'coop' ? 'coop' : 'solo',
      modifier: sanitizeRunModifier(item.modifier),
      createdAt: Number.isFinite(item.createdAt) ? item.createdAt : 0,
    });
  }
  parsed.sort(compareHighScores);
  const deduped: LocalScoreEntry[] = [];
  const seenIds = new Set<string>();
  for (const entry of parsed) {
    if (seenIds.has(entry.id)) continue;
    seenIds.add(entry.id);
    deduped.push(entry);
    if (deduped.length >= MAX_HIGH_SCORES) break;
  }
  return deduped;
}

export function getDailyScoresForDate(
  data: ProgressionData | undefined,
  dateKey?: string | null
): LocalScoreEntry[] {
  if (!data) return [];
  if (dateKey && /^\d{4}-\d{2}-\d{2}$/.test(dateKey)) {
    return data.dailyHighScoresByDate?.[dateKey] ?? [];
  }
  return data.dailyHighScores ?? [];
}

export function sanitizeProgression(p: Partial<ProgressionData>): ProgressionData {
  const dailyBest: Record<string, number> = {};
  if (p.dailyBestScore && typeof p.dailyBestScore === 'object') {
    for (const [k, v] of Object.entries(p.dailyBestScore)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(k) && typeof v === 'number' && Number.isFinite(v) && v >= 0) {
        dailyBest[k] = Math.floor(v);
      }
    }
  }
  const dailyScores = sanitizeDailyScoreList(p.dailyHighScores);
  const dailyByDate: Record<string, LocalScoreEntry[]> = {};
  if (p.dailyHighScoresByDate && typeof p.dailyHighScoresByDate === 'object') {
    for (const [k, v] of Object.entries(p.dailyHighScoresByDate)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) continue;
      const cleanList = sanitizeDailyScoreList(v);
      if (cleanList.length > 0) {
        dailyByDate[k] = cleanList;
      }
    }
  }
  const unlockedFeats = uniqueStrings<FeatId>(p.unlockedFeats, VALID_FEAT_SET);
  const startingUpgrade = p.startingUpgrade ?? null;
  const victories = sanitizeCount(p.victories);
  // Wins from before trials existed open the first one
  const trialsOpen = Math.max(sanitizeTrial(p.trialsOpen), victories > 0 ? 1 : 0);
  const weapons: ProgressionData['weapons'] = {};
  for (const id of CLASS_ORDER) {
    const weapon = sanitizeWeapon(id, p.weapons?.[id]);
    if (isSecondWeapon(id, weapon) && isWeaponUnlocked({ unlockedFeats }, weapon)) weapons[id] = weapon;
  }
  return {
    discoveredEnemies: uniqueStrings<Exclude<EnemyKind, 'boss'>>(p.discoveredEnemies, VALID_ENEMY_SET),
    discoveredBosses: uniqueStrings<BossKind>(p.discoveredBosses, VALID_BOSS_SET),
    defeatedBosses: uniqueStrings<BossKind>(p.defeatedBosses, VALID_BOSS_SET),
    discoveredUpgrades: uniqueStrings<UpgradeId>(p.discoveredUpgrades, VALID_UPGRADE_SET),
    discoveredCurses: uniqueStrings<CurseId>(p.discoveredCurses, VALID_CURSE_SET),
    discoveredRelics: uniqueStrings<RelicId>(p.discoveredRelics, CODEX_RELIC_SET),
    discoveredRooms: uniqueStrings<SurpriseKind>(p.discoveredRooms, new Set<string>(SURPRISE_KINDS)),
    unlockedFeats,
    totalKills: Number.isFinite(p.totalKills) ? Math.max(0, Math.floor(p.totalKills!)) : 0,
    totalRuns: Number.isFinite(p.totalRuns) ? Math.max(0, Math.floor(p.totalRuns!)) : 0,
    victories,
    bestCombo: Number.isFinite(p.bestCombo) ? Math.max(0, Math.floor(p.bestCombo!)) : 0,
    merchantBuys: Number.isFinite(p.merchantBuys) ? Math.max(0, Math.floor(p.merchantBuys!)) : 0,
    hasMetMerchant: Boolean(p.hasMetMerchant),
    awakeningSeen: Boolean(p.awakeningSeen),
    guideSeen: sanitizeGuideSeen(p.guideSeen, true),
    // Saves without this field are from before classes had to be unlocked
    allClassesUnlocked: p.allClassesUnlocked === undefined || Boolean(p.allClassesUnlocked),
    startingUpgrade:
      startingUpgrade && getUnlockedStartingUpgrades({ unlockedFeats }).includes(startingUpgrade)
        ? startingUpgrade
        : null,
    weapons,
    trialsOpen,
    selectedTrial: Math.min(trialsOpen, sanitizeTrial(p.selectedTrial)),
    ...sanitizeRunLog(p.runs, p.bestRuns, {
      upgrades: sanitizeUpgradeLevels,
      curses: (raw) => uniqueStrings<CurseId>(raw, VALID_CURSE_SET),
      relics: (raw) => uniqueStrings<RelicId>(raw, VALID_RELIC_SET),
    }),
    dailyBestScore: dailyBest,
    dailyHighScores: dailyScores,
    dailyHighScoresByDate: dailyByDate,
  };
}

/** `hasPlayedBefore` covers players with saved scores but no saved progression. */
export function loadProgression(hasPlayedBefore = false): ProgressionData {
  const empty = createEmptyProgression();
  empty.allClassesUnlocked = hasPlayedBefore;
  empty.guideSeen = sanitizeGuideSeen(undefined, hasPlayedBefore);
  try {
    if (typeof localStorage === 'undefined') return empty;
    const raw = localStorage.getItem(PROGRESSION_STORAGE_KEY);
    if (!raw) return empty;
    return sanitizeProgression(JSON.parse(raw));
  } catch {
    return empty;
  }
}

export function saveProgression(data: ProgressionData): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(PROGRESSION_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

export function unlockFeat(data: ProgressionData, id: FeatId): boolean {
  if (data.unlockedFeats.includes(id)) return false;
  data.unlockedFeats.push(id);
  return true;
}

/** The feat a class is locked behind, or null for a class that is always open. */
export function getClassUnlockFeat(classId: ClassId): FeatDef | null {
  return (
    FEAT_DEFS.find((f) => f.reward.kind === 'class' && f.reward.classId === classId) ?? null
  );
}

export function isClassUnlocked(
  data: Pick<ProgressionData, 'unlockedFeats' | 'allClassesUnlocked'>,
  classId: ClassId
): boolean {
  const feat = getClassUnlockFeat(classId);
  return data.allClassesUnlocked || !feat || data.unlockedFeats.includes(feat.id);
}

/** Next unlocked class in the given direction, for keyboard selection. */
export function getAdjacentUnlockedClass(
  data: Pick<ProgressionData, 'unlockedFeats' | 'allClassesUnlocked'>,
  current: ClassId,
  step: 1 | -1
): ClassId {
  const open = CLASS_ORDER.filter((id) => id === current || isClassUnlocked(data, id));
  return open[(open.indexOf(current) + step + open.length) % open.length];
}

/** The feat that earns a weapon, or null for a hero's first one. */
export function getWeaponUnlockFeat(weapon: WeaponId): FeatDef | null {
  return FEAT_DEFS.find((f) => f.reward.kind === 'weapon' && f.reward.weaponId === weapon) ?? null;
}

export function isWeaponUnlocked(data: Pick<ProgressionData, 'unlockedFeats'>, weapon: WeaponId): boolean {
  const feat = getWeaponUnlockFeat(weapon);
  return !feat || data.unlockedFeats.includes(feat.id);
}

/** What a hero starts a run with. */
export function getChosenWeapon(
  data: Pick<ProgressionData, 'unlockedFeats' | 'weapons'>,
  classId: ClassId
): WeaponId {
  const weapon = sanitizeWeapon(classId, data.weapons[classId]);
  return isWeaponUnlocked(data, weapon) ? weapon : CLASS_WEAPONS[classId][0];
}

/** Any first win opens trial 1; after that a Standard win on the hardest open trial opens the next. Returns the trial it opened, or 0. */
export function openNextTrial(data: ProgressionData, wonTrial: number, modifier: RunModifierId): number {
  if (data.trialsOpen >= MAX_TRIAL) return 0;
  if (data.trialsOpen > 0 && (modifier !== 'standard' || wonTrial < data.trialsOpen)) return 0;
  data.trialsOpen += 1;
  return data.trialsOpen;
}

export function recordRun(data: ProgressionData, run: RunRecord): void {
  addRun(data, run);
}

export function getUnlockedStartingUpgrades(
  data: Pick<ProgressionData, 'unlockedFeats'>
): UpgradeId[] {
  return FEAT_DEFS.flatMap((f) =>
    f.reward.kind === 'upgrade' && data.unlockedFeats.includes(f.id) ? [f.reward.upgradeId] : []
  );
}

export function getFeatRewardLabel(feat: FeatDef): string {
  const { reward } = feat;
  if (reward.kind === 'class') return `${CLASS_DEFS[reward.classId].name} CLASS`;
  if (reward.kind === 'weapon') {
    const weapon = WEAPON_DEFS[reward.weaponId];
    return `${CLASS_DEFS[weapon.classId].name}'S ${weapon.name}`;
  }
  const upgrade = UPGRADE_POOL.find((u) => u.id === reward.upgradeId);
  return `START WITH ${upgrade?.name ?? reward.upgradeId}`;
}

export function recordProgressionEnemySeen(
  data: ProgressionData,
  kind: EnemyKind,
  bossKind?: BossKind
): boolean {
  if (kind === 'boss') {
    if (bossKind && VALID_BOSS_SET.has(bossKind) && !data.discoveredBosses.includes(bossKind)) {
      data.discoveredBosses.push(bossKind);
      return true;
    }
    return false;
  }
  if (!data.discoveredEnemies.includes(kind)) {
    data.discoveredEnemies.push(kind);
    return true;
  }
  return false;
}

export function recordProgressionBossDefeated(data: ProgressionData, bossKind?: BossKind): FeatId[] {
  const newlyUnlocked: FeatId[] = [];
  if (bossKind && !data.discoveredBosses.includes(bossKind)) {
    data.discoveredBosses.push(bossKind);
  }
  if (bossKind && !data.defeatedBosses.includes(bossKind)) {
    data.defeatedBosses.push(bossKind);
  }
  if (unlockFeat(data, 'boss_slayer')) newlyUnlocked.push('boss_slayer');
  if (BOSS_KINDS.every((b) => data.defeatedBosses.includes(b)) && unlockFeat(data, 'all_bosses')) {
    newlyUnlocked.push('all_bosses');
  }
  if (bossKind === 'ember_tyrant' && unlockFeat(data, 'tyrant_slain')) {
    newlyUnlocked.push('tyrant_slain');
  }
  return newlyUnlocked;
}

export function insertDailyHighScore(
  data: ProgressionData,
  entry: LocalScoreEntry,
  dateKey: string,
  limit = MAX_HIGH_SCORES
): ProgressionData {
  const cleanScore = Math.max(0, Math.floor(entry.score));
  if (cleanScore <= 0) return data;
  const maxEntries = Math.max(0, limit);
  const cleanEntry: LocalScoreEntry = { ...entry, score: cleanScore };
  const nextDailyBest = { ...data.dailyBestScore };
  if (cleanScore > (nextDailyBest[dateKey] ?? 0)) {
    nextDailyBest[dateKey] = cleanScore;
  }
  const existingGlobal = data.dailyHighScores.filter((e) => e.id !== entry.id);
  existingGlobal.push(cleanEntry);
  existingGlobal.sort(compareHighScores);

  const nextByDate = { ...(data.dailyHighScoresByDate ?? {}) };
  const dateList = (nextByDate[dateKey] ?? []).filter((e) => e.id !== entry.id);
  dateList.push(cleanEntry);
  dateList.sort(compareHighScores);
  nextByDate[dateKey] = dateList.slice(0, maxEntries);

  return {
    ...data,
    dailyBestScore: nextDailyBest,
    dailyHighScores: existingGlobal.slice(0, maxEntries),
    dailyHighScoresByDate: nextByDate,
  };
}

// ============================================================
// MID-RUN SOLO CHECKPOINT SAVE / RESUME
// ============================================================

const SAVED_RUN_STORAGE_KEY = 'ember_crypt_saved_run_v1';

export interface SavedSoloRun {
  version: 1;
  savedAt: number;
  classId: ClassId;
  weapon: WeaponId;
  modifier: RunModifierId;
  trial: number;
  /** Time played so far. */
  seconds: number;
  dailyDateKey: string | null;
  runSeed: number;
  wave: number;
  hp: number;
  maxHp: number;
  xp: number;
  xpToNext: number;
  level: number;
  coins: number;
  kills: number;
  score: number;
  maxCombo: number;
  upgrades: Partial<Record<UpgradeId, number>>;
  curses: CurseId[];
  relics?: RelicId[];
  biome: BiomeId;
  roomShape: RoomShapeId;
  entrySide: DoorSide;
  victoryShown: boolean;
  tyrantSlain?: boolean;
  endlessActive: boolean;
  inMerchantRoom?: boolean;
  /** The surprise room the hero is in, and whether it is over. */
  surprise?: { kind: SurpriseKind; done: boolean; throwsLeft?: number };
  /** How full the special meter is; co-op keeps one per hero instead. */
  specialCharge?: number;
  pendingUpgradeIds?: UpgradeId[];
  /** Boss rolled for this wave, so resuming cannot re-roll it. */
  bossKind?: BossKind;
  /** The wave is already beaten: resume at the open doors instead of replaying it. */
  waveCleared?: boolean;
  doors?: ChamberDoorDef[];
  pedestals?: MerchantPedestal[];
  merchantRerollCount?: number;
  merchantBuysInVisit?: number;
}

const VALID_BIOME_SET = new Set<string>(BIOME_ORDER);
const VALID_SIDE_SET = new Set<string>(['north', 'south', 'east', 'west']);

const VALID_POWERUP_SET = new Set<string>(POWERUP_ORDER);
const VALID_PEDESTAL_SET = new Set<string>([
  'supply_heart',
  'supply_powerup',
  'supply_xp',
  'upgrade',
  'reroll',
  'shrine',
  'relic',
  'chest',
  'soul_free',
  'soul_take',
  'mirror',
  'stake_gold',
  'stake_blood',
]);

export function sanitizeCount(raw: unknown): number {
  return typeof raw === 'number' && Number.isFinite(raw) ? Math.max(0, Math.floor(raw)) : 0;
}

function sanitizeBossKind(raw: unknown): BossKind | undefined {
  return typeof raw === 'string' && VALID_BOSS_SET.has(raw) ? (raw as BossKind) : undefined;
}

function sanitizeSavedDoors(raw: unknown): ChamberDoorDef[] {
  if (!Array.isArray(raw)) return [];
  const doors: ChamberDoorDef[] = [];
  for (const d of raw.slice(0, 4)) {
    if (!d || !VALID_SIDE_SET.has(d.side) || !VALID_BIOME_SET.has(d.targetBiome)) continue;
    const side = d.side as DoorSide;
    const targetBossKind = sanitizeBossKind(d.targetBossKind);
    doors.push({
      id: doors.length + 1,
      side,
      ...getDoorGeometry(side),
      targetBiome: d.targetBiome as BiomeId,
      targetShape: sanitizeRoomShapeId(d.targetShape),
      isBossDoor: Boolean(d.isBossDoor),
      ...(targetBossKind ? { targetBossKind } : {}),
      ...(d.isMerchantDoor ? { isMerchantDoor: true } : {}),
      ...(isSurpriseKind(d.surprise) ? { surprise: d.surprise } : {}),
    });
  }
  return doors;
}

function sanitizeSavedPedestals(raw: unknown): MerchantPedestal[] {
  if (!Array.isArray(raw)) return [];
  const pedestals: MerchantPedestal[] = [];
  for (const p of raw.slice(0, 6)) {
    if (!p || !VALID_PEDESTAL_SET.has(p.kind)) continue;
    if (!Number.isFinite(p.x) || !Number.isFinite(p.y) || !Number.isFinite(p.cost)) continue;
    if (p.kind === 'upgrade' && !VALID_UPGRADE_SET.has(p.upgradeId)) continue;
    if (p.kind === 'supply_powerup' && !VALID_POWERUP_SET.has(p.powerUpId)) continue;
    if (p.kind === 'shrine' && !VALID_CURSE_SET.has(p.curseId)) continue;
    if (p.kind === 'relic' && !VALID_RELIC_SET.has(p.relicId)) continue;
    pedestals.push({
      id: pedestals.length + 1,
      kind: p.kind,
      x: p.x,
      y: p.y,
      cost: sanitizeCount(p.cost),
      purchased: Boolean(p.purchased),
      progress: 0,
      ...(p.kind === 'upgrade' ? { upgradeId: p.upgradeId } : {}),
      ...(p.kind === 'supply_powerup' ? { powerUpId: p.powerUpId } : {}),
      ...(p.kind === 'shrine' ? { curseId: p.curseId } : {}),
      ...(p.kind === 'relic' ? { relicId: p.relicId } : {}),
      label: String(p.label ?? '').slice(0, 40),
      subLabel: String(p.subLabel ?? '').slice(0, 120),
      accent: /^#[0-9a-f]{3,8}$/i.test(p.accent) ? p.accent : '#f4eedc',
    });
  }
  return pedestals;
}

export function sanitizeUpgradeIds(raw: unknown): UpgradeId[] {
  return uniqueStrings<UpgradeId>(raw, VALID_UPGRADE_SET);
}

export function sanitizeUpgradeLevels(raw: unknown): Partial<Record<UpgradeId, number>> {
  const upgrades: Partial<Record<UpgradeId, number>> = {};
  if (!raw || typeof raw !== 'object') return upgrades;
  for (const [k, v] of Object.entries(raw)) {
    if (VALID_UPGRADE_SET.has(k) && typeof v === 'number' && Number.isFinite(v) && v > 0) {
      upgrades[k as UpgradeId] = Math.min(20, Math.floor(v));
    }
  }
  return upgrades;
}

export function sanitizeSavedSoloRun(raw: unknown): SavedSoloRun | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Partial<SavedSoloRun>;
  if (r.version !== 1) return null;
  const wave = typeof r.wave === 'number' && Number.isFinite(r.wave) ? Math.max(1, Math.floor(r.wave)) : 1;
  const maxHp = typeof r.maxHp === 'number' && Number.isFinite(r.maxHp) ? Math.max(2, Math.floor(r.maxHp)) : 8;
  const hp = typeof r.hp === 'number' && Number.isFinite(r.hp) ? Math.max(1, Math.min(maxHp, Math.floor(r.hp))) : maxHp;
  const upgrades = sanitizeUpgradeLevels(r.upgrades);
  const curses = uniqueStrings<CurseId>(r.curses, VALID_CURSE_SET);
  const modifier =
    typeof r.modifier === 'string' && (RUN_MODIFIER_ORDER as readonly string[]).includes(r.modifier)
      ? (r.modifier as RunModifierId)
      : 'standard';
  const biome = typeof r.biome === 'string' && VALID_BIOME_SET.has(r.biome) ? (r.biome as BiomeId) : 'crypt';
  const roomShape = sanitizeRoomShapeId(r.roomShape);
  const entrySide =
    typeof r.entrySide === 'string' && VALID_SIDE_SET.has(r.entrySide)
      ? (r.entrySide as DoorSide)
      : 'south';
  const dailyDateKey =
    typeof r.dailyDateKey === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.dailyDateKey)
      ? r.dailyDateKey
      : null;

  const pendingUpgradeIds = sanitizeUpgradeIds(r.pendingUpgradeIds).slice(0, 3);
  const bossKind = sanitizeBossKind(r.bossKind);
  return {
    version: 1,
    savedAt: typeof r.savedAt === 'number' && Number.isFinite(r.savedAt) ? r.savedAt : Date.now(),
    classId: sanitizeClassId(r.classId),
    weapon: sanitizeWeapon(sanitizeClassId(r.classId), r.weapon),
    modifier,
    trial: modifier === 'standard' ? sanitizeTrial(r.trial) : 0,
    seconds: sanitizeCount(r.seconds),
    dailyDateKey,
    runSeed: typeof r.runSeed === 'number' && Number.isFinite(r.runSeed) ? r.runSeed >>> 0 : 0,
    wave,
    hp,
    maxHp,
    xp: typeof r.xp === 'number' && Number.isFinite(r.xp) ? Math.max(0, Math.floor(r.xp)) : 0,
    xpToNext:
      typeof r.xpToNext === 'number' && Number.isFinite(r.xpToNext)
        ? Math.max(10, Math.floor(r.xpToNext))
        : 25,
    level: typeof r.level === 'number' && Number.isFinite(r.level) ? Math.max(1, Math.floor(r.level)) : 1,
    coins: typeof r.coins === 'number' && Number.isFinite(r.coins) ? Math.max(0, Math.floor(r.coins)) : 0,
    kills: typeof r.kills === 'number' && Number.isFinite(r.kills) ? Math.max(0, Math.floor(r.kills)) : 0,
    score: typeof r.score === 'number' && Number.isFinite(r.score) ? Math.max(0, Math.floor(r.score)) : 0,
    maxCombo:
      typeof r.maxCombo === 'number' && Number.isFinite(r.maxCombo) ? Math.max(0, Math.floor(r.maxCombo)) : 0,
    upgrades,
    curses,
    relics: uniqueStrings<RelicId>(r.relics, VALID_RELIC_SET).slice(0, MAX_RELICS),
    biome,
    roomShape,
    entrySide,
    victoryShown: Boolean(r.victoryShown),
    // Older saves only knew one victory, and that was over the Tyrant
    tyrantSlain: Boolean(r.tyrantSlain ?? r.victoryShown),
    endlessActive: Boolean(r.endlessActive),
    inMerchantRoom: Boolean(r.inMerchantRoom),
    ...(isSurpriseKind(r.surprise?.kind)
      ? {
          surprise: {
            kind: r.surprise.kind,
            done: Boolean(r.surprise.done),
            ...(r.surprise.kind === 'gambler'
              ? { throwsLeft: Math.min(DICE_THROWS, sanitizeCount(r.surprise.throwsLeft ?? DICE_THROWS)) }
              : {}),
          },
        }
      : {}),
    specialCharge: sanitizeCharge(r.specialCharge),
    ...(pendingUpgradeIds.length > 0 ? { pendingUpgradeIds } : {}),
    ...(bossKind ? { bossKind } : {}),
    waveCleared: Boolean(r.waveCleared),
    doors: sanitizeSavedDoors(r.doors),
    pedestals: sanitizeSavedPedestals(r.pedestals),
    merchantRerollCount: sanitizeCount(r.merchantRerollCount),
    merchantBuysInVisit: sanitizeCount(r.merchantBuysInVisit),
  };
}

export function loadSavedSoloRun(): SavedSoloRun | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(SAVED_RUN_STORAGE_KEY);
    if (!raw) return null;
    return sanitizeSavedSoloRun(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function saveSoloRun(run: SavedSoloRun): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(SAVED_RUN_STORAGE_KEY, JSON.stringify(run));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearSavedSoloRun(): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.removeItem(SAVED_RUN_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

// Re-export helpers for UI convenience
export { CURSE_DEFS, CURSE_ORDER, TILE };
