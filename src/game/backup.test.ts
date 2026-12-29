import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  createBackup,
  describeBackup,
  getBackupFileName,
  parseBackup,
  resetProgress,
  restoreBackup,
} from './backup';
import { createEmptyProgression, loadProgression, saveProgression } from './progression';
import { loadRecords, saveRecords } from './rules';

const store = new Map<string, string>();
let failOn: string | null = null;
(globalThis as any).localStorage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => {
    if (k === failOn) {
      failOn = null;
      throw new Error('full');
    }
    store.set(k, v);
  },
  removeItem: (k: string) => void store.delete(k),
};
beforeEach(() => {
  store.clear();
  failOn = null;
});

test('a backup brings everything back and leaves nothing of the old progress', () => {
  saveProgression({ ...createEmptyProgression(), totalRuns: 12, unlockedFeats: ['first_blood'] });
  store.set('ember_crypt_records_v1', '{"highScore":900}');
  store.set('someone_elses_key', 'secret');
  const text = createBackup();
  assert.ok(!text.includes('secret'));

  store.clear();
  store.set('ember_crypt_saved_run_v1', '{"wave":3}');
  store.set('someone_elses_key', 'secret');
  const backup = parseBackup(text);
  assert.ok(backup);
  assert.match(describeBackup(backup), /12 runs · 1 feat$/);
  assert.equal(restoreBackup(backup), true);
  assert.equal(loadProgression().totalRuns, 12);
  assert.equal(store.get('ember_crypt_records_v1'), '{"highScore":900}');
  assert.equal(store.has('ember_crypt_saved_run_v1'), false);
  assert.equal(store.get('someone_elses_key'), 'secret');
});

test('files that are not backups are refused', () => {
  const good = JSON.parse(createBackup());
  const data = { ember_crypt_records_v1: {} };
  for (const bad of ['', 'hello', 'null', '[]', '{}', JSON.stringify(good),
    JSON.stringify({ ...good, data, game: 'other' }), JSON.stringify({ ...good, data, version: 2 }),
    JSON.stringify({ ...good, data: { ember_crypt_records_v1: 'text', evil: {} } })]) {
    assert.equal(parseBackup(bad), null, bad);
  }
  assert.deepEqual(parseBackup(JSON.stringify({ ...good, data: { ...data, evil: {} } }))?.data, data);
});

test('damaged values inside a backup cannot break the game', () => {
  const backup = parseBackup(JSON.stringify({ game: 'ember-crypt', version: 1, savedAt: 'x',
    data: { ember_crypt_progression_v1: { unlockedFeats: 7, totalRuns: 'many', guideSeen: {} } } }));
  assert.ok(backup);
  assert.equal(describeBackup(backup), '0 runs · 0 feats');
  assert.equal(restoreBackup(backup), true);
  assert.deepEqual(loadProgression().unlockedFeats, []);
});

test('when storage fails halfway, the old progress stays', () => {
  store.set('ember_crypt_records_v1', '{"highScore":5}');
  const backup = parseBackup(JSON.stringify({ game: 'ember-crypt', version: 1, savedAt: 1,
    data: { ember_crypt_records_v1: { highScore: 9 }, ember_crypt_progression_v1: {} } }));
  failOn = 'ember_crypt_progression_v1';
  assert.equal(restoreBackup(backup!), false);
  assert.equal(store.get('ember_crypt_records_v1'), '{"highScore":5}');
  assert.equal(store.has('ember_crypt_progression_v1'), false);
});

test('backup files are named by date', () => {
  assert.equal(getBackupFileName(new Date(2027, 0, 5)), 'ember-crypt-progress-2027-01-05.json');
});

test('resetting progress keeps settings and controls, and clears the rest', () => {
  const fresh = loadRecords();
  saveRecords({ ...fresh, highScore: 900, bestWave: 12, selectedClass: 'mage', lastInitials: 'AMY',
    musicVolume: 0.3, textSize: 'large', crt: false });
  saveProgression({ ...createEmptyProgression(), totalRuns: 12, unlockedFeats: ['first_blood'], allClassesUnlocked: true });
  store.set('ember_crypt_saved_run_v1', '{"wave":3}');
  store.set('ember_crypt_saved_coop_v1', '{"wave":4}');
  store.set('ember_crypt_local_controls_v1', '{"solo":{}}');
  store.set('ember_crypt_local_roster_v1', '[]');
  store.set('someone_elses_key', 'secret');

  assert.equal(resetProgress(), true);
  const records = loadRecords();
  assert.deepEqual(records, { ...fresh, musicVolume: 0.3, textSize: 'large', crt: false });
  assert.deepEqual(loadProgression(records.highScore > 0 || records.bestWave > 0), createEmptyProgression());
  assert.equal(store.has('ember_crypt_saved_run_v1'), false);
  assert.equal(store.has('ember_crypt_saved_coop_v1'), false);
  assert.equal(store.get('ember_crypt_local_controls_v1'), '{"solo":{}}');
  assert.equal(store.get('ember_crypt_local_roster_v1'), '[]');
  assert.equal(store.get('someone_elses_key'), 'secret');
});

test('a reset that fails changes nothing, and one with nothing saved works', () => {
  assert.equal(resetProgress(), true);
  saveProgression({ ...createEmptyProgression(), totalRuns: 5 });
  const before = new Map(store);
  failOn = 'ember_crypt_records_v1';
  assert.equal(resetProgress(), false);
  assert.deepEqual(store, before);
});
