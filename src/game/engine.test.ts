import test, { afterEach, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { CoopRoom } from './coopServer';
import { EmberCryptEngine } from './engine';
import { BOSS_KINDS, DASH_SECONDS, computeDerivedCombat } from './rules';

// ------------------------------------------------------------
// Minimal browser stand-ins so the solo engine can run in Node
// ------------------------------------------------------------

/** Accepts any property access, call or assignment (canvas contexts, gradients, ...). */
function anything(): any {
  const target = () => undefined;
  return new Proxy(target, {
    get: (_t, prop) => (prop === Symbol.toPrimitive ? () => 0 : anything()),
    set: () => true,
    apply: () => anything(),
  });
}

class FakeElement {}
const makeCanvas = () => ({ width: 0, height: 0, getContext: () => anything() });
const store = new Map<string, string>();

Object.assign(globalThis, {
  window: Object.assign(new EventTarget(), {
    matchMedia: () => ({ matches: false }),
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
  }),
  document: Object.assign(new EventTarget(), {
    createElement: makeCanvas,
    body: { dataset: {} },
    activeElement: null,
    hidden: false,
  }),
  localStorage: {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  },
  HTMLElement: FakeElement,
  HTMLInputElement: FakeElement,
  HTMLTextAreaElement: FakeElement,
  HTMLSelectElement: FakeElement,
  Element: FakeElement,
});

const engines: any[] = [];

beforeEach(() => store.clear());
afterEach(() => {
  for (const e of engines.splice(0)) e.destroy();
});

/** The tests drive private state directly, hence `any`. */
function newEngine(): any {
  const e = new EmberCryptEngine(makeCanvas() as any, () => {});
  engines.push(e);
  return e;
}

function newRun(): any {
  const e = newEngine();
  e.startNewRun();
  return e;
}

/** Quits to the title and resumes in a brand-new engine, like reopening the page. */
function quitAndResume(e: any): any {
  e.returnToTitle();
  const next = newEngine();
  next.resumeSavedSoloRun();
  return next;
}

function killWave(e: any): void {
  while (e.pendingSpawns.length > 0) e.spawnEnemy(e.pendingSpawns.shift());
  for (const foe of [...e.enemies]) e.damageEnemy(foe, 99999, 0, 0, '#fff');
}

function clearWave(e: any): void {
  e.pendingSpawns = [];
  e.enemies = [];
  e.updateWaveSpawns(5);
}

function door(extra: object): object {
  return {
    id: 1,
    side: 'north',
    targetBiome: 'frost',
    targetShape: 'octagon',
    isBossDoor: false,
    triggerX: 160,
    triggerY: 36,
    ...extra,
  };
}

const stock = (e: any) =>
  e.pedestals.map((p: any) => [p.kind, p.upgradeId, p.curseId, p.cost, p.purchased]);

function pressR(mods: object = {}): void {
  const ev = Object.assign(new Event('keydown'), {
    key: 'r',
    code: 'KeyR',
    repeat: false,
    ctrlKey: false,
    metaKey: false,
    altKey: false,
    ...mods,
  });
  window.dispatchEvent(ev);
}

test('R never restarts mid-play; when paused only a plain R does', () => {
  const e = newRun();
  e.beginWave(12);
  pressR();
  pressR({ ctrlKey: true });
  assert.equal(e.wave, 12);

  e.togglePause();
  pressR({ ctrlKey: true });
  pressR({ metaKey: true });
  assert.equal(e.wave, 12);
  pressR();
  assert.equal(e.wave, 1);
});

test('solo: a Thermal Shock kill is only credited once', () => {
  const e = newRun();
  const upgrades = { searing_brand: 1, frostbite: 1 };
  e.stats.upgrades = upgrades;
  e.enemies = [];
  e.spawnEnemy('skeleton', e.px + 14, e.py);
  const foe = e.enemies[0];
  foe.hp = 5;
  const derived = computeDerivedCombat(upgrades, e.selectedClass, null, [], 'standard');
  e.executeMeleeStrike(derived, 0, '#fff', derived.slashDamage, 0, false);

  assert.equal(e.stats.kills, 1);
  assert.equal(e.pickups.filter((p: any) => p.kind === 'xp').length, 1);
});

test('co-op: hitting an already dead enemy grants nothing', () => {
  const room: any = new CoopRoom('LOCAL', {});
  room.addPlayer('p1', 'P1', 'knight', 0);
  room.enemies = [];
  room.spawnEnemy('skeleton', 160, 96);
  const foe = room.enemies[0];
  assert.equal(room.damageEnemy(foe, 9999, 0, 0), true);
  const { kills, score } = room.stats;
  assert.equal(room.damageEnemy(foe, 9999, 0, 0), false);
  assert.deepEqual([room.stats.kills, room.stats.score], [kills, score]);
});

test('quitting mid-wave cannot farm score, but keeps damage taken', () => {
  let e = newRun();
  e.beginWave(4);
  const maxHp = e.stats.hp;
  for (let i = 0; i < 3; i++) {
    killWave(e);
    assert.ok(e.stats.score > 0);
    e.stats.hp = maxHp - 1;
    e = quitAndResume(e);
    assert.deepEqual([e.wave, e.stats.score, e.stats.kills], [4, 0, 0]);
    assert.equal(e.stats.hp, maxHp - 1);
  }
});

test('a cleared wave resumes at the same doors with its score intact', () => {
  let e = newRun();
  e.beginWave(4);
  killWave(e);
  clearWave(e);
  assert.equal(e.doorsOpen, true);
  const { score } = e.stats;
  const doors = JSON.stringify(e.doors);
  e = quitAndResume(e);
  assert.equal(e.doorsOpen, true);
  assert.equal(e.stats.score, score);
  assert.equal(JSON.stringify(e.doors), doors);
  assert.equal(e.pendingSpawns.length, 0);

  // Resuming must not immediately walk through a door
  e.updateSoloDoors();
  assert.equal(e.pendingDoorTransition, null);
});

test('resuming beside boss rewards never lands on one', () => {
  for (const shape of ['hall', 'octagon', 'diamond', 'cross', 'ember_throne']) {
    for (const side of ['south', 'north', 'east', 'west']) {
      let e = newRun();
      e.setChamberState('crypt', shape, side);
      e.beginWave(5);
      clearWave(e);
      // The layout that used to leave no free spot: relics by the doors, supplies in the middle
      const relics = e.pedestals.filter((p: any) => p.kind === 'relic');
      Object.assign(relics[0], { x: 160, y: 126 });
      Object.assign(relics[1], { x: 160, y: 58 });
      e = quitAndResume(e);
      e.updateSoloPedestals(0.1);
      assert.ok(e.pedestals.every((p: any) => p.progress === 0), `${shape} from the ${side}`);
    }
  }
});

test('post-boss rewards survive a resume and are not bought by accident', () => {
  let e = newRun();
  e.beginWave(5);
  assert.equal(e.isBossWave, true);
  clearWave(e);
  // Three supplies, and two relics to choose between
  assert.equal(e.pedestals.length, 5);
  const before = stock(e);
  e = quitAndResume(e);
  assert.deepEqual(stock(e), before);
  e.updateSoloPedestals(0.1);
  assert.ok(e.pedestals.every((p: any) => p.progress === 0));
});

test('the boss behind a door stays the same after a resume', () => {
  for (let i = 0; i < 10; i++) {
    let e = newRun();
    e.wave = 4;
    e.completeSoloDoorTransition(door({ isBossDoor: true, targetBossKind: 'frost_warden' }));
    e = quitAndResume(quitAndResume(e));
    e.spawnEnemy('boss');
    assert.equal(e.enemies.at(-1).bossKind, 'frost_warden');
  }
});

test('merchant stock, sold offers and raised prices survive a resume', () => {
  let e = newRun();
  e.wave = 7;
  e.stats.coins = 5000;
  e.completeSoloDoorTransition(door({ isMerchantDoor: true }));
  e.completeSoloPedestalPurchase(e.pedestals.find((p: any) => p.kind === 'reroll'));
  e.completeSoloPedestalPurchase(e.pedestals.find((p: any) => p.kind === 'upgrade'));
  const before = stock(e);
  const { coins } = e.stats;
  e = quitAndResume(e);
  assert.equal(e.inMerchantRoom, true);
  assert.deepEqual(stock(e), before);
  assert.equal(e.stats.coins, coins);
  assert.equal(e.merchantRerollCount, 1);
  assert.equal(e.merchantBuysInVisit, 1);
});

test('saves from before this format still resume', () => {
  const e = newRun();
  e.beginWave(3);
  e.returnToTitle();
  const key = 'ember_crypt_saved_run_v1';
  const old = JSON.parse(store.get(key)!);
  for (const k of ['bossKind', 'waveCleared', 'doors', 'pedestals', 'merchantRerollCount', 'merchantBuysInVisit']) {
    delete old[k];
  }
  store.set(key, JSON.stringify(old));
  const wave = newEngine();
  wave.resumeSavedSoloRun();
  assert.equal(wave.wave, 3);
  assert.ok(wave.pendingSpawns.length > 0);

  store.set(key, JSON.stringify({ ...old, inMerchantRoom: true }));
  const shop = newEngine();
  shop.resumeSavedSoloRun();
  assert.equal(shop.inMerchantRoom, true);
  assert.ok(shop.pedestals.length > 0 && shop.doors.length > 0);
});

test('a daily run offers the same rolls to everyone, however combat goes', () => {
  const play = (resume: boolean) => {
    let e = newEngine();
    e.startDailyRun();
    if (resume) e = quitAndResume(e);
    else for (let i = 0; i < 7; i++) Math.random();
    const layout = JSON.stringify([e.pillars, e.props.map((p: any) => [p.kind, p.x, p.y])]);
    while (e.pendingSpawns.length > 0) e.spawnEnemy(e.pendingSpawns.shift());
    const spawns = e.enemies.map((x: any) => [x.kind, x.x, x.y]);
    e.triggerLevelUp();
    const upgrades = e.upgradeChoices.map((u: any) => u.id);
    e.mode = 'playing';
    e.wave = 7;
    e.completeSoloDoorTransition(door({ isMerchantDoor: true }));
    return { layout, spawns, upgrades, shop: stock(e), doors: e.doors };
  };
  assert.deepEqual(play(false), play(true));
});

test('ordinary runs still differ from each other', () => {
  const seeds = new Set(Array.from({ length: 5 }, () => newRun().runSeed));
  assert.equal(seeds.size, 5);
});

// ------------------------------------------------------------
// Gamepad and focus handling
// ------------------------------------------------------------

function connectPad(t: any): any {
  const pad = {
    index: 0,
    id: 'Xbox Controller',
    connected: true,
    axes: [0, 0],
    buttons: Array.from({ length: 16 }, () => ({ pressed: false })),
  };
  const nav = globalThis.navigator as any;
  nav.getGamepads = () => [pad];
  t.after(() => delete nav.getGamepads);
  return pad;
}

test('solo play reads movement, attack, dash, aim and pause from a gamepad', (t) => {
  const pad = connectPad(t);
  const e = newRun();
  pad.axes = [1, 0];
  pad.buttons[4].pressed = true;
  pad.buttons[0].pressed = true;
  pad.buttons[1].pressed = true;
  e.pollSoloPads();
  assert.deepEqual(e.getInputVector(), { x: 1, y: 0 });
  assert.equal(e.isAimLocked(), true);
  assert.ok(e.slashBuffer > 0 && e.dashBuffer > 0);

  // Holding a button is one press
  e.slashBuffer = 0;
  e.pollSoloPads();
  assert.equal(e.slashBuffer, 0);

  pad.buttons[9].pressed = true;
  e.pollSoloPads();
  assert.equal(e.mode, 'paused');
  e.pollSoloPads();
  assert.equal(e.mode, 'paused');
  pad.buttons[9].pressed = false;
  e.pollSoloPads();
  pad.buttons[9].pressed = true;
  e.pollSoloPads();
  assert.equal(e.mode, 'playing');
});

test('losing window focus pauses a run and never unpauses it', () => {
  const e = newRun();
  window.dispatchEvent(new Event('blur'));
  assert.equal(e.mode, 'paused');
  window.dispatchEvent(new Event('blur'));
  assert.equal(e.mode, 'paused');

  const title = newEngine();
  window.dispatchEvent(new Event('blur'));
  assert.equal(title.mode, 'title');
});

const PROGRESSION_KEY = 'ember_crypt_progression_v1';
const RECORDS_KEY = 'ember_crypt_records_v1';

test('unlocks: a new player starts with the Knight and earns the other classes', () => {
  const e = newEngine();
  for (const id of ['rogue', 'archer', 'mage']) {
    e.setSelectedClass(id);
    assert.equal(e.selectedClass, 'knight', `${id} is locked`);
  }
  e.announceFeat('unscathed_wave');
  e.setSelectedClass('rogue');
  assert.equal(e.selectedClass, 'rogue');
  assert.equal(newEngine().selectedClass, 'rogue', 'the unlock is saved');
});

test('unlocks: players from before unlocks existed keep every class', () => {
  store.set(PROGRESSION_KEY, JSON.stringify({ totalRuns: 3, unlockedFeats: [] }));
  store.set(RECORDS_KEY, JSON.stringify({ selectedClass: 'mage' }));
  assert.equal(newEngine().selectedClass, 'mage');
  assert.equal(newEngine().selectedClass, 'mage', 'still open after the save is upgraded');

  store.clear();
  store.set(RECORDS_KEY, JSON.stringify({ selectedClass: 'archer', bestWave: 4 }));
  assert.equal(newEngine().selectedClass, 'archer', 'scores without progression count too');
});

test('unlocks: the daily run lends its class but does not unlock it', () => {
  const e = newEngine();
  e.startDailyRun();
  assert.equal(e.selectedClass, e.dailyConfig.featuredClass);
  e.returnToTitle();
  assert.equal(e.selectedClass, 'knight');

  e.selectedClass = 'mage';
  e.startNewRun();
  assert.equal(e.selectedClass, 'knight');
});

test('unlocks: a starting upgrade needs its feat, applies each run, and skips dailies', () => {
  const e = newEngine();
  e.setStartingUpgrade('combo_guard');
  assert.equal(e.progression.startingUpgrade, null);

  e.announceFeat('combo_legend');
  e.setStartingUpgrade('combo_guard');
  for (let run = 0; run < 2; run++) {
    e.startNewRun();
    assert.deepEqual(e.stats.upgrades, { combo_guard: 1 });
    assert.equal(e.comboGuardCharges, 1);
  }
  assert.deepEqual(quitAndResume(e).stats.upgrades, { combo_guard: 1 }, 'not applied twice on resume');

  e.startDailyRun();
  assert.deepEqual(e.stats.upgrades, {});
});

test('unlocks: feats earned together are each announced', () => {
  const e = newRun();
  e.announceFeat('first_blood');
  e.announceFeat('boss_slayer');
  assert.equal(e.recentFeat, 'first_blood');
  for (let i = 0; i < 80 && e.recentFeat === 'first_blood'; i++) e.update(0.05);
  assert.equal(e.recentFeat, 'boss_slayer');
});

test('solo: a Cinder Toad spit hurts a hero who stands still, not one who moves', () => {
  for (const moves of [false, true]) {
    const e = newRun();
    e.setChamberState('magma', 'hall', 'south');
    Object.assign(e, { pendingSpawns: [], enemies: [], lava: [], pillars: [], props: [], shiftBlocks: [], spikes: [] });
    Object.assign(e, { px: 200, py: 104, invulnTimer: 0, lavaEruptTimer: 999 });
    e.spawnEnemy('cinderToad', 100, 104);
    e.enemies[0].cooldown = 0;
    for (let i = 0; i < 20 && e.lava.length === 0; i++) e.updateEnemies(0.05);
    assert.equal(e.lava.length, 1);
    const hp = e.stats.hp;
    if (moves) e.py += 24;
    e.updateLava(1.3);
    assert.equal(e.stats.hp, moves ? hp : hp - 1);
    assert.ok(e.progression.discoveredEnemies.includes('cinderToad'));
  }
});

test('solo: area enemies hurt a hero who ignores their warning, not one who steps away', () => {
  for (const [biome, kind] of [['crypt', 'tombShade'], ['moss', 'sporecap'], ['frost', 'rimeRam']]) {
    for (const moves of [false, true]) {
      const e = newRun();
      e.setChamberState(biome, 'hall', 'south');
      Object.assign(e, { pendingSpawns: [], enemies: [], lava: [], pillars: [], props: [], shiftBlocks: [], spikes: [] });
      Object.assign(e, { px: 200, py: 100, invulnTimer: 0 });
      e.spawnEnemy(kind, kind === 'sporecap' ? 178 : 110, 100);
      const foe = e.enemies[0];
      foe.cooldown = 0;
      const hp = e.stats.hp;
      for (let t = 0; t < 1.5; t += 1 / 60) {
        if (moves && foe.state === 'telegraph' && foe.stateTimer < 0.25) {
          if (kind === 'sporecap') e.px = 250;
          else e.py = 140;
        }
        e.updateEnemies(1 / 60);
      }
      assert.equal(e.stats.hp, moves ? hp : hp - 1, `${kind} ${moves}`);
      assert.ok(e.progression.discoveredEnemies.includes(kind));
    }
  }
});

test('solo: beating the Ember Tyrant on wave 20 wins the run', () => {
  const e = newRun();
  e.progression.defeatedBosses = [...BOSS_KINDS];
  e.setChamberState('magma', 'ember_throne', 'south');
  e.beginWave(20);
  assert.equal(e.pendingForcedBossKind, 'ember_tyrant');
  Object.assign(e, { pendingSpawns: [], enemies: [] });
  e.spawnEnemy('boss');
  const boss = e.enemies[0];
  assert.equal(boss.bossKind, 'ember_tyrant');
  assert.equal(e.pendingSpawns.length, 0);
  boss.spawnAnimTimer = 0;
  for (const share of [1, 0.6, 0.3]) {
    boss.hp = Math.round(boss.maxHp * share);
    for (let t = 0; t < 12; t += 1 / 60) {
      e.stats.hp = e.stats.maxHp;
      e.updateEnemies(1 / 60);
      e.updateLava(1 / 60);
    }
  }
  assert.equal(boss.tyrantPhase, 3);
  for (const foe of [...e.enemies]) e.damageEnemy(foe, 1e6, 0, 0);
  e.enemies = [];
  for (let t = 0; t < 2; t += 0.1) e.updateWaveSpawns(0.1);
  assert.equal(e.victoryModalOpen, true);
  assert.equal(e.victoryOverTyrant, true);
  assert.ok(e.progression.unlockedFeats.includes('tyrant_slain'));
});

test('solo: relics are taken one at a time, survive a resume, and a used hourglass stays used', () => {
  let e = newRun();
  e.beginWave(5);
  clearWave(e);
  const offers = e.pedestals.filter((p: any) => p.kind === 'relic');
  assert.equal(offers.length, 2);
  assert.equal(e.completeSoloPedestalPurchase(offers[0]), true);
  assert.equal(e.pedestals.length, 3);
  e = quitAndResume(e);
  assert.deepEqual(e.relics, [offers[0].relicId]);
  assert.deepEqual(e.progression.discoveredRelics, [offers[0].relicId], 'kept in the codex');

  e.relics = ['cracked_hourglass'];
  e.beginWave(12);
  e.invulnTimer = 0;
  e.damagePlayer(99, 0, 0);
  assert.equal(e.stats.hp, 2);
  e = quitAndResume(e);
  assert.deepEqual(e.relics, ['spent_hourglass']);
  assert.ok(e.progression.discoveredRelics.includes('cracked_hourglass'));
  assert.ok(!e.progression.discoveredRelics.includes('spent_hourglass'));
  e.startNewRun();
  assert.deepEqual(e.relics, []);
});

test('solo: decoy, lava, spikes and exploding enemies work', () => {
  const e = newRun();
  Object.assign(e, { relics: ['shade_cloak', 'toad_gullet', 'bomb_heart'], pendingSpawns: [], enemies: [] });
  Object.assign(e, { px: 230, py: 96, dashBuffer: 0.1, dashCooldown: 0 });
  e.updatePlayer(1 / 60);
  assert.ok(e.decoy);
  Object.assign(e.decoy, { x: 60, y: 96 });
  e.spawnEnemy('slime', 140, 96);
  e.enemies[0].spawnAnimTimer = 0;
  for (let i = 0; i < 40; i++) e.updateEnemies(1 / 60);
  assert.ok(e.enemies[0].x < 138);

  e.spawnEnemy('skeleton', e.enemies[0].x + 20, e.enemies[0].y);
  e.damageEnemy(e.enemies[0], 9999, 0, 0, '#fff');
  assert.ok(e.enemies[1].hp < e.enemies[1].maxHp);

  e.stats.hp = 3;
  e.dashTimer = 0;
  e.lava = [{ id: 1, x: e.px - 8, y: e.py - 8, phase: 'active', timer: 9, permanent: true, phaseOffset: 0 }];
  e.updateLava(0.01);
  assert.equal(e.stats.hp, 4);
  assert.equal(e.lava.length, 0);
});

test('solo: ward, thorns, charged attack, falling embers and mending work', () => {
  const e = newRun();
  Object.assign(e, { pendingSpawns: [], enemies: [], projectiles: [], lava: [], spikes: [], pillars: [], props: [], shiftBlocks: [] });
  const foe = (x: number, y: number) => {
    e.spawnEnemy('skeleton', x, y);
    return Object.assign(e.enemies.at(-1), { x, y, hp: 500, maxHp: 500, spawnAnimTimer: 0 });
  };
  const reset = (upgrades: any) => {
    e.enemies = [];
    e.stats.upgrades = upgrades;
    Object.assign(e, { px: 160, py: 96, invulnTimer: 0, facingAngle: 0 });
  };

  reset({ ember_ward: 1 });
  const angle = e.elapsedTime * 3.4;
  const touched = foe(160 + Math.cos(angle) * 25, 96 + Math.sin(angle) * 25);
  e.updatePlayer(0.0001);
  assert.ok(touched.hp < 500);

  reset({ thornmail: 1 });
  const attacker = foe(180, 96);
  e.damagePlayer(1, 180, 96);
  assert.ok(attacker.hp < 500);

  const strike = (rest: number) => {
    reset({ patient_blade: 1 });
    const target = foe(172, 96);
    Object.assign(e, { restTimer: rest, slashBuffer: 0.1, slashCooldown: 0, attackStep: 0, combo: 0 });
    e.updatePlayer(0.0001);
    return 500 - target.hp;
  };
  assert.ok(strike(2) > strike(0) * 1.6);

  reset({ falling_embers: 1 });
  const struck = foe(240, 96);
  e.fallTimer = 99;
  e.updatePlayer(0.0001);
  assert.ok(struck.hp < 500);

  reset({ battle_mend: 2 });
  e.wave = 11;
  e.stats.hp = 3;
  for (let t = 0; t < 1.3; t += 0.1) e.updateWaveSpawns(0.1);
  assert.equal(e.stats.hp, 5);
});

test('solo: deep foes raise the dead, slam, and fire beams', () => {
  for (const kind of ['gravebinder', 'cryptColossus', 'lanternWisp']) {
    const e = newRun();
    Object.assign(e, { pendingSpawns: [], enemies: [], lava: [], spikes: [], pillars: [], props: [], shiftBlocks: [] });
    Object.assign(e, { px: 160, py: 96, invulnTimer: 0 });
    e.spawnEnemy(kind, 190, 96);
    const [foe] = e.enemies;
    Object.assign(foe, { x: 190, y: 96, speed: 0, cooldown: 0, spawnAnimTimer: 0 });
    const full = e.stats.hp;
    for (let t = 0; t < 1.45; t += 1 / 60) e.updateEnemies(1 / 60);
    if (kind === 'gravebinder') {
      const dead = e.enemies.filter((o: any) => o.risenBy === foe.id);
      assert.equal(dead.length, 2);
      e.damageEnemy(foe, 99999, 0, 0, '#fff');
      assert.ok(dead.every((o: any) => o.dyingTimer > 0));
    } else {
      assert.ok(e.stats.hp < full, kind);
    }
    e.render?.();
  }
});

/** A local co-op run whose final boss has just fallen. */
function coopVictory(): any {
  const e = newEngine();
  e.startLocalCoop([
    { slot: 0, enabled: true, name: 'A', deviceId: 'kb1', classId: 'knight' },
    { slot: 1, enabled: true, name: 'B', deviceId: 'kb2', classId: 'archer' },
  ]);
  const room = e.localCoopRoom;
  room.beginWave(20);
  Object.assign(room, { pendingSpawns: [], enemies: [], lava: [], spikes: [] });
  for (let t = 0; t < 2 && !e.victoryModalOpen; t += 1 / 60) e.update(1 / 60);
  return e;
}

test('local co-op: winning shows the victory screen once and endless mode carries on', () => {
  const huds: any[] = [];
  const e = coopVictory();
  const room = e.localCoopRoom;
  e.onHudUpdate = (h: any) => huds.push(h);
  assert.equal(e.victoryModalOpen, true);
  e.lastCoopHudSig = '';
  e.emitHud();
  assert.equal(huds.at(-1).victoryModalOpen, true);
  assert.equal(huds.at(-1).coopPlayers.length, 2);

  // The world waits behind the screen
  const before = room.elapsedTime;
  for (let i = 0; i < 60; i++) e.update(1 / 60);
  assert.equal(room.doorsOpen, false);
  assert.equal(room.elapsedTime, before);

  e.continueEndlessAfterVictory();
  assert.equal(room.doorsOpen, true);
  assert.equal(huds.at(-1).victoryModalOpen, false);
  room.beginWave(21);
  Object.assign(room, { pendingSpawns: [], enemies: [], doorsOpen: false, lava: [], spikes: [] });
  for (let i = 0; i < 150; i++) e.update(1 / 60);
  assert.equal(e.victoryModalOpen, false);
  assert.notEqual(e.mode, 'gameover');
});

test('local co-op: finishing keeps a saved solo run, and playing again can win again', () => {
  const solo = newRun();
  solo.beginWave(5);
  clearWave(solo);
  solo.returnToTitle();
  const key = 'ember_crypt_saved_run_v1';
  const saved = store.get(key);
  assert.ok(saved);

  const e = coopVictory();
  e.finishRunFromVictory();
  assert.equal(e.mode, 'gameover');
  assert.equal(e.endReason, 'victory');
  assert.equal(e.lastRunSnapshot.mode, 'coop');
  assert.equal(store.get(key), saved);

  e.startNewRun();
  assert.equal(e.mode, 'playing');
  assert.equal(e.endReason, null);
  assert.equal(e.localCoopRoom.wave, 1);
  e.localCoopRoom.beginWave(20);
  Object.assign(e.localCoopRoom, { pendingSpawns: [], enemies: [], lava: [], spikes: [] });
  for (let i = 0; i < 120; i++) e.update(1 / 60);
  assert.equal(e.victoryModalOpen, true);
});

/** How many times the fifth-stone panel opened. */
let panels = 0;

/** Fights the boss of a wave and closes the victory screen if one opens. Returns [boss, ending]. */
function fightBoss(e: any, wave: number): [string, string] {
  const sim = e.localCoopRoom ?? e;
  sim.beginWave(wave);
  assert.equal(sim.pendingSpawns[0], 'boss');
  Object.assign(sim, { pendingSpawns: [], enemies: [], lava: [], spikes: [], doorsOpen: false });
  sim.spawnEnemy('boss');
  const boss = sim.enemies[0];
  sim.damageEnemy(boss, 1e7, 0, 0);
  sim.enemies = [];
  if (sim === e) {
    for (let t = 0; t < 2 && !e.doorsOpen && !e.victoryModalOpen; t += 0.1) e.updateWaveSpawns(0.1);
  } else {
    // Level-ups would pause the room
    sim.pickups = [];
    // Long enough for the boss's opening line, which pauses the room
    for (let i = 0; i < 400 && !sim.doorsOpen && !e.victoryModalOpen; i++) e.update(1 / 60);
    assert.ok(sim.doorsOpen || e.victoryModalOpen);
  }
  const ending = !e.victoryModalOpen ? 'none' : e.victoryOverTyrant ? 'tyrant' : 'warden';
  e.continueEndlessAfterVictory();
  if (e.awakeningPending) {
    assert.equal(e.awakeningOpen, false, 'the boss is still speaking');
    // The instant kill skipped its opening line, which pauses the game
    e.dismissBossIntro();
    // A level-up would pause it too
    sim.pickups = [];
    for (let i = 0; i < 240 && !e.awakeningOpen; i++) e.update(1 / 60);
    assert.equal(e.storyBanner?.kind === 'boss_defeat', false);
  }
  panels += e.awakeningOpen ? 1 : 0;
  e.dismissAwakening();
  return [boss.bossKind, ending];
}

for (const mode of ['solo', 'local co-op']) {
  test(`${mode}: five different wardens fall before the Tyrant wakes, once per run`, () => {
    let e: any;
    panels = 0;
    const start = () => {
      if (mode === 'solo') return newRun();
      const c = newEngine();
      c.startLocalCoop([
        { slot: 0, enabled: true, name: 'A', deviceId: 'kb1', classId: 'knight' },
        { slot: 1, enabled: true, name: 'B', deviceId: 'kb2', classId: 'mage' },
      ]);
      c.localCoopRoom.stats.xpToNext = 1e9;
      return c;
    };
    e = start();
    const fights = [5, 10, 15, 20, 25].map((w) => fightBoss(e, w));
    assert.deepEqual(new Set(fights.map((f) => f[0])), new Set(BOSS_KINDS));
    assert.deepEqual(fights.map((f) => f[1]), ['none', 'none', 'none', 'warden', 'none']);
    assert.equal(panels, 1);
    assert.deepEqual(fightBoss(e, 30), ['ember_tyrant', 'tyrant']);
    const [again, ending] = fightBoss(e, 35);
    assert.notEqual(again, 'ember_tyrant');
    assert.equal(ending, 'none');
    if (mode === 'solo') assert.equal(e.progression.victories, 1);

    // The progress is kept: the next run meets him at wave 20
    e = start();
    assert.notEqual(fightBoss(e, 15)[0], 'ember_tyrant');
    assert.deepEqual(fightBoss(e, 20), ['ember_tyrant', 'tyrant']);
    assert.equal(panels, 1);
  });
}

test('solo: a run resumed after the Tyrant fell does not meet it again', () => {
  let e = newRun();
  e.progression.defeatedBosses = [...BOSS_KINDS];
  assert.equal(fightBoss(e, 20)[0], 'ember_tyrant');
  e = quitAndResume(e);
  assert.equal(e.tyrantSlain, true);
  assert.notEqual(fightBoss(e, 25)[0], 'ember_tyrant');
});

test('a stone is won only the first time, and the fifth opens a panel that holds the game', () => {
  const e = newRun();
  e.progression.defeatedBosses = BOSS_KINDS.slice(0, 4);
  e.recordBossDefeat(BOSS_KINDS[0], 160, 90);
  assert.equal(e.wonStones.length, 0);
  e.recordBossDefeat(BOSS_KINDS[4], 160, 90);
  assert.equal(e.wonStones.length, 1);

  e.progression.awakeningSeen = false;
  e.maybeOpenAwakening();
  assert.equal(e.awakeningOpen, true);
  const before = e.waveClearDelay;
  e.px = 100;
  e.keysHeld.add('ArrowRight');
  for (let i = 0; i < 30; i++) e.update(1 / 60);
  assert.equal(e.px, 100);
  assert.equal(e.waveClearDelay, before);
  e.togglePause();
  assert.equal(e.mode, 'playing');
  e.dismissAwakening();
  assert.equal(newEngine().progression.awakeningSeen, true);

  // Players who turned story text off are not interrupted
  e.progression.awakeningSeen = false;
  e.storyText = false;
  e.maybeOpenAwakening();
  assert.equal(e.awakeningOpen, false);
});

test('solo: a shrine waits for a beaten boss to finish its last words', () => {
  const e = newRun();
  const shrine = { id: 9001, kind: 'shrine', curseId: 'blood_pact', x: e.px, y: e.py, purchased: false };
  Object.assign(e, { pedestals: [{ ...shrine, progress: 0, cost: 0, label: '', accent: '#fff' }] });
  e.storyBanner = { kind: 'boss_defeat' };
  e.updateSoloPedestals(1 / 60);
  assert.equal(e.storyBanner.kind, 'boss_defeat');
  e.storyBanner = null;
  e.updateSoloPedestals(1 / 60);
  assert.equal(e.storyBanner.kind, 'shrine_whisper');
});

test('local co-op: a run is saved while playing, resumes after a restart, and ends with the run', () => {
  const roster = [
    { slot: 0, enabled: true, name: 'ANA', deviceId: 'kb1', classId: 'knight' },
    { slot: 1, enabled: false, name: 'P2', deviceId: 'off', classId: 'rogue' },
    { slot: 2, enabled: true, name: 'BO', deviceId: 'kb2', classId: 'mage' },
  ];
  const solo = newRun();
  solo.returnToTitle();
  const soloWave = solo.savedSoloRun.wave;

  let e = newEngine();
  e.startLocalCoop(roster);
  e.update(1 / 60);
  assert.ok(store.get('ember_crypt_saved_coop_v1'), 'saved as soon as a wave begins');
  Object.assign(e.localCoopRoom, { doors: [] });
  e.localCoopRoom.beginWave(8);
  e.update(1 / 60);

  // Damage is saved while playing, without quitting first
  const first = [...e.localCoopRoom.players.values()][0] as any;
  first.hp = 2;
  first.invulnTimer = 99;
  for (let i = 0; i < 70; i++) e.update(1 / 60);

  e = newEngine();
  assert.equal(e.savedCoopRun.run.wave, 8);
  assert.equal(e.canResumeCoopRun(), true);
  e.resumeSavedCoopRun();
  assert.equal(e.isLocalCoop, true);
  assert.equal(e.localCoopRoom.wave, 8);
  const heroes = [...e.localCoopRoom.players.values()] as any[];
  assert.deepEqual(heroes.map((p) => [p.name, p.classId, p.slot]), [['ANA', 'knight', 0], ['BO', 'mage', 2]]);
  assert.equal(heroes[0].hp, 2);
  assert.deepEqual([...e.localPlayerDevices.values()], ['kb1', 'kb2']);

  // The lobby can hand a hero another device
  e.returnToTitle();
  e.setLocalRoster(roster.map((s) => (s.slot === 2 ? { ...s, deviceId: 'pad1', classId: 'archer' } : s)) as any);
  e.resumeSavedCoopRun(true);
  assert.deepEqual([...e.localPlayerDevices.values()], ['kb1', 'pad1']);
  assert.equal(([...e.localCoopRoom.players.values()][1] as any).classId, 'mage');

  // Closing the game on the upgrade screen brings the same choices back
  e.localCoopRoom.rollIndividualUpgrades();
  e.saveCoopRun();
  e = newEngine();
  e.resumeSavedCoopRun();
  assert.equal(e.mode, 'upgrade');
  for (const st of e.localCoopRoom.getIndividualUpgradeStates()) e.chooseLocalUpgrade(st.playerId, 0);
  assert.equal(e.mode, 'playing');
  for (const p of e.localCoopRoom.players.values()) {
    assert.equal(Object.values(p.upgrades).reduce((a: number, b: any) => a + b, 0), 1);
  }
  assert.ok(e.savedCoopRun.heroes.every((h: any) => !h.pendingUpgradeIds));

  // Losing ends the save, and the solo save was never touched
  for (const p of e.localCoopRoom.players.values()) {
    p.invulnTimer = 0;
    e.localCoopRoom.damagePlayer(p, 999, 0, 0);
  }
  e.update(1 / 60);
  assert.equal(e.savedCoopRun, null);
  e.returnToTitle();
  assert.equal(newEngine().savedCoopRun, null);
  assert.equal(newEngine().savedSoloRun.wave, soloWave);
});

test('first-run guide: hints show once, wait behind a pedestal card, and can be turned back on', () => {
  let e = newRun();
  const play = (seconds: number) => {
    for (let i = 0; i < seconds * 60; i++) e.updateGuide(1 / 60);
  };
  play(0.1);
  assert.match(e.getGuideText(), /to move$/);
  play(5);
  assert.match(e.getGuideText(), /to move$/, 'stays until the hero walks');
  e.px += 3;
  play(0.1);
  assert.match(e.getGuideText(), /to move$/, 'being knocked back is not walking');
  e.setVirtualMove(1, 0);
  play(0.1);
  e.setVirtualMove(0, 0);
  assert.match(e.getGuideText(), /to attack$/);
  play(60);
  assert.equal(e.getGuideText(), null);
  assert.deepEqual(e.progression.guideSeen, ['move', 'attack', 'dash']);

  e.doorsOpen = true;
  e.pedestals = [{ id: 1, kind: 'supply_heart', x: 100, y: 100, cost: 5, purchased: false, progress: 0, label: 'HEART', subLabel: '', accent: '#fff' }];
  Object.assign(e, { px: 100, py: 100 });
  play(30);
  assert.equal(e.progression.guideSeen.length, 3, 'nothing is used up while the card is showing');
  Object.assign(e, { px: 250, py: 60 });
  play(0.1);
  assert.match(e.getGuideText(), /pedestal/);

  play(60);
  e = newEngine();
  assert.ok(e.progression.guideSeen.includes('door'), 'remembered after closing the game');
  e.setGuideEnabled(true);
  assert.deepEqual(newEngine().progression.guideSeen, []);
});

test('a dash covers about 40 pixels at any screen rate and is safe throughout', () => {
  for (const hz of [60, 120]) {
    const e = newEngine();
    e.startNewRun();
    e.setChamberState('frost', 'hall', 'south');
    Object.assign(e, { pillars: [], spikes: [], lava: [], props: [], px: 60, py: 96, facingAngle: 0 });
    e.triggerVirtualDash();
    for (let t = 0; t < hz * 0.4; t++) {
      Object.assign(e, { enemies: [], pendingSpawns: ['slime'], spawnTimer: 9 });
      e.update(1 / hz);
    }
    assert.ok(Math.abs(e.px - 100) < 3, `${hz} Hz dashed ${e.px - 60}`);
    e.destroy();
  }
  assert.ok(DASH_SECONDS < computeDerivedCombat({}, 'knight').dashInvuln);
});

test('solo: every hero can use the special move once it is charged', () => {
  for (const classId of ['knight', 'rogue', 'mage', 'archer']) {
    const e = newRun();
    e.selectedClass = classId;
    e.pendingSpawns = ['skeleton'];
    e.triggerVirtualSpecial();
    e.update(1 / 60);
    assert.equal(e.special.cast, null, 'not charged yet');
    e.special.charge = 99.5;
    e.spawnEnemy('skeleton', e.px + 24, e.py);
    const foe = e.enemies.at(-1);
    Object.assign(foe, { spawnAnimTimer: 0, hp: 5000, maxHp: 5000 });
    e.damageEnemy(foe, 1, 0, 0, '#fff');
    assert.equal(e.special.charge, 100);
    const hp = foe.hp;
    window.dispatchEvent(Object.assign(new Event('keydown'), { key: 'v', code: 'KeyV', repeat: false }));
    for (let i = 0; i < 200; i++) {
      e.invulnTimer = 9;
      if (i === 40) e.slashBuffer = 0.14;
      e.update(1 / 60);
      e.render(e.canvas.getContext('2d'));
    }
    assert.equal(e.special.cast, null, classId);
    assert.ok(foe.hp < hp, classId);
    e.destroy();
  }
});

test('solo: the mirror, the gambler and the dark room play through and survive a resume', () => {
  const run = (kind: string) => {
    const e = newRun();
    e.wave = 4;
    e.stats.coins = 90;
    e.pendingDoorTransition = door({ surprise: kind });
    e.completeSoloDoorTransition(e.pendingDoorTransition);
    return e;
  };
  const step = (e: any, seconds: number, kill = false) => {
    for (let i = 0; i < seconds * 60 && e.mode === 'playing'; i++) {
      e.invulnTimer = 9;
      if (kill) for (const foe of [...e.enemies]) e.damageEnemy(foe, 99999, 0, 0, '#fff');
      e.update(1 / 60);
      e.render(e.canvas.getContext('2d'));
    }
  };
  const find = (e: any, kind: string) => e.pedestals.find((p: any) => p.kind === kind);

  let e = run('mirror');
  e.completeSoloPedestalPurchase(find(e, 'mirror'));
  assert.equal(e.doorsOpen, false);
  step(e, 2);
  assert.deepEqual(e.enemies.map((x: any) => x.kind), ['mirrorShade']);
  // Quitting in the middle of the fight puts the shadow back in the mirror
  e = quitAndResume(e);
  assert.equal(e.surprise.phase, 'waiting');
  e.completeSoloPedestalPurchase(find(e, 'mirror'));
  step(e, 6, true);
  assert.equal(e.surprise.phase, 'done');
  assert.equal(e.mode, 'upgrade');
  assert.ok(e.progression.discoveredRooms.includes('mirror'));

  e = run('gambler');
  Object.assign(e, { px: 160, py: 142 });
  step(e, 20);
  assert.equal(e.lava.length, 0, 'no eruptions at the table');
  assert.equal(e.completeSoloPedestalPurchase(find(e, 'stake_gold')), true);
  Object.assign(e.surprise.roll, { his: 1, yours: 5 });
  step(e, 3);
  assert.equal(e.stats.coins, 120);
  assert.equal(e.surprise.throwsLeft, 2);
  e.saveCurrentSoloCheckpoint();
  e = quitAndResume(e);
  assert.equal(e.surprise.throwsLeft, 2, 'leaving does not buy more throws');

  e = run('blackout');
  assert.equal(e.doorsOpen, false);
  step(e, 40, true);
  assert.equal(e.surprise.phase, 'done');
  assert.equal(e.doorsOpen, true);
});

test('solo: surprise rooms keep the wave, pay out, and survive a resume', () => {
  const run = (kind: string) => {
    const e = newRun();
    e.wave = 4;
    e.stats.coins = 100;
    e.pendingDoorTransition = door({ surprise: kind });
    e.completeSoloDoorTransition(e.pendingDoorTransition);
    return e;
  };
  const play = (e: any, seconds: number) => {
    for (let i = 0; i < seconds * 30; i++) {
      for (const foe of [...e.enemies]) e.damageEnemy(foe, 99999, 0, 0, '#fff');
      e.updateEnemies?.(1 / 30);
      e.enemies = e.enemies.filter((x: any) => x.dyingTimer <= 0);
      e.updateWaveSpawns(1 / 30);
    }
  };
  const find = (e: any, kind: string) => e.pedestals.find((p: any) => p.kind === kind);

  let e = run('cursed_chest');
  assert.equal(e.wave, 4);
  assert.equal(e.doorsOpen, true);
  e.completeSoloPedestalPurchase(find(e, 'chest'));
  assert.equal(e.doorsOpen, false);
  // Quitting in the middle of the fight brings back the closed chest
  e = quitAndResume(e);
  assert.equal(e.surprise.phase, 'waiting');
  assert.equal(find(e, 'chest').purchased, false);
  e.completeSoloPedestalPurchase(find(e, 'chest'));
  play(e, 25);
  assert.equal(e.surprise.phase, 'done');
  assert.equal(e.pedestals.filter((p: any) => p.kind === 'relic').length, 2);
  // The open chest and its relics are still there afterwards
  e.mode = 'playing';
  e.saveCurrentSoloCheckpoint();
  e = quitAndResume(e);
  assert.equal(e.surprise.phase, 'done');
  assert.equal(find(e, 'chest').purchased, true);
  assert.equal(e.doorsOpen, true);

  e = run('survival');
  assert.equal(e.surprise.phase, 'fight');
  for (let i = 0; i < 26 * 30; i++) e.updateWaveSpawns(1 / 30);
  assert.equal(e.surprise.phase, 'done');
  assert.equal(e.doorsOpen, true);

  e = run('trapped_soul');
  e.stats.hp = 6;
  assert.equal(e.completeSoloPedestalPurchase(find(e, 'soul_free')), true);
  assert.equal(e.stats.hp, 2);
  assert.equal(e.mode, 'upgrade');
  e.chooseUpgrade(0);
  assert.equal(e.mode, 'playing');

  e = run('trapped_soul');
  e.stats.hp = 1;
  assert.equal(e.completeSoloPedestalPurchase(find(e, 'soul_free')), false);
  assert.equal(e.completeSoloPedestalPurchase(find(e, 'soul_take')), true);
  assert.deepEqual([e.stats.hp, e.stats.coins, e.special.charge], [e.stats.maxHp, 50, 100]);
});
