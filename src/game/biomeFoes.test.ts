import test from 'node:test';
import assert from 'node:assert/strict';
import { CoopRoom } from './coopServer';
import {
  BIOME_FOES,
  BIOME_ORDER,
  BiomeFoeState,
  buildWavePlan,
  FoeFx,
  FoeStep,
  isBiomeFoe,
  sporeRadius,
  stepRimeRam,
  stepSporecap,
  stepTombShade,
} from './rules';

const makeFoe = (extra: Partial<BiomeFoeState> = {}): BiomeFoeState => ({
  x: 80,
  y: 100,
  speed: 24,
  state: 'idle',
  stateTimer: 0,
  cooldown: 0,
  hopPhase: 0,
  flashTimer: 0,
  aimX: 0,
  aimY: 0,
  ...extra,
});

/** Runs a foe for a while inside a walled box, returning what it did and when. */
function simulate(foe: BiomeFoeState, step: (dt: number) => FoeStep, seconds: number) {
  const dt = 1 / 60;
  const fx: { fx: FoeFx; t: number; x: number; y: number }[] = [];
  for (let t = 0; t < seconds; t += dt) {
    const s = step(dt);
    if (s.fx) fx.push({ fx: s.fx, t, ...(s.at ?? { x: foe.x, y: foe.y }) });
    foe.x = Math.max(30, Math.min(290, foe.x + s.moveX * dt));
    foe.y = Math.max(40, Math.min(150, foe.y + s.moveY * dt));
  }
  return fx;
}

test('every area has its own enemy, and it never shows up anywhere else', () => {
  assert.equal(new Set(Object.values(BIOME_FOES)).size, BIOME_ORDER.length);
  for (const biome of BIOME_ORDER) {
    for (let wave = 1; wave <= 30; wave++) {
      const { spawns } = buildWavePlan(wave, 1, 'standard', biome);
      assert.equal(spawns.length, buildWavePlan(wave).spawns.length);
      assert.ok(spawns.filter(isBiomeFoe).every((k) => k === BIOME_FOES[biome]));
      if (wave === 1) assert.equal(spawns.some(isBiomeFoe), false);
      if (wave === 2) assert.equal(spawns.filter(isBiomeFoe).length, 1);
    }
  }
});

test('a Tomb Shade strikes the spot it marked, so a hero who moves off it is safe', () => {
  const foe = makeFoe();
  const hero = { x: 160, y: 100 };
  let t = 0;
  const fx = simulate(foe, (dt) => {
    t += dt;
    if (foe.state === 'telegraph' && foe.stateTimer < 0.45) hero.x = 200;
    return stepTombShade(foe, hero, dt, true);
  }, 1.2);
  assert.deepEqual(fx.map((f) => [f.fx, f.x, f.y]), [['strike', 160, 100]]);
  assert.equal(foe.state, 'recover');
});

test('an elite Tomb Shade strikes twice before resting', () => {
  const foe = makeFoe({ isElite: true });
  const fx = simulate(foe, (dt) => stepTombShade(foe, { x: 160, y: 100 }, dt, true), 2);
  assert.equal(fx.length, 2);
  assert.ok(fx[1].t - fx[0].t > 0.5, 'the second strike has its own warning');
});

test('a Rime Ram bounces off one wall, then crashes and is dizzy', () => {
  const foe = makeFoe({ x: 200 });
  const fx = simulate(foe, (dt) => stepRimeRam(foe, { x: 270, y: 100 }, dt, true), 2.7);
  assert.equal(fx[0].fx, 'bounce');
  assert.ok(fx[0].x > 285, 'bounced at the wall');
  assert.equal(foe.state, 'recover');
  assert.ok(foe.x < 200, 'came back the other way');

  const elite = makeFoe({ x: 200, y: 100, speed: 40, isElite: true });
  const eliteFx = simulate(elite, (dt) => stepRimeRam(elite, { x: 260, y: 140 }, dt, true), 2.45);
  assert.ok(eliteFx.filter((f) => f.fx === 'bounce').length > 1);
});

test('a chilled Rime Ram does not bounce off thin air', () => {
  const foe = makeFoe({ x: 60 });
  const fx = simulate(foe, (dt) => {
    const s = stepRimeRam(foe, { x: 200, y: 100 }, dt, true);
    return { ...s, moveX: s.moveX * 0.48, moveY: s.moveY * 0.48 };
  }, 1.8);
  assert.deepEqual(fx, []);
});

test('a Sporecap only puffs when it can reach a hero or a wounded foe', () => {
  const far = { x: 280, y: 140 };
  const ally = { x: 90, y: 100, kind: 'slime' as const, hp: 20, maxHp: 20, dyingTimer: 0 };
  assert.equal(stepSporecap(makeFoe(), far, [ally], 0.02, true).startedAttack, false);
  assert.equal(stepSporecap(makeFoe(), far, [{ ...ally, hp: 5 }], 0.02, true).startedAttack, true);
  assert.equal(stepSporecap(makeFoe(), { x: 95, y: 100 }, [], 0.02, true).startedAttack, true);
  const boss = { ...ally, kind: 'boss' as const, hp: 5 };
  assert.equal(stepSporecap(makeFoe(), far, [boss], 0.02, true).startedAttack, false);
});

function coopWith(biome: (typeof BIOME_ORDER)[number]) {
  const room: any = new CoopRoom('FOES', {});
  room.addPlayer('p1', 'ONE', 'knight', 0);
  Object.assign(room, { phase: 'playing', biome, roomShape: 'hall' });
  Object.assign(room, { pendingSpawns: [], enemies: [], lava: [], pillars: [], props: [], shiftBlocks: [], spikes: [] });
  const player: any = [...room.players.values()][0];
  Object.assign(player, { x: 200, y: 104, downed: false, invulnTimer: 0 });
  room.drainEvents();
  const run = (seconds: number) => {
    for (let t = 0; t < seconds; t += 1 / 30) room.updateEnemies(1 / 30);
    return room.drainEvents().filter((ev: any) => ev.type === 'foe_fx');
  };
  return { room, player, run };
}

test('co-op: Tomb Shades and Rime Rams hit a hero who stands still', () => {
  for (const [biome, kind, fx] of [
    ['crypt', 'tombShade', 'strike'],
    ['frost', 'rimeRam', undefined],
  ] as const) {
    const { room, player, run } = coopWith(biome);
    room.spawnEnemy(kind, 100, 104);
    room.enemies[0].cooldown = 0;
    const hp = player.hp;
    const events = run(1.6);
    assert.equal(player.hp, hp - 1, kind);
    if (fx) assert.equal(events[0].fx, fx);
  }
});

test('co-op: a Sporecap cloud heals wounded foes and hurts heroes in range only', () => {
  const { room, player, run } = coopWith('moss');
  room.spawnEnemy('sporecap', 200, 134);
  room.spawnEnemy('shieldbearer', 170, 134);
  const [cap, foe] = room.enemies;
  cap.cooldown = 0;
  foe.speed = 0;
  foe.hp = 10;
  const hp = player.hp;
  const events = run(1.1);
  assert.equal(events[0].fx, 'puff');
  assert.equal(events[0].healed.length, 1);
  assert.ok(foe.hp > 10 && foe.hp <= foe.maxHp);
  assert.equal(player.hp, hp - 1);

  player.x = cap.x + sporeRadius() + 30;
  player.invulnTimer = 0;
  foe.hp = 10;
  cap.state = 'telegraph';
  cap.stateTimer = 0.01;
  run(0.05);
  assert.equal(player.hp, hp - 1, 'out of reach');
});
