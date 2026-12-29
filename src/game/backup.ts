import { sanitizeProgression } from './progression';

// ============================================================
// PROGRESS BACKUP: everything the game stores, as one file
// ============================================================

const BACKUP_GAME = 'ember-crypt';
const BACKUP_VERSION = 1;

const PROGRESS_KEYS = [
  'ember_crypt_records_v1',
  'ember_crypt_progression_v1',
  'ember_crypt_saved_run_v1',
  'ember_crypt_saved_coop_v1',
  'ember_crypt_local_controls_v1',
  'ember_crypt_local_roster_v1',
] as const;

/** Real backups are a few dozen KB. */
export const MAX_BACKUP_BYTES = 2_000_000;

export interface ProgressBackup {
  savedAt: number;
  data: Partial<Record<(typeof PROGRESS_KEYS)[number], object>>;
}

export function createBackup(now = Date.now()): string {
  const data: ProgressBackup['data'] = {};
  for (const key of PROGRESS_KEYS) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) data[key] = JSON.parse(raw);
    } catch {
      // Leave out anything unreadable
    }
  }
  return JSON.stringify({ game: BACKUP_GAME, version: BACKUP_VERSION, savedAt: now, data });
}

export function getBackupFileName(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `ember-crypt-progress-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.json`;
}

/** Null when the text is not an Ember Crypt backup. */
export function parseBackup(text: string): ProgressBackup | null {
  try {
    const raw = JSON.parse(text);
    if (raw?.game !== BACKUP_GAME || raw.version !== BACKUP_VERSION) return null;
    if (!raw.data || typeof raw.data !== 'object') return null;
    const data: ProgressBackup['data'] = {};
    for (const key of PROGRESS_KEYS) {
      const value = raw.data[key];
      if (value && typeof value === 'object') data[key] = value;
    }
    if (Object.keys(data).length === 0) return null;
    return { savedAt: Number.isFinite(raw.savedAt) ? raw.savedAt : 0, data };
  } catch {
    return null;
  }
}

/** One line about a backup, so the player can tell it is the right one. */
export function describeBackup(backup: ProgressBackup): string {
  const progress = sanitizeProgression(backup.data.ember_crypt_progression_v1 ?? {});
  const date = new Date(backup.savedAt);
  const day = backup.savedAt > 0 && !Number.isNaN(date.getTime()) ? date.toLocaleDateString() : '';
  return [
    ...(day ? [day] : []),
    `${progress.totalRuns} ${progress.totalRuns === 1 ? 'run' : 'runs'}`,
    `${progress.unlockedFeats.length} ${progress.unlockedFeats.length === 1 ? 'feat' : 'feats'}`,
  ].join(' · ');
}

/**
 * Replaces everything stored with the backup. The game checks each value when it
 * next loads. On failure the old progress is put back.
 */
export function restoreBackup(backup: ProgressBackup): boolean {
  const old = new Map<string, string | null>();
  try {
    for (const key of PROGRESS_KEYS) old.set(key, localStorage.getItem(key));
    for (const key of PROGRESS_KEYS) {
      const value = backup.data[key];
      if (value) localStorage.setItem(key, JSON.stringify(value));
      else localStorage.removeItem(key);
    }
    return true;
  } catch {
    for (const [key, value] of old) {
      try {
        if (value === null) localStorage.removeItem(key);
        else localStorage.setItem(key, value);
      } catch {
        // Nothing more can be done
      }
    }
    return false;
  }
}

/** Everything in the saved records that is progress and not a setting. */
const RECORD_PROGRESS_FIELDS = [
  'highScore',
  'bestWave',
  'selectedClass',
  'lastInitials',
  'highScores',
  'highScoresByModifier',
];

/**
 * Starts the game over: scores, heroes, feats, codex and saved runs go, while
 * settings, controls and co-op seats stay. On failure nothing changes.
 */
export function resetProgress(): boolean {
  const kept = parseBackup(createBackup())?.data ?? {};
  const settings = Object.fromEntries(
    Object.entries(kept.ember_crypt_records_v1 ?? {}).filter(
      ([field]) => !RECORD_PROGRESS_FIELDS.includes(field)
    )
  );
  return restoreBackup({
    savedAt: 0,
    data: {
      ember_crypt_records_v1: settings,
      ember_crypt_local_controls_v1: kept.ember_crypt_local_controls_v1,
      ember_crypt_local_roster_v1: kept.ember_crypt_local_roster_v1,
    },
  });
}
