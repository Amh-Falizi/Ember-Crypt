import {
  BossKind,
  CLASS_ORDER,
  ClassId,
  CurseId,
  EnemyKind,
  getBossDef,
  RunModifierId,
  sanitizeClassId,
  sanitizeRunModifier,
  UpgradeId,
} from './rules';
import type { RelicId } from './relics';
import { sanitizeTrial } from './trials';
import { sanitizeWeapon, WeaponId } from './weapons';

// ============================================================
// MY RUNS: a short diary of finished runs
// ============================================================

export const MAX_RUN_LOG = 20;

export type RunResult = 'won' | 'fell' | 'left';

export interface RunRecord {
  id: string;
  endedAt: number;
  classId: ClassId;
  weapon: WeaponId;
  mode: 'solo' | 'coop';
  modifier: RunModifierId;
  trial: number;
  daily?: boolean;
  wave: number;
  score: number;
  kills: number;
  level: number;
  seconds: number;
  /** 'won' also covers falling later in the endless waves. */
  result: RunResult;
  killer: string | null;
  upgrades: Partial<Record<UpgradeId, number>>;
  curses: CurseId[];
  relics: RelicId[];
}

const FOE_NAMES: Record<Exclude<EnemyKind, 'boss'>, string> = {
  slime: 'a Crypt Slime',
  miniSlime: 'a Slimelet',
  skeleton: 'a Bone Thrower',
  bat: 'a Gloom Bat',
  shieldbearer: 'a Shieldbearer',
  volatile: 'a Volatile Imp',
  cinderToad: 'a Cinder Toad',
  tombShade: 'a Tomb Shade',
  sporecap: 'a Sporecap',
  rimeRam: 'a Rime Ram',
  mirrorShade: 'your own shadow',
  gravebinder: 'a Gravebinder',
  cryptColossus: 'a Crypt Colossus',
  lanternWisp: 'a Lantern Wisp',
};

/** "the Bone Lich" from BONE LICH. */
export function getKillerName(foe: { kind: EnemyKind }, bossName?: string): string {
  if (foe.kind !== 'boss') return FOE_NAMES[foe.kind];
  const name = (bossName ?? 'boss').toLowerCase().replace(/\b[a-z]/g, (c) => c.toUpperCase());
  return `the ${name}`;
}

/** The same, for a foe in the room. */
export function nameFoe(foe: { kind: EnemyKind; bossKind?: BossKind }): string {
  return getKillerName(foe, foe.bossKind && getBossDef(foe.bossKind).name);
}

/** Better runs first: a win, then the trial it was won on, then depth and score. */
export function compareRuns(a: RunRecord, b: RunRecord): number {
  const wins = Number(b.result === 'won') - Number(a.result === 'won');
  if (wins !== 0) return wins;
  if (a.result === 'won' && a.trial !== b.trial) return b.trial - a.trial;
  return b.wave - a.wave || b.score - a.score;
}

export interface RunLog {
  runs: RunRecord[];
  bestRuns: Partial<Record<ClassId, RunRecord>>;
}

export function addRun(log: RunLog, run: RunRecord): void {
  log.runs = [run, ...log.runs.filter((r) => r.id !== run.id)].slice(0, MAX_RUN_LOG);
  if (run.mode === 'coop') return;
  const best = log.bestRuns[run.classId];
  if (!best || best.id === run.id || compareRuns(run, best) < 0) log.bestRuns = { ...log.bestRuns, [run.classId]: run };
}

export interface RunLogCheckers {
  upgrades: (raw: unknown) => Partial<Record<UpgradeId, number>>;
  curses: (raw: unknown) => CurseId[];
  relics: (raw: unknown) => RelicId[];
}

export function sanitizeRun(raw: unknown, check: RunLogCheckers): RunRecord | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Partial<RunRecord>;
  if (typeof r.id !== 'string' || !r.id) return null;
  const count = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0);
  const classId = sanitizeClassId(r.classId);
  return {
    id: r.id.slice(0, 64),
    endedAt: count(r.endedAt),
    classId,
    weapon: sanitizeWeapon(classId, r.weapon),
    mode: r.mode === 'coop' ? 'coop' : 'solo',
    modifier: sanitizeRunModifier(r.modifier),
    trial: sanitizeTrial(r.trial),
    ...(r.daily ? { daily: true } : {}),
    wave: Math.max(1, count(r.wave)),
    score: count(r.score),
    kills: count(r.kills),
    level: Math.max(1, count(r.level)),
    seconds: count(r.seconds),
    result: r.result === 'won' || r.result === 'left' ? r.result : 'fell',
    killer: typeof r.killer === 'string' && r.killer ? r.killer.slice(0, 40) : null,
    upgrades: check.upgrades(r.upgrades),
    curses: check.curses(r.curses),
    relics: check.relics(r.relics),
  };
}

export function sanitizeRunLog(rawRuns: unknown, rawBest: unknown, check: RunLogCheckers): RunLog {
  const runs = (Array.isArray(rawRuns) ? rawRuns : [])
    .flatMap((r) => sanitizeRun(r, check) ?? [])
    .slice(0, MAX_RUN_LOG);
  const bestRuns: RunLog['bestRuns'] = {};
  for (const id of CLASS_ORDER) {
    const best = sanitizeRun((rawBest as RunLog['bestRuns'] | undefined)?.[id], check);
    if (best && best.classId === id) bestRuns[id] = best;
  }
  return { runs, bestRuns };
}

export function formatRunTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
