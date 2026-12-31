import test from 'node:test';
import assert from 'node:assert/strict';
import { CoopRoom } from './coopServer';
import {
  areDevicesReady,
  CoopRunState,
  rewindToWaveStart,
  SavedCoopRun,
  sanitizeSavedCoopRun,
} from './coopSave';
import { createDefaultLocalRoster } from './localInput';
import { BOSS_KINDS, DOOR_TRIGGER_RADIUS, PEDESTAL_TRIGGER_RADIUS } from './rules';

/** The tests drive private state directly, hence `any`. */
function newRoom(modifier: any = 'standard'): any {
  const room = new CoopRoom('LOCAL', { upgradeMode: 'individual', modifier, beatenBosses: [] });
  room.addPlayer('local_0', 'ANA', 'knight', 0);
  room.addPlayer('local_1', 'BO', 'mage', 1);
  return room;
}

/** Saves to text and back, as closing and reopening the game does. */
function reload(state: CoopRunState): SavedCoopRun {
  const saved = sanitizeSavedCoopRun(
    JSON.parse(JSON.stringify({ version: 1, roster: createDefaultLocalRoster(), ...state }))
  );
  assert.ok(saved);
  return saved;
}

function restore(state: CoopRunState): any {
  const saved = reload(state);
  const room = newRoom(saved.run.modifier);
  room.restoreRun(saved);
  return room;
}

const heroes = (room: any): any[] => [...room.players.values()];

function clearRoom(room: any): void {
  Object.assign(room, { pendingSpawns: [], pendingSpawnModifiers: [], enemies: [], pickups: [], lava: [] });
  for (let i = 0; i < 60 && !room.doorsOpen && !room.victoryPending; i++) room.updateWaveSpawns(0.05);
}

test('a room with open doors comes back as it was left', () => {
  const room = newRoom();
  room.beginWave(5);
  const [ana, bo] = heroes(room);
  Object.assign(ana, { upgrades: { max_heart: 1, swift_boots: 2 }, bonusMaxHp: 2, kills: 9, coins: 4 });
  ana.maxHp += 2;
  Object.assign(bo, { hp: 0, downed: true });
  Object.assign(room.stats, { coins: 77, level: 6, xp: 12, xpToNext: 90, score: 3210, kills: 40 });
  room.relics = ['iron_soles'];
  room.teamMaxCombo = 21;
  clearRoom(room);
  assert.equal(room.doorsOpen, true);

  const next = restore(room.exportRun());
  const strip = (list: any[]) => list.map(({ id, ...rest }) => ({ ...rest, progress: 0 }));
  assert.deepEqual(strip(next.pedestals), strip(room.pedestals));
  assert.deepEqual(
    next.doors.map((d: any) => [d.side, d.targetBiome, d.targetShape, d.surprise]),
    room.doors.map((d: any) => [d.side, d.targetBiome, d.targetShape, d.surprise])
  );
  assert.equal(next.doorsOpen, true);
  assert.equal(next.wave, 5);
  assert.deepEqual(next.relics, ['iron_soles']);
  assert.equal(next.teamMaxCombo, 21);
  for (const key of ['coins', 'level', 'xp', 'xpToNext', 'score', 'kills']) {
    assert.equal(next.stats[key], room.stats[key], key);
  }
  const [ana2, bo2] = heroes(next);
  assert.deepEqual(ana2.upgrades, ana.upgrades);
  assert.deepEqual([ana2.hp, ana2.maxHp, ana2.kills, ana2.coins], [ana.hp, ana.maxHp, 9, 4]);
  assert.deepEqual([bo2.hp, bo2.downed], [0, true]);

  // Nobody walks out or buys something just by arriving
  for (const p of heroes(next)) {
    assert.ok(next.doors.every((d: any) => Math.hypot(p.x - d.triggerX, p.y - d.triggerY) > DOOR_TRIGGER_RADIUS));
    assert.ok(next.pedestals.every((k: any) => Math.hypot(p.x - k.x, p.y - k.y) > PEDESTAL_TRIGGER_RADIUS));
  }
  // The run goes on from here
  next.enterChamberDoor(next.doors.find((d: any) => !d.surprise));
  assert.ok(next.inMerchantRoom || next.wave === 6);
});

