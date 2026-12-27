import test from 'node:test';
import assert from 'node:assert/strict';
import { CoopRoom } from './coopServer';
import {
  armouredDamage,
  BINDER_CROWD_LIMIT,
  castBeam,
  COLOSSUS_STOMP_RADIUS,
  isOnBeam,
  stepDeepFoe,
} from './deepFoes';
import { BIOME_FOES, BIOME_ORDER, buildWavePlan, DEEP_FOES, isDeepFoe } from './rules';

const make = (kind: any, extra: object = {}): any => ({
  kind,
  x: 160,
  y: 96,
  speed: 20,
  state: 'idle',
  stateTimer: 0,
  cooldown: 0,
  hopPhase: 0,
  flashTimer: 0,
  aimX: 0,
  aimY: 0,
  ...extra,
});

function run(foe: any, target: { x: number; y: number }, seconds: number, walls: any[] = [], crowd = 1) {
  const actions: any[] = [];
  for (let t = 0; t < seconds; t += 1 / 60) {
    foe.cooldown = Math.max(0, foe.cooldown - 1 / 60);
    const s = stepDeepFoe(foe, target, walls, crowd, 1 / 60, true);
    if (s.action) actions.push({ ...s.action, t });
  }
  return actions;
}

function arena(kind: string): any {
  const room: any = new CoopRoom('DEEP', {});
  room.addPlayer('p1', 'ONE', 'knight', 0);
  Object.assign(room, { pendingSpawns: [], enemies: [], lava: [], spikes: [], pillars: [], props: [], shiftBlocks: [] });
  const hero: any = [...room.players.values()][0];
  Object.assign(hero, { x: 160, y: 96, invulnTimer: 0 });
  room.spawnEnemy(kind, 190, 96);
  const foe = room.enemies[0];
  Object.assign(foe, { x: 190, y: 96, cooldown: 0, speed: 0 });
  return { room, hero, foe };
}

test('deep foes start at wave 10, everywhere, without pushing out the area enemy', () => {
  for (const biome of BIOME_ORDER) {
    const seen = new Set<string>();
    for (let wave = 1; wave <= 30; wave++) {
      if (wave % 5 === 0) continue;
      const { spawns, spawnModifiers } = buildWavePlan(wave, 1, 'standard', biome);
      const deep = spawns.filter(isDeepFoe);
      assert.equal(deep.length, wave < 10 ? 0 : wave < 14 ? 2 : wave < 20 ? 3 : 4, `${biome} ${wave}`);
      assert.equal(spawns.length, spawnModifiers.length);
      if (wave >= 2) assert.ok(spawns.includes(BIOME_FOES[biome]));
      deep.forEach((k) => seen.add(k));
    }
    assert.equal(seen.size, DEEP_FOES.length);
  }
});

test('the Gravebinder raises the dead after a warning, but not into a full room', () => {
  const [raise] = run(make('gravebinder'), { x: 60, y: 96 }, 3);
  assert.equal(raise.type, 'raise');
  assert.ok(raise.t > 1.2);
  assert.equal(raise.spots.length, 2);
  assert.equal(run(make('gravebinder', { isElite: true }), { x: 60, y: 96 }, 3)[0].spots.length, 3);
  assert.equal(run(make('gravebinder'), { x: 60, y: 96 }, 5, [], BINDER_CROWD_LIMIT).length, 0);
});

test('the Colossus slams only up close and is open afterwards', () => {
  assert.equal(run(make('cryptColossus', { speed: 0 }), { x: 40, y: 96 }, 5).length, 0);
  const foe = make('cryptColossus', { speed: 0 });
  const [stomp] = run(foe, { x: 170, y: 96 }, 1.2);
  assert.equal(stomp.radius, COLOSSUS_STOMP_RADIUS);
  assert.equal(foe.state, 'recover');
  assert.equal(armouredDamage(foe, 20), 20);
  assert.equal(armouredDamage({ ...foe, state: 'idle' }, 20), 10);
  assert.equal(armouredDamage({ kind: 'slime', state: 'idle' }, 20), 20);
});

test('the Wisp locks its line before firing, and walls stop the beam', () => {
  const foe = make('lanternWisp', { speed: 0 });
  const target = { x: 60, y: 96 };
  let locked = { x: 0, y: 0 };
  let to: any;
  for (let t = 0; t < 2 && !to; t += 1 / 60) {
    const s = stepDeepFoe(foe, target, [], 1, 1 / 60, true);
    if (foe.state === 'telegraph' && foe.stateTimer <= 0.5 && locked.x === 0) {
      locked = { x: foe.aimX, y: foe.aimY };
      target.y = 150; // side-stepping after the lock is safe
    }
    if (s.action?.type === 'beam') to = s.action.to;
  }
  assert.deepEqual(to, locked);
  assert.ok(isOnBeam({ x: 60, y: 98 }, foe, to, 10));
  assert.ok(!isOnBeam(target, foe, to, 10));

  const wall = { x: 100, y: 88, w: 16, h: 16 };
  const end = castBeam(foe, { x: -1, y: 0 }, [wall]);
  assert.ok(end.x >= 116 && end.x < 122);
  assert.ok(!isOnBeam({ x: 60, y: 96 }, foe, end, 10));
  assert.equal(run(make('lanternWisp', { speed: 0, isElite: true }), { x: 60, y: 96 }, 2.4).length, 2);
});

test('co-op: the raised dead are frail, worth nothing, and fall with their binder', () => {
  const { room, foe } = arena('gravebinder');
  for (let t = 0; t < 1.6; t += 1 / 30) room.updateEnemies(1 / 30);
  const dead = room.enemies.filter((e: any) => e.risenBy === foe.id);
  assert.equal(dead.length, 2);
  assert.ok(dead.every((e: any) => e.xp === 0 && e.coins === 0 && e.score === 0));
  room.spawnEnemy('skeleton', 60, 60);
  const bystander = room.enemies.at(-1);
  room.damageEnemy(foe, 99999, 0, 0);
  assert.ok(dead.every((e: any) => e.dyingTimer > 0));
  assert.equal(bystander.dyingTimer > 0, false);
});

test('co-op: slams and beams hurt a hero who stays in the marked area', () => {
  for (const kind of ['cryptColossus', 'lanternWisp']) {
    for (const dodge of [false, true]) {
      const { room, hero, foe } = arena(kind);
      const full = hero.hp;
      const fx = new Set<string>();
      for (let t = 0; t < 1.35; t += 1 / 30) {
        if (dodge && foe.state === 'telegraph' && foe.stateTimer < 0.4) hero.y = 96 + 58;
        room.updateEnemies(1 / 30);
        for (const ev of room.drainEvents()) if (ev.type === 'foe_fx') fx.add(ev.fx);
      }
      assert.ok(fx.has(kind === 'cryptColossus' ? 'stomp' : 'beam'));
      assert.equal(hero.hp < full, !dodge, `${kind} dodge ${dodge}`);
    }
  }
});
