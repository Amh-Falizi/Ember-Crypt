import test from 'node:test';
import assert from 'node:assert/strict';
import { CoopRoom } from './coopServer';
import { sanitizeSavedCoopRun } from './coopSave';
import { createDefaultLocalRoster } from './localInput';
import {
  createEmptyProgression,
  FEAT_DEFS,
  getChosenWeapon,
  getWeaponUnlockFeat,
  isWeaponUnlocked,
  openNextTrial,
  sanitizeProgression,
  sanitizeSavedSoloRun,
  unlockFeat,
} from './progression';
import { CLASS_ORDER, computeDerivedCombat, CURSE_DEFS, CURSE_ORDER, getHeroDef } from './rules';
import { addRun, MAX_RUN_LOG, RunLog, RunRecord } from './runLog';
import { getRunRules, promoteElites, raisePrices } from './runRules';
import { SHRINE_STORY } from './story';
import { MAX_TRIAL, sanitizeTrial, TRIAL_DEFS } from './trials';
import { CLASS_WEAPONS, sanitizeWeapon, WEAPON_DEFS } from './weapons';

const run = (o: Partial<RunRecord> = {}): RunRecord => ({
  id: 'a', endedAt: 1, classId: 'knight', weapon: 'broadsword', mode: 'solo', modifier: 'standard', trial: 0,
  wave: 5, score: 100, kills: 1, level: 1, seconds: 10, result: 'fell', killer: null,
  upgrades: {}, curses: [], relics: [], ...o,
});

test('every second weapon is locked until its feat is earned', () => {
  for (const id of CLASS_ORDER) {
    const [first, second] = CLASS_WEAPONS[id];
    const data = createEmptyProgression();
    data.weapons[id] = second;
    assert.equal(isWeaponUnlocked(data, first), true);
    assert.equal(getChosenWeapon(data, id), first, `${second} starts locked`);
    unlockFeat(data, getWeaponUnlockFeat(second)!.id);
    assert.equal(getChosenWeapon(data, id), second);
  }
  assert.equal(new Set(FEAT_DEFS.map((f) => f.id)).size, FEAT_DEFS.length);
});

test('a hero never holds the weapon of another', () => {
  assert.equal(sanitizeWeapon('knight', 'katana'), 'broadsword');
  assert.equal(sanitizeWeapon('rogue', undefined), 'daggers');
  assert.equal(sanitizeWeapon('mage', 'flame_staff'), 'flame_staff');
});

test('the first weapon changes nothing, the second one plays differently', () => {
  for (const id of CLASS_ORDER) {
    const [first, second] = CLASS_WEAPONS[id];
    assert.deepEqual(computeDerivedCombat({}, id, null, [], 'standard', 1, first), computeDerivedCombat({}, id));
    assert.notEqual(getHeroDef(id, second).baseDamage, getHeroDef(id, first).baseDamage);
    assert.ok(WEAPON_DEFS[second].desc);
  }
  const of = (id: any, w: any) => computeDerivedCombat({}, id, null, [], 'standard', 1, w);
  assert.equal(of('knight', 'warhammer').breaksShields, true);
  assert.equal(of('knight', 'broadsword').breaksShields, false);
  assert.ok(of('rogue', 'katana').dashStrikeMult > 1);
  assert.equal(of('rogue', 'daggers').dashStrikeMult, 1);
});

test('trials open one at a time, and only by winning on the hardest one', () => {
  const data = createEmptyProgression();
  assert.equal(openNextTrial(data, 0, 'easy'), 1, 'any first win counts');
  assert.equal(openNextTrial(data, 0, 'standard'), 0, 'too easy a win');
  assert.equal(openNextTrial(data, 1, 'fast_waves'), 0, 'standard only');
  for (let t = 1; t < MAX_TRIAL; t++) assert.equal(openNextTrial(data, t, 'standard'), t + 1);
  assert.equal(openNextTrial(data, MAX_TRIAL, 'standard'), 0);
  assert.equal(sanitizeTrial(99), MAX_TRIAL);
  assert.equal(sanitizeTrial('3'), 0);
});

test('every trial makes the run harder and worth more', () => {
  for (const { level } of TRIAL_DEFS) {
    const { scoreMult: a, ...before } = getRunRules(level - 1, []);
    const { scoreMult: b, ...after } = getRunRules(level, []);
    assert.ok(b > a);
    assert.notDeepEqual(after, before, `trial ${level} adds its own rule`);
  }
});

