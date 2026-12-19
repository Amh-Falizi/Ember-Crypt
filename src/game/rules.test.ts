import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addXp,
  applyUpgrade,
  BOSS_KINDS,
  buildMeleeSlashSchedule,
  buildWavePlan,
  clampEntityToRoom,
  CLASS_DEFS,
  CLASS_ORDER,
  computeDerivedCombat,
  createInitialStats,
  findRandomLavaEruptionSpot,
  generateWaveLayout,
  getBossDef,
  getLavaEnemyBurnDamage,
  getMeleeStrikeSpecs,
  isPointInLavaPool,
  isPointInSlashArc,
  isSpikePhaseDangerous,
  LAVA_ACTIVE_SECONDS,
  LAVA_TELEGRAPH_SECONDS,
  MAX_LAVA_POOLS,
  normalizeVector,
  pickRandomBossKind,
  resolveCircleRect,
  rollUpgradeChoices,
  ROOM_LEFT,
  ROOM_RIGHT,
  ROOM_TOP,
  ROOM_BOTTOM,
  sanitizeClassId,
  shouldSlimeSplit,
  stepArrowBallistics,
  tickLavaPools,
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
    assert.ok(layout.lava.length >= 1 && layout.lava.length <= (wave % 5 === 0 ? 2 : 4));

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
    for (const lv of layout.lava) {
      assert.ok(lv.x >= ROOM_LEFT && lv.x + 16 <= ROOM_RIGHT);
      assert.ok(lv.y >= ROOM_TOP && lv.y + 16 <= ROOM_BOTTOM);
      assert.ok(Math.hypot(lv.x + 8 - 160, lv.y + 8 - 96) >= 34);
      assert.equal(lv.phase, 'active');
      assert.equal(lv.permanent, true);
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

test('lava pool lifecycle transitions telegraph -> active -> cooled and respects permanent flag', () => {
  const start = [
    { id: 1, x: 64, y: 64, phase: 'telegraph' as const, timer: LAVA_TELEGRAPH_SECONDS, permanent: false, phaseOffset: 0 },
    { id: 2, x: 128, y: 64, phase: 'active' as const, timer: 0, permanent: true, phaseOffset: 0 },
  ];

  // Telegraph pool is not yet dangerous
  assert.equal(isPointInLavaPool(72, 72, start[0]), false);
  assert.equal(isPointInLavaPool(136, 72, start[1]), true);

  // Advance past telegraph
  const eruptedStep = tickLavaPools(start, LAVA_TELEGRAPH_SECONDS + 0.05);
  assert.equal(eruptedStep.erupted.length, 1);
  assert.equal(eruptedStep.next[0].phase, 'active');
  assert.equal(isPointInLavaPool(72, 72, eruptedStep.next[0]), true);

  // Advance past active duration: temp cools, permanent remains
  const cooledStep = tickLavaPools(eruptedStep.next, LAVA_ACTIVE_SECONDS + 0.1);
  assert.equal(cooledStep.cooled.length, 1);
  assert.equal(cooledStep.next.length, 1);
  assert.equal(cooledStep.next[0].id, 2);
});

test('findRandomLavaEruptionSpot respects pool cap and avoids players and obstacles', () => {
  const player = [{ x: 160, y: 96 }];
  const spot = findRandomLavaEruptionSpot(player, [{ x: 64, y: 64, w: 16, h: 16 }], [], [], [], makeSeededRng(9));
  assert.ok(spot !== null);
  assert.ok(Math.hypot(spot.x + 8 - 160, spot.y + 8 - 96) >= 26);

  const full = Array.from({ length: MAX_LAVA_POOLS }, (_, i) => ({
    id: i + 1,
    x: 32 + i * 16,
    y: 48,
    phase: 'active' as const,
    timer: 5,
    permanent: false,
    phaseOffset: 0,
  }));
  assert.equal(findRandomLavaEruptionSpot(player, [], [], [], full, makeSeededRng(9)), null);
  assert.ok(getLavaEnemyBurnDamage(5) > getLavaEnemyBurnDamage(1));
});

test('all four character classes have distinct weapon stats and sanitize safely', () => {
  assert.deepEqual([...CLASS_ORDER], ['knight', 'rogue', 'mage', 'archer']);
  assert.equal(sanitizeClassId('mage'), 'mage');
  assert.equal(sanitizeClassId('invalid'), 'knight');

  const knight = computeDerivedCombat({}, 'knight');
  const rogue = computeDerivedCombat({}, 'rogue');
  const mage = computeDerivedCombat({}, 'mage');
  const archer = computeDerivedCombat({}, 'archer');

  assert.equal(CLASS_DEFS.knight.maxHp, 8);
  assert.equal(CLASS_DEFS.rogue.maxHp, 6);
  assert.equal(CLASS_DEFS.archer.maxHp, 5);
  assert.equal(CLASS_DEFS.mage.maxHp, 4);
  assert.ok(CLASS_DEFS.mage.maxHp < CLASS_DEFS.archer.maxHp);
  assert.ok(CLASS_DEFS.archer.maxHp < CLASS_DEFS.rogue.maxHp);
  assert.ok(mage.slashDamage > knight.slashDamage);
  assert.ok(mage.slashDamage > archer.slashDamage);
  assert.ok(mage.slashDamage > rogue.slashDamage);
  assert.ok(archer.slashDamage < mage.slashDamage);
  assert.equal(knight.attackStyle, 'melee');
  assert.equal(rogue.attackStyle, 'melee');
  assert.equal(mage.attackStyle, 'projectile');
  assert.equal(archer.attackStyle, 'projectile');
  assert.ok(rogue.moveSpeed > knight.moveSpeed);
  assert.ok(rogue.slashCooldown < knight.slashCooldown);
  assert.ok(rogue.dashCooldown < knight.dashCooldown);
  assert.equal(rogue.dualArc, true);
  assert.equal(knight.dualArc, false);
  assert.ok(mage.projectilePierce >= 2);
  assert.ok(archer.projectileSpeed > mage.projectileSpeed);
  assert.ok(archer.projectileMaxDist > 0);
});

test('getMeleeStrikeSpecs gives Rogue two mini angled arcs and Knight one broad arc', () => {
  const knightStrikes = getMeleeStrikeSpecs(100, 100, 0, 'knight');
  const rogueStrikes = getMeleeStrikeSpecs(100, 100, 0, 'rogue');

  assert.equal(knightStrikes.length, 1);
  assert.equal(rogueStrikes.length, 2);
  assert.notEqual(rogueStrikes[0].angle, rogueStrikes[1].angle);
  assert.ok(rogueStrikes[0].angle > 0 && rogueStrikes[1].angle < 0);
  assert.ok(rogueStrikes[0].sweep < knightStrikes[0].sweep);
  assert.ok(rogueStrikes[0].y !== rogueStrikes[1].y);

  const rogueDelayed = buildMeleeSlashSchedule('rogue', 0, '#38b6d6', '#f7cf4f', 12);
  assert.equal(rogueDelayed.length, 1);
  assert.equal(rogueDelayed[0].handIndex, 1);
  assert.ok(rogueDelayed[0].timer > 0);

  const rogueTwinDelayed = buildMeleeSlashSchedule('rogue', 1, '#38b6d6', '#f7cf4f', 12);
  assert.equal(rogueTwinDelayed.length, 3);
  assert.equal(rogueTwinDelayed[0].handIndex, 1);
  assert.equal(rogueTwinDelayed[1].angleOffset, Math.PI);
  assert.equal(rogueTwinDelayed[2].angleOffset, Math.PI);
  assert.ok(rogueTwinDelayed[2].timer > rogueTwinDelayed[1].timer);
  assert.ok(rogueTwinDelayed[1].timer > rogueTwinDelayed[0].timer);
});

test('stepArrowBallistics flies flat early then drops and lands at max range', () => {
  let state = {
    x: 50,
    y: 100,
    vx: 200,
    vy: 0,
    dist: 0,
    drop: 0,
    dropVy: 0,
    angle: 0,
    dropStartDist: 64,
    maxDist: 108,
  };

  // Early flight stays flat
  const early = stepArrowBallistics(state, 0.1);
  assert.equal(early.drop, 0);
  assert.equal(early.landed, false);

  let landed = false;
  let maxDropSeen = 0;
  for (let i = 0; i < 40; i++) {
    const next = stepArrowBallistics(state, 0.033);
    state = { ...state, ...next };
    maxDropSeen = Math.max(maxDropSeen, next.drop);
    if (next.landed) {
      landed = true;
      break;
    }
  }
  assert.equal(landed, true);
  assert.ok(maxDropSeen > 0, 'Expected arrow to drop downward after dropStartDist');
});

test('pickRandomBossKind selects across all three bosses fairly', () => {
  const seen = new Set<string>();
  const rng = makeSeededRng(123);
  for (let i = 0; i < 40; i++) {
    const kind = pickRandomBossKind(rng);
    seen.add(kind);
    assert.ok(getBossDef(kind).name.length > 0);
  }
  assert.equal(seen.size, BOSS_KINDS.length);
});


