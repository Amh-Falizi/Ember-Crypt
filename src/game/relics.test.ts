import test from 'node:test';
import assert from 'node:assert/strict';
import { CoopRoom } from './coopServer';
import {
  isStabbed,
  MAX_RELICS,
  RELIC_POOL,
  relicDamageMult,
  RelicId,
  rollRelicOffer,
  rollRelicPedestals,
  spendHourglass,
  winterCrownFactor,
} from './relics';
import { BOSS_ROOM_SHAPES, isPointOnFloor } from './rules';

function coop(relics: RelicId[]): any {
  const room: any = new CoopRoom('RELIC', {});
  room.addPlayer('p1', 'ONE', 'knight', 0);
  room.addPlayer('p2', 'TWO', 'knight', 1);
  Object.assign(room, { relics, pendingSpawns: [], enemies: [], lava: [], spikes: [], pillars: [], props: [] });
  for (const p of room.players.values()) p.invulnTimer = 0;
  return room;
}

test('a boss offers two different relics you do not have, until you carry three', () => {
  for (let i = 0; i < 200; i++) {
    const owned: RelicId[] = ['spent_hourglass', 'iron_soles'];
    const offer = rollRelicOffer(owned);
    assert.equal(new Set(offer).size, 2);
    assert.ok(!offer.includes('iron_soles') && !offer.includes('spent_hourglass'));
    assert.ok(!offer.includes('cracked_hourglass'), 'the hourglass works once per run');
  }
  assert.equal(RELIC_POOL.length, 10);
  assert.deepEqual(rollRelicOffer(RELIC_POOL.slice(0, MAX_RELICS)), []);
});

test('relics appear on clear floor, apart from each other, in every boss arena', () => {
  let id = 0;
  for (const shape of [...BOSS_ROOM_SHAPES, 'ember_throne'] as const) {
    const lava = { x: 126, y: 118 };
    const [a, b] = rollRelicPedestals([], shape, [lava], Math.random, () => id++);
    for (const p of [a, b]) {
      assert.ok(isPointOnFloor(shape, p.x, p.y), shape);
      assert.ok(Math.hypot(p.x - 134, p.y - 126) > 16, 'not on lava');
    }
    assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 40);
  }
});

test('damage relics, the crown and the hourglass follow their rules', () => {
  const well = { hp: 8, maxHp: 8 };
  assert.equal(relicDamageMult([], well, 999), 1);
  assert.equal(relicDamageMult(['misers_tooth'], well, 50), 1.1);
  assert.equal(relicDamageMult(['misers_tooth'], well, 9999), 1.3);
  assert.equal(relicDamageMult(['dying_coal'], well, 0), 1);
  assert.equal(relicDamageMult(['dying_coal'], { hp: 4, maxHp: 8 }, 0), 1.4);
  assert.ok(winterCrownFactor(['winter_crown'], 30, 'slime') < winterCrownFactor(['winter_crown'], 30, 'boss'));
  assert.equal(winterCrownFactor(['winter_crown'], 90, 'slime'), 1);
  const relics: RelicId[] = ['cracked_hourglass'];
  assert.equal(spendHourglass(relics), true);
  assert.equal(spendHourglass(relics), false);
});

test('co-op: taking a relic gives it to the team and removes the other', () => {
  const room = coop([]);
  room.wave = 5;
  room.isBossWave = true;
  room.openChamberDoors();
  const offers = room.pedestals.filter((p: any) => p.kind === 'relic');
  assert.equal(offers.length, 2);
  const [one, two] = [...room.players.values()] as any[];
  Object.assign(one, { x: offers[0].x, y: offers[0].y });
  Object.assign(two, { x: 160, y: 40 });
  room.updatePedestals(0.4);
  assert.equal(room.relics.length, 0, 'standing there as it appears is not enough');
  for (let t = 0; t < 2; t += 0.1) room.updatePedestals(0.1);
  assert.deepEqual(room.relics, [offers[0].relicId]);
  assert.ok(room.pedestals.every((p: any) => p.kind !== 'relic'));
  assert.deepEqual(room.getSnapshot(true).relics, room.relics);
  const bought = room.drainEvents().find((ev: any) => ev.type === 'purchase');
  assert.equal(bought.relicId, offers[0].relicId);
});

test('co-op: the hourglass saves one hero once', () => {
  const room = coop(['cracked_hourglass']);
  const [one, two] = [...room.players.values()] as any[];
  room.wave = 12;
  room.damagePlayer(one, 99, 0, 0);
  assert.equal(one.downed, false);
  assert.equal(one.hp, 2);
  room.damagePlayer(two, 99, 0, 0);
  assert.equal(two.downed, true);
});

test('co-op: eating lava heals and uses up the pool, but only when hurt and in a fight', () => {
  const room = coop(['toad_gullet']);
  const [one, two] = [...room.players.values()] as any[];
  Object.assign(one, { x: 108, y: 88, hp: one.maxHp });
  Object.assign(two, { x: 250, y: 60 });
  room.lava = [{ id: 1, x: 100, y: 80, phase: 'active', timer: 9, permanent: true, phaseOffset: 0 }];
  room.updateLava(0.01);
  assert.equal(room.lava.length, 1);
  one.hp = 3;
  room.doorsOpen = true;
  room.updateLava(0.01);
  assert.equal(one.hp, 3);
  room.doorsOpen = false;
  room.updateLava(0.01);
  assert.equal(one.hp, 4);
  assert.equal(room.lava.length, 0);
});

test('co-op: enemies chase the decoy, and slain enemies explode', () => {
  const room = coop(['shade_cloak', 'bomb_heart']);
  const [one, two] = [...room.players.values()] as any[];
  Object.assign(one, { x: 200, y: 96, dashBuffer: 0.1, dashCooldown: 0, inputDx: 1 });
  Object.assign(two, { x: 210, y: 96 });
  room.updatePlayers(1 / 60);
  assert.ok(room.decoy);
  Object.assign(room.decoy, { x: 60, y: 96 });
  room.spawnEnemy('slime', 130, 96);
  const [slime] = room.enemies;
  for (let i = 0; i < 40; i++) room.updateEnemies(1 / 60);
  assert.ok(slime.x < 128, 'walked away from the heroes toward the decoy');

  room.spawnEnemy('skeleton', slime.x + 20, slime.y);
  room.spawnEnemy('skeleton', slime.x + 120, slime.y);
  const [, near, far] = room.enemies;
  room.damageEnemy(slime, 9999, 0, 0, one);
  assert.ok(near.hp < near.maxHp);
  assert.equal(far.hp, far.maxHp);
});

test('co-op: iron soles turn spikes against enemies on the ground', () => {
  const spike = { x: 100, y: 80 };
  const foe = { x: 108, y: 88, dyingTimer: 0 };
  assert.equal(isStabbed({ ...foe, kind: 'skeleton' }, spike), true);
  assert.equal(isStabbed({ ...foe, kind: 'bat' }, spike), false);
  assert.equal(isStabbed({ ...foe, kind: 'skeleton', spikeTimer: 0.2 }, spike), false);

  const room = coop(['iron_soles']);
  const [one] = [...room.players.values()] as any[];
  Object.assign(one, { x: 108, y: 88 });
  room.spikes = [{ ...spike, phaseOffset: 0 }];
  room.spawnEnemy('skeleton', 108, 88);
  const hp = one.hp;
  for (let t = 0; t < 6; t += 0.05) {
    room.elapsedTime += 0.05;
    room.updateTraps();
  }
  assert.equal(one.hp, hp);
  assert.ok(room.enemies[0].hp < room.enemies[0].maxHp);
});