test('every curse has its words, a gift and a price', () => {
  assert.equal(CURSE_ORDER.length, 8);
  for (const id of CURSE_ORDER) {
    assert.ok(CURSE_DEFS[id].gift && CURSE_DEFS[id].curse && SHRINE_STORY[id].whisper && SHRINE_STORY[id].accept, id);
    const changed =
      JSON.stringify(getRunRules(0, [id])) !== JSON.stringify(getRunRules(0, [])) ||
      JSON.stringify(computeDerivedCombat({}, 'mage', null, [id])) !== JSON.stringify(computeDerivedCombat({}, 'mage'));
    assert.ok(changed, `${id} does something`);
  }
});

test('elites and prices rise as told, bosses and shrines are left alone', () => {
  const mods: any[] = [{ isElite: false }, { isElite: true }, { isElite: false }, { isElite: false }];
  promoteElites(['boss', 'slime', 'bat', 'slime'], mods, 1);
  assert.deepEqual(mods.map((m) => m.isElite), [false, true, true, false]);
  const shop: any[] = [{ kind: 'upgrade', cost: 34 }, { kind: 'shrine', cost: 0 }, { kind: 'supply_heart', cost: 12, purchased: true }];
  assert.deepEqual(raisePrices(shop, 1.5).map((p) => p.cost), [51, 0, 12]);
});

test('the diary keeps the newest runs and the best solo run of each hero', () => {
  const log: RunLog = { runs: [], bestRuns: {} };
  for (let i = 0; i < MAX_RUN_LOG + 5; i++) addRun(log, run({ id: `r${i}`, wave: i + 1 }));
  assert.equal(log.runs.length, MAX_RUN_LOG);
  assert.equal(log.runs[0].id, `r${MAX_RUN_LOG + 4}`);
  addRun(log, run({ id: 'won', wave: 20, result: 'won' }));
  assert.equal(log.bestRuns.knight?.id, 'won', 'a win beats a deeper loss');
  addRun(log, run({ id: 'team', wave: 40, result: 'won', mode: 'coop', trial: 8 }));
  assert.equal(log.runs[0].id, 'team');
  assert.equal(log.bestRuns.knight?.id, 'won', 'co-op runs are not a solo best');
});

test('saves from before this update still load', () => {
  const old: any = { ...createEmptyProgression(), victories: 2 };
  for (const k of ['weapons', 'trialsOpen', 'selectedTrial', 'runs', 'bestRuns']) delete old[k];
  const data = sanitizeProgression(JSON.parse(JSON.stringify(old)));
  assert.equal(data.trialsOpen, 1, 'past wins open the first trial');
  assert.equal(data.selectedTrial, 0);
  assert.deepEqual([data.weapons, data.runs, data.bestRuns], [{}, [], {}]);

  const broken = sanitizeProgression({ ...old, weapons: { knight: 'warhammer' }, selectedTrial: 7, runs: [null, 4, {}], bestRuns: 3 });
  assert.deepEqual(broken.weapons, {}, 'a locked weapon cannot be chosen');
  assert.ok(broken.selectedTrial <= broken.trialsOpen);
  assert.deepEqual(broken.runs, []);
});

test('a saved solo run keeps its weapon and trial', () => {
  const base = {
    version: 1, savedAt: 1, classId: 'rogue', modifier: 'standard', dailyDateKey: null, runSeed: 7, wave: 4, biome: 'crypt',
    hp: 5, maxHp: 8, xp: 0, xpToNext: 9, level: 2, coins: 1, kills: 2, score: 3, maxCombo: 1, upgrades: {}, curses: [],
    roomShape: 'hall', entrySide: 'south', victoryShown: false, endlessActive: false,
  };
  const saved = sanitizeSavedSoloRun({ ...base, weapon: 'katana', trial: 3, seconds: 61 });
  assert.deepEqual([saved?.weapon, saved?.trial, saved?.seconds], ['katana', 3, 61]);
  const old = sanitizeSavedSoloRun(base);
  assert.deepEqual([old?.weapon, old?.trial, old?.seconds], ['daggers', 0, 0]);
});

