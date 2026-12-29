import test from 'node:test';
import assert from 'node:assert/strict';
import { CoopRoom } from './coopServer';
import { getUpgradeSynergies } from './progression';
import { applyExecute, getSkills, getWardOrbs, THORNS_RADIUS, WARD_ORBIT_RADIUS } from './skills';

/** A room with one knight at the centre and nothing else in it. */
function arena(upgrades: Record<string, number>): any {
  const room: any = new CoopRoom('SKILL', {});
  room.addPlayer('p1', 'ONE', 'knight', 0);
  room.stats.upgrades = upgrades;
  Object.assign(room, { pendingSpawns: [], enemies: [], lava: [], spikes: [], pillars: [], props: [], projectiles: [] });
  const hero: any = [...room.players.values()][0];
  Object.assign(hero, { x: 160, y: 96, invulnTimer: 0 });
  return { room, hero };
}

function foe(room: any, x: number, y: number) {
  room.spawnEnemy('skeleton', x, y);
  const e = room.enemies.at(-1);
  Object.assign(e, { x, y, hp: 500, maxHp: 500 });
  return e;
}

const fxOf = (room: any) =>
  room.drainEvents().filter((ev: any) => ev.type === 'skill_fx').map((ev: any) => ev.fx);

test('Ember Ward burns foes it touches and eats enemy shots', () => {
  const { room, hero } = arena({ ember_ward: 2, searing_brand: 1 });
  const orbs = getWardOrbs(hero, 2, room.elapsedTime);
  assert.equal(orbs.length, 2);
  assert.ok(Math.abs(Math.hypot(orbs[0].x - 160, orbs[0].y - 96) - WARD_ORBIT_RADIUS) < 1e-6);
  const e = foe(room, orbs[0].x, orbs[0].y);
  const shot = { owner: 'enemy', vx: 0, vy: 0, x: orbs[1].x, y: orbs[1].y };
  room.projectiles = [shot, { ...shot, owner: 'player' }, { ...shot, x: 20 }];
  room.updatePlayers(0.0001);
  assert.ok(e.hp < 500 && e.burnTimer > 0);
  assert.equal(room.projectiles.length, 2);
  const hp = e.hp;
  room.updatePlayers(0.0001);
  assert.equal(e.hp, hp, 'one hit per pass');
});

test('Thornmail strikes back only at close foes, and chills them with frost', () => {
  const { room, hero } = arena({ thornmail: 1, frostbite: 1 });
  const near = foe(room, 180, 96);
  const far = foe(room, 160 + THORNS_RADIUS + 40, 96);
  room.damagePlayer(hero, 1, 180, 96);
  assert.ok(near.hp < 500 && near.slowTimer > 0);
  assert.equal(far.hp, 500);
  assert.ok(fxOf(room).includes('thorns'));
});

test('Patient Blade charges only while resting', () => {
  const hit = (upgrades: Record<string, number>, rest: number) => {
    const { room, hero } = arena(upgrades);
    const e = foe(room, 172, 96);
    Object.assign(hero, { facingAngle: 0, restTimer: rest, slashBuffer: 0.1, slashCooldown: 0 });
    room.updatePlayers(0.0001);
    assert.equal(hero.restTimer, 0);
    return 500 - e.hp;
  };
  const normal = hit({}, 9);
  assert.ok(normal > 0);
  assert.equal(hit({ patient_blade: 1 }, 0.2), normal);
  assert.ok(Math.abs(hit({ patient_blade: 1 }, 2) - normal * 1.8) <= 1);
});

test('Executioner finishes weak foes, and Headsman raises the bar', () => {
  const at = (hp: number) => ({ hp, maxHp: 100 });
  assert.equal(applyExecute(10, at(90), { executioner: 2 }), 10);
  assert.equal(applyExecute(10, at(25), { executioner: 2 }), 18);
  assert.equal(applyExecute(10, at(45), { executioner: 1 }), 10);
  assert.equal(applyExecute(10, at(45), { executioner: 1, patient_blade: 1 }), 14);
  assert.equal(applyExecute(10, at(5), {}), 10);
});

test('Falling Embers strike during fights only', () => {
  const { room } = arena({ falling_embers: 3 });
  for (let t = 0; t < 6; t += 0.1) room.updatePlayers(0.1);
  assert.deepEqual(fxOf(room), []);
  const e = foe(room, 230, 60);
  for (let t = 0; t < 6; t += 0.1) room.updatePlayers(0.1);
  assert.ok(fxOf(room).includes('fall'));
  assert.ok(e.hp < 500);
  assert.ok(getSkills({ falling_embers: 3 }).fallSeconds < getSkills({ falling_embers: 1 }).fallSeconds);
});

test('Battle Mend heals after a wave, once, and not in a run without healing', () => {
  for (const [modifier, healed] of [['standard', 1], ['no_hearts', 0]] as const) {
    const { room, hero } = arena({ battle_mend: 1 });
    room.modifier = modifier;
    room.wave = 11;
    hero.hp = 3;
    for (let t = 0; t < 1.3; t += 0.1) room.updateWaveSpawns(0.1);
    assert.equal(hero.hp, 3 + healed);
  }
});

test('the new combinations switch on with their pairs', () => {
  const on = (u: any) => getUpgradeSynergies(u).filter((s) => s.active).map((s) => s.id);
  assert.deepEqual(on({ ember_ward: 1 }), []);
  assert.deepEqual(on({ ember_ward: 1, searing_brand: 1 }), ['burning_ward']);
  assert.deepEqual(on({ thornmail: 1, frost_nova: 1 }), ['frozen_briar']);
  assert.deepEqual(on({ executioner: 1, patient_blade: 1 }), ['headsman']);
});
