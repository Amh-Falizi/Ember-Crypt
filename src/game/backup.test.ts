import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createBackup, describeBackup, getBackupFileName, parseBackup, restoreBackup } from './backup';
import { createEmptyProgression, loadProgression, saveProgression } from './progression';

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
