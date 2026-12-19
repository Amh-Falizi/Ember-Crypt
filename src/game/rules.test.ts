import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addXp,
  applyUpgrade,
  buildWavePlan,
  clampEntityToRoom,
  computeDerivedCombat,
  createInitialStats,
  generateWaveLayout,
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

function makeSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

test('generateWaveLayout stays in bounds, respects player clearance, and varies counts', () => {
  const player = [{ x: 160, y: 96 }];
  const layouts = [1, 2, 3, 5, 7].map((w, idx) =>
    generateWaveLayout(w, player, makeSeededRng(100 + idx * 37))
  );

  for (let i = 0; i < layouts.length; i++) {
    const wave = [1, 2, 3, 5, 7][i];
    const layout = layouts[i];
    const maxPillars = wave % 5 === 0 ? 4 : 5;

    assert.ok(layout.pillars.length >= 2 && layout.pillars.length <= maxPillars);
    assert.ok(layout.spikes.length >= 2 && layout.spikes.length <= 5);
    assert.ok(layout.props.length >= 4 && layout.props.length <= 8);

    // Every object stays strictly inside playable room bounds and clear of player
    for (const pl of layout.pillars) {
      assert.ok(pl.x >= ROOM_LEFT && pl.x + pl.w <= ROOM_RIGHT);
      assert.ok(pl.y >= ROOM_TOP && pl.y + pl.h <= ROOM_BOTTOM);
      assert.ok(Math.hypot(pl.x + 8 - 160, pl.y + 8 - 96) >= 34);
    }
    for (const sp of layout.spikes) {
      assert.ok(sp.x >= ROOM_LEFT && sp.x + 16 <= ROOM_RIGHT);
      assert.ok(sp.y >= ROOM_TOP && sp.y + 16 <= ROOM_BOTTOM);
      assert.ok(Math.hypot(sp.x + 8 - 160, sp.y + 8 - 96) >= 30);
      assert.equal(isSpikePhaseDangerous(sp.phaseOffset), 'off');
    }
    for (const pr of layout.props) {
      assert.ok(pr.x >= ROOM_LEFT && pr.x + 14 <= ROOM_RIGHT);
      assert.ok(pr.y >= ROOM_TOP && pr.y + 14 <= ROOM_BOTTOM);
      assert.ok(Math.hypot(pr.x + 7 - 160, pr.y + 7 - 96) >= 28);
    }

    // No pillar overlaps any other pillar, spike, or prop
    for (let a = 0; a < layout.pillars.length; a++) {
      for (let b = a + 1; b < layout.pillars.length; b++) {
        const pa = layout.pillars[a];
        const pb = layout.pillars[b];
        assert.ok(Math.hypot(pa.x - pb.x, pa.y - pb.y) >= 44);
      }
      for (const sp of layout.spikes) {
        assert.ok(Math.hypot(layout.pillars[a].x - sp.x, layout.pillars[a].y - sp.y) >= 30);
      }
    }
  }

  // Deterministic for identical seed
  const a = generateWaveLayout(3, player, makeSeededRng(42));
  const b = generateWaveLayout(3, player, makeSeededRng(42));
  assert.deepEqual(a, b);
});
