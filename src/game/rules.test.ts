import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addXp,
  applyUpgrade,
  buildWavePlan,
  clampEntityToRoom,
  computeDerivedCombat,
  createInitialStats,
  isPointInSlashArc,
  isSpikePhaseDangerous,
  normalizeVector,
  resolveCircleRect,
  rollUpgradeChoices,
  ROOM_LEFT,
  ROOM_RIGHT,
  ROOM_TOP,
  ROOM_BOTTOM,
  shouldSlimeSplit,
  xpThresholdForLevel,
} from './rules';

test('normalizeVector returns unit length or zero vector', () => {
  const zero = normalizeVector(0, 0);
  assert.equal(zero.x, 0);
  assert.equal(zero.y, 0);

  const diag = normalizeVector(1, 1);
  assert.ok(Math.abs(Math.hypot(diag.x, diag.y) - 1) < 1e-6);
});

test('clampEntityToRoom keeps entity strictly within playable stone bounds', () => {
  const clamped = clampEntityToRoom(-50, 999, 6);
  assert.equal(clamped.x, ROOM_LEFT + 6);
  assert.equal(clamped.y, ROOM_BOTTOM - 6);

  const clamped2 = clampEntityToRoom(500, -10, 6);
  assert.equal(clamped2.x, ROOM_RIGHT - 6);
  assert.equal(clamped2.y, ROOM_TOP + 6);
});

test('resolveCircleRect pushes entity out of pillar obstacle', () => {
  const pillar = { x: 64, y: 56, w: 16, h: 16 };
  const outside = resolveCircleRect(60, 64, 6, pillar);
  assert.ok(outside.x <= 64 - 6 + 0.01);

  const clear = resolveCircleRect(10, 10, 6, pillar);
  assert.equal(clear.x, 10);
  assert.equal(clear.y, 10);
});

test('buildWavePlan spawns Crypt Knight boss every 5th wave and scales difficulty', () => {
  const w1 = buildWavePlan(1);
  assert.equal(w1.isBossWave, false);
  assert.ok(w1.spawns.includes('slime'));
  assert.ok(w1.spawns.length >= 4);

  const w5 = buildWavePlan(5);
  assert.equal(w5.isBossWave, true);
  assert.equal(w5.spawns[0], 'boss');
  assert.ok(w5.hpScale > w1.hpScale);
  assert.ok(w5.speedScale > w1.speedScale);

  const w10 = buildWavePlan(10);
  assert.equal(w10.isBossWave, true);
  assert.ok(w10.hpScale > w5.hpScale);
});

test('shouldSlimeSplit only triggers for regular slimes on wave 2+', () => {
  assert.equal(shouldSlimeSplit('slime', 1), false);
  assert.equal(shouldSlimeSplit('slime', 2), true);
  assert.equal(shouldSlimeSplit('miniSlime', 4), false);
  assert.equal(shouldSlimeSplit('skeleton', 4), false);
});

test('addXp triggers level-up and rolls 3 distinct upgrades', () => {
  const initial = createInitialStats();
  const threshold = xpThresholdForLevel(1);
  const res = addXp(initial, threshold + 5);
  assert.equal(res.leveledUp, true);
  assert.equal(res.next.level, 2);
  assert.equal(res.next.xp, 5);
  assert.ok(res.next.xpToNext > threshold);

  const choices = rollUpgradeChoices(res.next.upgrades, () => 0.2, 3);
  assert.equal(choices.length, 3);
  const uniqueIds = new Set(choices.map((c) => c.id));
  assert.equal(uniqueIds.size, 3);
});

test('applyUpgrade max_heart increases max HP and heals 2 half-hearts', () => {
  let stats = createInitialStats();
  stats = { ...stats, hp: 5 };
  stats = applyUpgrade(stats, 'max_heart');
  assert.equal(stats.maxHp, 10);
  assert.equal(stats.hp, 7);
  assert.equal(stats.upgrades.max_heart, 1);
});

test('computeDerivedCombat reflects swift boots, ember edge, and vampiric blade', () => {
  const base = computeDerivedCombat({});
  const upgraded = computeDerivedCombat({
    swift_boots: 2,
    iron_edge: 2,
    vampiric_blade: 1,
    twin_slash: 1,
    chain_lightning: 2,
  });

  assert.ok(upgraded.moveSpeed > base.moveSpeed);
  assert.ok(upgraded.slashDamage > base.slashDamage);
  assert.ok(upgraded.dashCooldown < base.dashCooldown);
  assert.equal(upgraded.twinSlashLevel, 1);
  assert.equal(upgraded.vampEveryKills, 6);
  assert.ok(upgraded.lightningDamage > 0);
});

test('isPointInSlashArc respects direction and radius', () => {
  // Hero at (100, 100) facing right (angle 0)
  assert.equal(isPointInSlashArc(100, 100, 0, 118, 100, 6, 24), true);
  assert.equal(isPointInSlashArc(100, 100, 0, 80, 100, 6, 24), false);
  assert.equal(isPointInSlashArc(100, 100, 0, 145, 100, 6, 24), false);
});

test('isSpikePhaseDangerous follows off -> warn -> on cycle', () => {
  assert.equal(isSpikePhaseDangerous(0.5), 'off');
  assert.equal(isSpikePhaseDangerous(2.5), 'warn');
  assert.equal(isSpikePhaseDangerous(3.6), 'on');
  assert.equal(isSpikePhaseDangerous(4.4), 'off');
});
