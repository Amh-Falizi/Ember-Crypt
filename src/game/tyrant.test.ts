import test from 'node:test';
import assert from 'node:assert/strict';
import { CoopRoom } from './coopServer';
import { createEmptyProgression, recordProgressionBossDefeated } from './progression';
import {
  BOSS_KINDS,
  buildWavePlan,
  pickBossForWave,
  rollChamberDoors,
} from './rules';
import { isTrueEndingUnlocked } from './story';
import { getTyrantPhase, stepEmberTyrant, TyrantAction, TyrantState } from './tyrant';

const makeTyrant = (extra: Partial<TyrantState> = {}): TyrantState => ({
  x: 160,
  y: 70,
  speed: 26,
  hp: 1000,
  maxHp: 1000,
  state: 'idle',
  stateTimer: 0,
  cooldown: 0,
  hopPhase: 0,
  flashTimer: 0,
  aimX: 0,
  aimY: 0,
  ...extra,
});

function fight(boss: TyrantState, hero: { x: number; y: number }, seconds: number) {
  const dt = 1 / 60;
  const actions: TyrantAction[] = [];
  const moves: string[] = [];
  let last = boss.state;
  for (let t = 0; t < seconds; t += dt) {
    boss.cooldown = Math.max(0, boss.cooldown - dt);
    const s = stepEmberTyrant(boss, hero, dt);
    if (last !== 'telegraph' && boss.state === 'telegraph') moves.push(boss.bossAction!);
    last = boss.state;
    actions.push(...s.actions);
    boss.x = Math.max(40, Math.min(280, boss.x + s.moveX * dt));
    boss.y = Math.max(45, Math.min(145, boss.y + s.moveY * dt));
  }
  return { actions, moves };
}

const ALL = { beaten: [...BOSS_KINDS], tyrantSlain: false };

test('the Ember Tyrant waits behind all five wardens, from the winning wave on', () => {
  assert.equal(BOSS_KINDS.includes('ember_tyrant'), false);
  assert.equal(pickBossForWave(20, 'standard', Math.random, ALL), 'ember_tyrant');
  assert.equal(pickBossForWave(30, 'standard', Math.random, ALL), 'ember_tyrant');
  assert.equal(pickBossForWave(5, 'boss_rush', Math.random, ALL), 'ember_tyrant');
  assert.notEqual(pickBossForWave(15, 'standard', Math.random, ALL), 'ember_tyrant');
  // Once per run
  assert.notEqual(
    pickBossForWave(25, 'standard', Math.random, { ...ALL, tyrantSlain: true }),
    'ember_tyrant'
  );
  // One warden still standing keeps the door shut, and that is who you meet
  for (const missing of BOSS_KINDS) {
    const beaten = BOSS_KINDS.filter((b) => b !== missing);
    assert.equal(pickBossForWave(20, 'standard', Math.random, { beaten, tyrantSlain: false }), missing);
  }
  // Daily runs do not depend on anybody's progress
  for (let i = 0; i < 40; i++) assert.notEqual(pickBossForWave(20, 'standard'), 'ember_tyrant');

  const [door] = rollChamberDoors(19, 'moss', 'hall', 'south', Math.random, undefined, true, 'standard', ALL);
  assert.equal(door.targetBossKind, 'ember_tyrant');
  assert.equal(door.targetShape, 'ember_throne');
});

test('each phase uses its own attacks and never the same one twice in a row', () => {
  const seen = [990, 600, 300].map((hp) => {
    const boss = makeTyrant({ hp, tyrantPhase: getTyrantPhase(hp, 1000) });
    const { moves } = fight(boss, { x: 160, y: 110 }, 90);
    assert.ok(moves.length > 20);
    moves.forEach((m, i) => assert.notEqual(m, moves[i - 1]));
    return new Set(moves);
  });
  assert.ok(!seen[0].has('blink') && !seen[0].has('erupt'));
  assert.ok(seen[1].has('spore') && seen[1].has('blink') && seen[1].has('erupt'));
  assert.ok(seen[2].has('slam') && seen[2].has('blink'));
});

test('losing health starts each phase once, with a pause and two guards', () => {
  const boss = makeTyrant();
  fight(boss, { x: 160, y: 110 }, 2);
  for (const hp of [600, 300]) {
    boss.hp = hp;
    const { actions } = fight(boss, { x: 160, y: 110 }, 1);
    assert.equal(actions.filter((a) => a.type === 'summon').length, 1);
    assert.equal(boss.state, 'recover', 'gives the hero time to regroup');
  }
  assert.equal(fight(boss, { x: 160, y: 110 }, 20).actions.some((a) => a.type === 'summon'), false);
});

test('beating the Tyrant earns its feat but does not stand in for a warden', () => {
  const data = createEmptyProgression();
  assert.ok(recordProgressionBossDefeated(data, 'ember_tyrant').includes('tyrant_slain'));
  for (const b of BOSS_KINDS.slice(1)) recordProgressionBossDefeated(data, b);
  assert.equal(isTrueEndingUnlocked(data.defeatedBosses), false);
  assert.ok(recordProgressionBossDefeated(data, BOSS_KINDS[0]).includes('all_bosses'));
  assert.equal(isTrueEndingUnlocked(data.defeatedBosses), true);
});

test('co-op: the Tyrant appears on wave 20, fights through every phase and can be killed', () => {
  const room: any = new CoopRoom('KING', { beatenBosses: BOSS_KINDS });
  room.addPlayer('p1', 'ONE', 'knight', 0);
  room.addPlayer('p2', 'TWO', 'mage', 1);
  room.setChamberState('magma', 'ember_throne', 'south');
  room.beginWave(20);
  room.enemies = [];
  room.pendingSpawns = [];
  room.spawnEnemy('boss');
  const boss = room.enemies[0];
  assert.equal(boss.bossKind, 'ember_tyrant');
  const events = new Set<string>();
  for (const share of [1, 0.6, 0.3]) {
    boss.hp = Math.round(boss.maxHp * share);
    for (let t = 0; t < 15; t += 1 / 30) {
      for (const p of room.players.values()) Object.assign(p, { hp: 8, downed: false });
      room.updateEnemies(1 / 30);
      room.updateLava(1 / 30);
      for (const ev of room.drainEvents()) events.add(ev.fx ?? ev.type);
      assert.ok(Number.isFinite(boss.x) && boss.x > 16 && boss.x < 304);
    }
  }
  assert.ok(events.has('phase') && events.has('summon'));
  assert.ok(room.getSnapshot(true).enemies[0].bossAction);
  room.damageEnemy(boss, 1e6, 0, 0);
  assert.ok(boss.dyingTimer > 0);
});