function room(trial = 0): any {
  const r = new CoopRoom('LOCAL', { upgradeMode: 'individual', modifier: 'standard', beatenBosses: [], trial });
  r.addPlayer('local_0', 'ANA', 'knight', 0, 'warhammer');
  r.addPlayer('local_1', 'BO', 'rogue', 1, 'katana');
  return r;
}

test('co-op: weapons and the trial survive saving and loading', () => {
  const a = room(4);
  a.beginWave(5);
  const saved = sanitizeSavedCoopRun(
    JSON.parse(JSON.stringify({ version: 1, roster: createDefaultLocalRoster(), ...a.exportRun() }))
  );
  assert.ok(saved);
  const b = room();
  b.restoreRun(saved);
  assert.equal(b.getRunInfo().trial, 4);
  assert.deepEqual([...b.players.values()].map((p: any) => p.weapon), ['warhammer', 'katana']);
  assert.deepEqual(b.getSnapshot().players.map((p: any) => p.weapon), ['warhammer', 'katana']);
});

test('co-op: a trial gives the same foes more health', () => {
  const total = (trial: number) => {
    const r = room(trial);
    r.enemies = [];
    r.spawnEnemy('skeleton', 160, 90);
    return r.enemies[0].maxHp;
  };
  assert.ok(total(1) > total(0));
});

/** One swing of a hero at a foe standing right in front of them; returns the health it took. */
function swing(classId: any, weapon: any, foe: object = {}, hero: object = {}): number {
  const r: any = new CoopRoom('LOCAL', { upgradeMode: 'individual', modifier: 'standard', beatenBosses: [] });
  const p: any = r.addPlayer('local_0', 'ANA', classId, 0, weapon);
  const random = Math.random;
  Math.random = () => 0.99; // no critical hits
  try {
    Object.assign(r, { enemies: [], pendingSpawns: [], pendingSpawnModifiers: [], obstacles: [], blocks: [] });
    r.spawnEnemy('shieldbearer', 178, 100);
    const e = r.enemies[0];
    Object.assign(e, { x: 178, y: 100, hp: 5000, maxHp: 5000, spawnTimer: 0, isElite: false, ...foe });
    Object.assign(p, { x: 160, y: 100, facingAngle: 0, facing: 'right', inputDx: 1, inputDy: 0, ...hero });
    const derived = computeDerivedCombat({}, classId, null, [], 'standard', 1, weapon);
    r.performAttack(p, derived);
    for (let i = 0; i < 40; i++) {
      Object.assign(e, { x: 178, y: 100, ...('shieldAngle' in foe ? foe : {}) });
      Object.assign(p, { x: 160, y: 100 });
      r.step(1 / 60);
    }
    return 5000 - e.hp;
  } finally {
    Math.random = random;
  }
}

test('co-op: the warhammer goes through a shield, the broadsword does not', () => {
  const guard = { shieldAngle: Math.PI };
  const open = { shieldAngle: 0 };
  assert.ok(swing('knight', 'broadsword', open) > 0);
  assert.ok(swing('knight', 'broadsword', guard) < swing('knight', 'broadsword', open));
  assert.equal(swing('knight', 'warhammer', guard), swing('knight', 'warhammer', open));
});

test('co-op: only the katana hits harder right after a dash', () => {
  const open = { shieldAngle: 0 };
  assert.ok(swing('rogue', 'katana', open, { dashStrikeTimer: 0.5 }) > swing('rogue', 'katana', open) * 1.5);
  assert.equal(swing('rogue', 'daggers', open, { dashStrikeTimer: 0.5 }), swing('rogue', 'daggers', open));
});

test('co-op: weapon feats can be earned, but only by the right hero', () => {
  const feats = (r: any) => r.drainEvents().filter((e: any) => e.type === 'feat').map((e: any) => e.feat);
  const r = room();
  r.incrementTeamCombo(19);
  assert.deepEqual(feats(r), []);
  r.incrementTeamCombo(1);
  assert.deepEqual(feats(r), ['katana_flow']);
  const alone: any = new CoopRoom('LOCAL', { upgradeMode: 'individual', modifier: 'standard', beatenBosses: [] });
  alone.addPlayer('local_0', 'ANA', 'knight', 0);
  alone.incrementTeamCombo(30);
  assert.deepEqual(feats(alone), []);
});