test('leaving in the middle of a wave restarts it, but keeps the damage and used relics', () => {
  const room = newRoom();
  room.relics = ['cracked_hourglass'];
  room.beginWave(7);
  const [ana, bo] = heroes(room);
  const start = room.exportRun();
  room.stats.coins += 50;
  room.relics = ['spent_hourglass'];
  ana.hp = 3;
  Object.assign(bo, { hp: 0, downed: true });

  const next = restore(rewindToWaveStart(start, room.exportRun()));
  assert.equal(next.wave, 7);
  assert.equal(next.doorsOpen, false);
  assert.ok(next.pendingSpawns.length > 0);
  assert.equal(next.stats.coins, start.run.coins);
  assert.deepEqual(next.relics, ['spent_hourglass']);
  const [ana2, bo2] = heroes(next);
  assert.equal(ana2.hp, 3);
  assert.equal(bo2.downed, false);
  assert.equal(bo2.hp, Math.floor(bo.maxHp / 2));
});

test('resuming a boss wave meets the same boss', () => {
  for (const kind of BOSS_KINDS) {
    const room = newRoom();
    room.pendingForcedBossKind = kind;
    room.beginWave(10);
    const next = restore(room.exportRun());
    assert.equal(next.pendingForcedBossKind, kind);
    assert.equal(next.pendingSpawns[0], 'boss');
  }
});

test('a win saved behind the victory screen resumes with its rewards, not the boss', () => {
  const room = newRoom();
  room.beginWave(20);
  clearRoom(room);
  assert.equal(room.victoryPending, true);
  const next = restore(room.exportRun());
  assert.equal(next.doorsOpen, true);
  assert.equal(next.victoryShown, true);
  assert.equal(next.pedestals.filter((p: any) => p.kind === 'relic').length, 2);
});

test('an unfinished upgrade choice, a curse and glass cannon survive', () => {
  const room = newRoom('glass_cannon');
  room.beginWave(5);
  clearRoom(room);
  room.activeCurses = ['blood_pact'];
  for (const p of heroes(room)) p.hp = p.maxHp = room.getEffectiveMaxHp(p.classId, 0, 2);
  room.rollIndividualUpgrades();
  const next = restore(room.exportRun());
  assert.equal(next.modifier, 'glass_cannon');
  assert.deepEqual(heroes(next).map((p) => p.maxHp), heroes(room).map((p) => p.maxHp));
  const ids = (r: any) => r.getIndividualUpgradeStates().map((s: any) => s.choices.map((c: any) => c.id));
  assert.deepEqual(ids(next), ids(room));
});

test('broken saves are refused, and finished runs are not saved', () => {
  const good = { version: 1, roster: createDefaultLocalRoster(), ...newRoom().exportRun() };
  assert.ok(sanitizeSavedCoopRun(good));
  for (const bad of [null, 'x', {}, { ...good, version: 2 }, { ...good, heroes: [good.heroes[0]] }, { ...good, run: null }]) {
    assert.equal(sanitizeSavedCoopRun(bad), null);
  }
  assert.ok(sanitizeSavedCoopRun({ ...good, heroes: [null, { hp: 'lots', upgrades: { nope: 3 } }] }));
  const allDown = sanitizeSavedCoopRun({ ...good, heroes: good.heroes.map((h: any) => ({ ...h, downed: true })) });
  assert.equal(allDown!.heroes[0].downed, false);
  const over = newRoom();
  over.phase = 'gameover';
  assert.equal(over.exportRun(), null);
});

test('devices are ready only when every controller is connected and nobody shares', () => {
  const roster = createDefaultLocalRoster();
  assert.equal(areDevicesReady(roster, []), true);
  roster[1].deviceId = 'pad0';
  assert.equal(areDevicesReady(roster, []), false);
  assert.equal(areDevicesReady(roster, [{ deviceId: 'pad0' }]), true);
  roster[1].deviceId = 'kb1';
  assert.equal(areDevicesReady(roster, []), false);
});
