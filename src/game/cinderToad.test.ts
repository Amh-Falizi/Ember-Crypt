import test from 'node:test';
import assert from 'node:assert/strict';
import { CoopRoom } from './coopServer';
import {
  BIOME_ORDER,
  buildWavePlan,
  CINDER_POOL_SECONDS,
  CinderToadState,
  createCinderPools,
  isPointInLavaPool,
  LavaPoolDef,
  MAX_CINDER_POOLS,
  ROOM_SHAPE_DEFS,
  RoomShapeId,
  getShapeTile,
  ROOM_LEFT,
  ROOM_TOP,
  stepCinderToad,
  tickLavaPools,
  TILE,
} from './rules';

const toads = (wave: number, biome: (typeof BIOME_ORDER)[number]) =>
  buildWavePlan(wave, 1, 'standard', biome).spawns.filter((k) => k === 'cinderToad').length;

const makeToad = (extra: Partial<CinderToadState> = {}): CinderToadState => ({
  x: 80,
  y: 100,
  speed: 24,
  state: 'idle',
  stateTimer: 0,
  cooldown: 0,
  hopPhase: 0,
  flashTimer: 0,
  ...extra,
});

let ids = 1;
const spit = (toad: object, target: object, lava: LavaPoolDef[] = [], shape: RoomShapeId = 'hall') =>
  createCinderPools(toad as any, target as any, shape, [], lava, () => ids++, () => 0);

test('Cinder Toads only join magma waves, a few at a time, without changing the enemy count', () => {
  for (let wave = 1; wave <= 30; wave++) {
    for (const biome of BIOME_ORDER) {
      if (biome !== 'magma') assert.equal(toads(wave, biome), 0);
    }
    assert.equal(
      buildWavePlan(wave, 1, 'standard', 'magma').spawns.length,
      buildWavePlan(wave).spawns.length
    );
  }
  assert.deepEqual([1, 2, 6, 11].map((w) => toads(w, 'magma')), [0, 1, 2, 3]);
});

test('a Cinder Toad winds up, spits once, then rests', () => {
  const toad = makeToad();
  const target = { x: 160, y: 100 };
  assert.equal(stepCinderToad(toad, target, 0.05, false).startedAttack, false, 'waits for its turn');
  assert.equal(stepCinderToad(toad, target, 0.05, true).startedAttack, true);
  let spits = 0;
  const seen = new Set<string>();
  for (let t = 0; t < 2; t += 0.05) {
    if (stepCinderToad(toad, target, 0.05, true).spit) spits += 1;
    seen.add(toad.state);
  }
  assert.equal(spits, 1);
  assert.deepEqual([...seen], ['telegraph', 'recover', 'idle']);
});

test('a spit warns first, covers the target, and cools sooner than a normal eruption', () => {
  const target = { x: 150, y: 100 };
  let [pool] = spit(makeToad(), target);
  assert.equal(isPointInLavaPool(target.x, target.y, pool), false, 'harmless while in the air');
  [pool] = tickLavaPools([pool], 1.3).next;
  assert.equal(isPointInLavaPool(target.x, target.y, pool), true);
  assert.equal(tickLavaPools([pool], CINDER_POOL_SECONDS + 0.1).next.length, 0);
});

test('standing still in the open is never safe, wherever the hero is on a tile', () => {
  for (let dx = 0; dx < TILE; dx++) {
    for (let dy = 0; dy < TILE; dy++) {
      const target = { x: 144 + dx, y: 96 + dy };
      const [pool] = tickLavaPools(spit(makeToad(), target), 1.3).next;
      assert.equal(isPointInLavaPool(target.x, target.y, pool), true, `offset ${dx},${dy}`);
    }
  }
});

test('spits land on floor tiles only, never stack, and are capped', () => {
  for (const shape of Object.keys(ROOM_SHAPE_DEFS) as RoomShapeId[]) {
    for (let y = ROOM_TOP + 4; y < ROOM_TOP + 130; y += 9) {
      for (let x = ROOM_LEFT + 4; x < ROOM_LEFT + 280; x += 9) {
        for (const p of spit(makeToad({ isElite: true }), { x, y }, [], shape)) {
          for (const [cx, cy] of [[p.x, p.y], [p.x + 15, p.y], [p.x, p.y + 15], [p.x + 15, p.y + 15]]) {
            const col = Math.floor((cx - ROOM_LEFT) / TILE);
            const row = Math.floor((cy - ROOM_TOP) / TILE);
            assert.equal(getShapeTile(shape, col, row), 'floor', `${shape} ${x},${y}`);
          }
        }
      }
    }
  }
  const target = { x: 150, y: 100 };
  const lava = spit(makeToad(), target);
  assert.equal(spit(makeToad(), target, lava).length, 0);
  assert.equal(spit(makeToad({ isElite: true }), target).length, 2);
  const full = Array.from({ length: MAX_CINDER_POOLS }, () => ({ ...lava[0], x: 32, y: 48 }));
  assert.equal(spit(makeToad(), target, full).length, 0);
});

test('co-op: a Cinder Toad spits lava that burns other foes but not itself', () => {
  const room: any = new CoopRoom('TOAD', {});
  room.addPlayer('p1', 'ONE', 'knight', 0);
  room.phase = 'playing';
  room.biome = 'magma';
  room.roomShape = 'hall';
  Object.assign(room, { pendingSpawns: [], enemies: [], lava: [], pillars: [], props: [], shiftBlocks: [], spikes: [] });
  room.lavaEruptTimer = 999;
  const player = [...room.players.values()][0] as any;
  Object.assign(player, { x: 200, y: 104, downed: false });
  room.spawnEnemy('cinderToad', 100, 104);
  room.enemies[0].cooldown = 0;
  room.updateEnemies(0.05);
  for (let i = 0; i < 20 && room.lava.length === 0; i++) room.updateEnemies(0.05);
  assert.equal(room.lava.length, 1);
  assert.equal(room.getSnapshot(true).lava[0].spitFromX, room.lava[0].spitFromX, 'clients can draw the glob');

  room.updateLava(1.3);
  const pool = room.lava[0];
  room.spawnEnemy('slime', 100, 60);
  const [toad, slime] = room.enemies;
  for (const e of [toad, slime]) Object.assign(e, { x: pool.x + 8, y: pool.y + 8 });
  room.updateLava(0.05);
  assert.equal(toad.hp, toad.maxHp);
  assert.ok(slime.hp < slime.maxHp);
});
