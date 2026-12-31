import test from 'node:test';
import assert from 'node:assert/strict';
import { loadLocalRoster } from './localInput';
import {
  addXp,
  applyEliteModifiers,
  applyUpgrade,
  ARROW_DROP_START_DIST,
  ARROW_MAX_DIST,
  BIOME_DEFS,
  BIOME_ORDER,
  biomeForBoss,
  BOSS_FROST_DURATION,
  BOSS_FROST_SLOW_FACTOR,
  BOSS_KINDS,
  BOSS_ROOM_SHAPES,
  computeGlassCannonMaxHp,
  getScoresForModifier,
  getVolatileBlastEnemyDamage,
  insertModifierHighScore,
  isShieldBlockingHit,
  RUN_MODIFIER_DEFS,
  RUN_MODIFIER_ORDER,
  sanitizeRunModifier,
  SHIELDBEARER_BLOCK_MULT,
  DEFAULT_USER_SETTINGS,
  getScreenShakeScale,
  sanitizeScreenShakeMode,
  sanitizeTouchControlsMode,
  sanitizeVolume,
  VOLATILE_BLAST_RADIUS,
  VOLATILE_FUSE_SECONDS,
  buildMeleeSlashSchedule,
  buildWavePlan,
  clampEntityToRoom,
  CLASS_DEFS,
  CLASS_ORDER,
  computeDerivedCombat,
  computeEnemyHpScale,
  computeShatterDamage,
  computeThermalShockDamage,
  computeWildfireDamage,
  createInitialShiftBlocks,
  createInitialStats,
  CURSE_DEFS,
  CURSE_ORDER,
  findRandomLavaEruptionSpot,
  generateWaveLayout,
  getBossDef,
  getDoorSpawnPoint,
  getDoorwayAprons,
  getEnemyBaseStats,
  getHitDamage,
  getMaxFoesAlive,
  getSpawnInterval,
  getWaveClearHeal,
  getLavaEnemyBurnDamage,
  getMeleeStrikeSpecs,
  getMerchantRerollCost,
  getMerchantUpgradeCost,
  getShapeBlockedRects,
  getShapeChasmRects,
  getShapeRockRects,
  getShapeTile,
  isChamberClearWave,
  isNextWaveBoss,
  isPointInLavaPool,
  isPointInSlashArc,
  isPointOnFloor,
  isRectOnWalkableFloor,
  isSpikePhaseDangerous,
  LAVA_ACTIVE_SECONDS,
  LAVA_TELEGRAPH_SECONDS,
  MAX_LAVA_POOLS,
  MAX_PLAYER_PROJECTILES,
  normalizeVector,
  oppositeDoorSide,
  OVERCHARGE_MAX_PROJECTILES,
  pickNextRoomShape,
  pickRandomBossKind,
  pickShapeEnemySpawnPoint,
  POWERUP_FLOOR_CAP,
  POWERUP_ORDER,
  resolveAttackHit,
  resolveCircleRect,
  resolveProjectileAngles,
  rollChamberDoors,
  rollMerchantRoomPedestals,
  rollPostBossPedestals,
  rollPowerUpDrop,
  rollUpgradeChoices,
  scaleCoinValue,
  ROOM_GRID_COLS,
  ROOM_GRID_ROWS,
  ROOM_LEFT,
  ROOM_RIGHT,
  ROOM_SHAPE_DEFS,
  ROOM_SHAPE_ORDER,
  insertHighScore,
  loadRecords,
  MAX_HIGH_SCORES,
  qualifiesForHighScores,
  sanitizeInitials,
  ROOM_TOP,
  ROOM_BOTTOM,
  sanitizeClassId,
  sanitizePowerUpId,
  SHIFT_TELEGRAPH_SECONDS,
  shouldSlimeSplit,
  BONE_BOOMERANG_CATCH_RADIUS,
  BONE_BOOMERANG_MAX_DIST,
  BONE_BOOMERANG_SPEED,
  BONE_BOOMERANG_SPIN_RATE,
  stepArrowBallistics,
  stepBoomerangBone,
  stepShiftBlocks,
  tickLavaPools,
  triggerRandomShift,
  applyComboDamageBonus,
  applyComboScoreBonus,
  applyComboXpBonus,
  ATTACK_COMBO_WINDOW,
  COMBO_TIERS,
  FINISHER_SPECS,
  getComboTier,
  getComboTierIndex,
  stepAttackCombo,
  UPGRADE_POOL,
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
  assert.ok(w1.spawns.length >= 3);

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
  assert.equal(stats.maxHp, 12);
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
  assert.deepEqual([...CLASS_ORDER], ['knight', 'rogue', 'archer', 'mage']);
  assert.equal(sanitizeClassId('mage'), 'mage');
  assert.equal(sanitizeClassId('invalid'), 'knight');

  const knight = computeDerivedCombat({}, 'knight');
  const rogue = computeDerivedCombat({}, 'rogue');
  const mage = computeDerivedCombat({}, 'mage');
  const archer = computeDerivedCombat({}, 'archer');

  assert.equal(CLASS_DEFS.knight.maxHp, 10);
  assert.equal(CLASS_DEFS.knight.maxHpCap, 16);
  assert.equal(CLASS_DEFS.rogue.maxHp, 8);
  assert.equal(CLASS_DEFS.rogue.maxHpCap, 12);
  assert.equal(CLASS_DEFS.archer.maxHp, 6);
  assert.equal(CLASS_DEFS.archer.maxHpCap, 10);
  assert.equal(CLASS_DEFS.mage.maxHp, 4);
  assert.equal(CLASS_DEFS.mage.maxHpCap, 8);
  assert.ok(CLASS_DEFS.mage.maxHp < CLASS_DEFS.archer.maxHp);
  assert.ok(CLASS_DEFS.archer.maxHp < CLASS_DEFS.rogue.maxHp);
  assert.ok(CLASS_DEFS.rogue.maxHp < CLASS_DEFS.knight.maxHp);
  // Damage ordering: Mage (28) > Archer (18) > Rogue (15 per dagger) > Knight (14)
  assert.equal(mage.slashDamage, 28);
  assert.equal(archer.slashDamage, 18);
  assert.equal(rogue.slashDamage, 15);
  assert.equal(knight.slashDamage, 14);
  assert.ok(mage.slashDamage > archer.slashDamage);
  assert.ok(archer.slashDamage > rogue.slashDamage);
  assert.ok(rogue.slashDamage > knight.slashDamage);
  assert.equal(CLASS_DEFS.rogue.role, 'BURST');
  assert.equal(CLASS_DEFS.archer.role, 'SKIRMISHER');
  assert.equal(knight.attackStyle, 'melee');
  assert.equal(rogue.attackStyle, 'melee');
  assert.equal(mage.attackStyle, 'projectile');
  assert.equal(archer.attackStyle, 'projectile');
  assert.ok(rogue.moveSpeed > knight.moveSpeed);
  assert.ok(rogue.slashCooldown < knight.slashCooldown);
  assert.ok(rogue.dashCooldown < knight.dashCooldown);
  assert.equal(rogue.dualArc, true);
  assert.equal(knight.dualArc, false);
  assert.equal(mage.projectilePierce, 1);
  assert.ok(archer.projectileSpeed > mage.projectileSpeed);
  assert.equal(ARROW_DROP_START_DIST, 64);
  assert.equal(ARROW_MAX_DIST, 108);
  assert.equal(archer.projectileMaxDist, ARROW_MAX_DIST);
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

test('max_heart enforces per-class heart caps and leaves upgrade pool once capped', () => {
  for (const id of CLASS_ORDER) {
    const def = CLASS_DEFS[id];
    let stats = createInitialStats(id);
    for (let i = 0; i < 8; i++) {
      stats = applyUpgrade(stats, 'max_heart', id);
      assert.ok(stats.maxHp <= def.maxHpCap);
      assert.ok(stats.hp <= def.maxHpCap);
    }
    assert.equal(stats.maxHp, def.maxHpCap);

    // Once capped, rollUpgradeChoices must never offer max_heart
    for (let r = 0; r < 10; r++) {
      const picks = rollUpgradeChoices(stats.upgrades, makeSeededRng(r + 1), 3, id, stats.maxHp);
      assert.equal(picks.some((p) => p.id === 'max_heart'), false);
    }
  }
});

test('resolveProjectileAngles strictly caps player projectiles at 3', () => {
  assert.equal(MAX_PLAYER_PROJECTILES, 3);
  assert.equal(resolveProjectileAngles(0, 0).length, 1);
  assert.equal(resolveProjectileAngles(0, 1).length, 2);
  assert.equal(resolveProjectileAngles(0, 2).length, 3);
  assert.equal(resolveProjectileAngles(0, 5).length, 3);
});

test('computeEnemyHpScale scales with both wave and player level with extra boss scaling', () => {
  const base = computeEnemyHpScale(1, 1, false);
  const higherWave = computeEnemyHpScale(4, 1, false);
  const higherLvl = computeEnemyHpScale(1, 4, false);
  const both = computeEnemyHpScale(4, 4, false);
  const bossLvl = computeEnemyHpScale(10, 4, true);
  const regularSame = computeEnemyHpScale(10, 4, false);

  assert.equal(base, 1);
  assert.ok(higherWave > base);
  assert.ok(higherLvl > base);
  assert.ok(both > higherWave && both > higherLvl);
  assert.ok(bossLvl > regularSame);
  assert.ok(computeEnemyHpScale(5, 4, true) < computeEnemyHpScale(5, 4, false), 'the first boss is softer');
});

test('the first waves ease a newcomer in and the pressure keeps rising', () => {
  for (let w = 2; w <= 14; w++) {
    if (w % 5 === 0 || (w - 1) % 5 === 0) continue;
    assert.ok(buildWavePlan(w).spawns.length >= buildWavePlan(w - 1).spawns.length, `wave ${w} size`);
    assert.ok(buildWavePlan(w).speedScale > buildWavePlan(w - 1).speedScale, `wave ${w} speed`);
  }
  assert.ok(![1, 2].some((w) => buildWavePlan(w).spawns.includes('volatile')));
  assert.ok(getMaxFoesAlive(1, 10) <= 3);
  assert.equal(getMaxFoesAlive(20, 10), 10);
  assert.ok(getSpawnInterval(1, 0.9) > getSpawnInterval(6, 0.9));
  assert.equal(getHitDamage(3, 'standard', 1), 1);
  assert.equal(getHitDamage(3, 'standard', 12), 3);
  assert.equal(getWaveClearHeal(1, 0), 1);
  assert.equal(getWaveClearHeal(12, 2), 2);
});

test('buildWavePlan spawns elites on wave 3+, champions on milestone waves, and applyEliteModifiers boosts stats', () => {
  const w1 = buildWavePlan(1, 1);
  assert.equal(w1.spawnModifiers.some((m) => m.isElite || m.isChampion), false);

  const w2 = buildWavePlan(2, 2);
  assert.equal(w2.spawnModifiers.some((m) => m.isElite || m.isChampion), false);

  const w3 = buildWavePlan(3, 3);
  assert.ok(w3.spawnModifiers.some((m) => m.isElite));
  assert.equal(w3.spawnModifiers.some((m) => m.isChampion), false);
  assert.ok(buildWavePlan(9, 3).spawnModifiers.some((m) => m.isChampion));
  assert.ok(w3.hpScale > buildWavePlan(3, 1).hpScale);

  const base = getEnemyBaseStats('skeleton', 1, 1);
  const elite = applyEliteModifiers(base, true, false);
  const champ = applyEliteModifiers(base, true, true);
  assert.ok(elite.hp > base.hp && champ.hp > elite.hp);
  assert.ok(elite.speed > base.speed && champ.speed > elite.speed);
  assert.ok(elite.xp > base.xp && champ.xp > elite.xp);
  assert.ok(elite.coins > base.coins && champ.coins > elite.coins);
  assert.ok(elite.damage > base.damage && champ.damage > base.damage);
});

test('all 4 biomes and 8 non-rectangular room shapes are fully connected with valid rock/chasm masks and safe doors', () => {
  assert.deepEqual([...BIOME_ORDER], ['crypt', 'magma', 'moss', 'frost']);
  for (const id of BIOME_ORDER) {
    assert.ok(BIOME_DEFS[id].name.length > 0);
    assert.equal(BIOME_DEFS[id].floorColors.length, 4);
  }
  assert.equal(ROOM_SHAPE_ORDER.length, 8);
  assert.deepEqual([...BOSS_ROOM_SHAPES], ['octagon', 'diamond', 'cross']);

  const aprons = getDoorwayAprons();
  const sideToApron = {
    north: aprons[0],
    south: aprons[1],
    west: aprons[2],
    east: aprons[3],
  };

  for (const shapeId of ROOM_SHAPE_ORDER) {
    const def = ROOM_SHAPE_DEFS[shapeId];
    assert.equal(def.grid.length, ROOM_GRID_ROWS, `${shapeId} row count`);
    for (const line of def.grid) {
      assert.equal(line.length, ROOM_GRID_COLS, `${shapeId} col count`);
    }

    if (shapeId !== 'hall') {
      assert.ok(getShapeRockRects(shapeId).length > 0, `${shapeId} should include solid cavern rock`);
      assert.ok(getShapeChasmRects(shapeId).length > 0, `${shapeId} should include open biome chasm`);
      assert.ok(
        getShapeBlockedRects(shapeId, 'ground').length > getShapeBlockedRects(shapeId, 'flying').length,
        `${shapeId}: bats fly over chasm while ground foes stay blocked`
      );
      assert.equal(
        getShapeBlockedRects(shapeId, 'projectile').length,
        getShapeBlockedRects(shapeId, 'flying').length,
        `${shapeId}: projectiles fly over open chasm and hit solid rock`
      );
    }

    // Valid doorway spawn points and aprons must sit on walkable floor
    for (const side of def.validDoorSides) {
      const sp = getDoorSpawnPoint(side);
      assert.equal(isPointOnFloor(shapeId, sp.x, sp.y), true, `${shapeId} door ${side} spawn not on floor`);
      const apron = sideToApron[side];
      assert.equal(
        isPointOnFloor(shapeId, apron.x + apron.w / 2, apron.y + apron.h / 2),
        true,
        `${shapeId} door ${side} apron center not on floor`
      );
    }

    // Every shifting block slot must sit strictly on walkable floor
    assert.ok(def.shiftSlots.length >= 2);
    for (const slot of def.shiftSlots) {
      assert.equal(
        isRectOnWalkableFloor(shapeId, slot),
        true,
        `${shapeId} shift slot (${slot.x},${slot.y}) is not on walkable floor`
      );
    }

    // Every walkable floor tile must be connected to centerAnchor via BFS
    const totalFloor: string[] = [];
    for (let r = 0; r < ROOM_GRID_ROWS; r++) {
      for (let c = 0; c < ROOM_GRID_COLS; c++) {
        if (getShapeTile(shapeId, c, r) === 'floor') {
          totalFloor.push(`${c},${r}`);
        }
      }
    }
    const startC = Math.floor((def.centerAnchor.x - ROOM_LEFT) / 16);
    const startR = Math.floor((def.centerAnchor.y - ROOM_TOP) / 16);
    assert.equal(getShapeTile(shapeId, startC, startR), 'floor', `${shapeId} centerAnchor not on floor`);
    const visited = new Set<string>([`${startC},${startR}`]);
    const queue: [number, number][] = [[startC, startR]];
    while (queue.length > 0) {
      const [c, r] = queue.shift()!;
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nc = c + dc;
        const nr = r + dr;
        const key = `${nc},${nr}`;
        if (!visited.has(key) && getShapeTile(shapeId, nc, nr) === 'floor') {
          visited.add(key);
          queue.push([nc, nr]);
        }
      }
    }
    assert.equal(visited.size, totalFloor.length, `${shapeId} has unreachable floor tiles`);

    // Ground enemies spawn strictly on floor; dynamic layout objects stay on floor
    const groundPt = pickShapeEnemySpawnPoint(shapeId, 'slime', [def.centerAnchor], makeSeededRng(7));
    assert.equal(isPointOnFloor(shapeId, groundPt.x, groundPt.y), true, `${shapeId} slime spawn not on floor`);
    const layout = generateWaveLayout(3, [def.centerAnchor], makeSeededRng(17), [...def.shiftSlots, ...aprons], shapeId);
    for (const pl of layout.pillars) {
      assert.equal(isRectOnWalkableFloor(shapeId, pl), true, `${shapeId} pillar outside floor`);
    }
    for (const lv of layout.lava) {
      assert.equal(isRectOnWalkableFloor(shapeId, { x: lv.x, y: lv.y, w: 16, h: 16 }), true, `${shapeId} lava outside floor`);
    }
  }
});

test('chamber cadence opens 2 biome doors on regular clears and 1 matching boss door before boss waves', () => {
  assert.equal(isChamberClearWave(1), false);
  assert.equal(isChamberClearWave(2), true);
  assert.equal(isChamberClearWave(3), false);
  assert.equal(isChamberClearWave(4), true);
  assert.equal(isChamberClearWave(5), true);
  assert.equal(isNextWaveBoss(4), true);
  assert.equal(isNextWaveBoss(2), false);

  const regularDoors = rollChamberDoors(2, 'crypt', 'hall', 'south', makeSeededRng(7));
  assert.equal(regularDoors.length, 2);
  assert.notEqual(regularDoors[0].side, regularDoors[1].side);
  assert.notEqual(regularDoors[0].targetBiome, regularDoors[1].targetBiome);
  assert.ok(regularDoors.every((d) => !d.isBossDoor && d.side !== 'south'));
  for (const door of regularDoors) {
    assert.ok(
      ROOM_SHAPE_DEFS[door.targetShape].validDoorSides.includes(oppositeDoorSide(door.side)),
      `Target shape ${door.targetShape} must accept entry from ${oppositeDoorSide(door.side)}`
    );
  }

  const bossDoors = rollChamberDoors(4, 'moss', 'cross', 'south', makeSeededRng(9), 'bone_lich');
  assert.equal(bossDoors.length, 1);
  assert.equal(bossDoors[0].isBossDoor, true);
  assert.equal(bossDoors[0].targetBiome, biomeForBoss('bone_lich'));
  assert.ok(BOSS_ROOM_SHAPES.includes(bossDoors[0].targetShape));

  const nextShape = pickNextRoomShape('hourglass', false, makeSeededRng(3), 'west');
  assert.notEqual(nextShape, 'hourglass');
  assert.notEqual(nextShape, 'hall');
  assert.ok(ROOM_SHAPE_DEFS[nextShape].validDoorSides.includes('west'));
});

test('shifting blocks cycle retracted -> telegraph_rise -> solid -> telegraph_drop -> retracted safely', () => {
  const initial = createInitialShiftBlocks('hall');
  assert.ok(initial.every((b) => b.phase === 'retracted'));

  const started = triggerRandomShift(initial, makeSeededRng(11), 2);
  assert.equal(started.started.length, 2);
  assert.ok(started.started.every((b) => b.phase === 'telegraph_rise'));

  const mid = stepShiftBlocks(started.next, SHIFT_TELEGRAPH_SECONDS * 0.5);
  assert.equal(mid.lockedSolid.length, 0);

  const locked = stepShiftBlocks(mid.next, SHIFT_TELEGRAPH_SECONDS * 0.6);
  assert.equal(locked.lockedSolid.length, 2);
  assert.ok(locked.lockedSolid.every((b) => b.phase === 'solid'));

  const dropping = triggerRandomShift(locked.next, makeSeededRng(15), 4);
  assert.ok(dropping.started.some((b) => b.phase === 'telegraph_drop'));

  const finished = stepShiftBlocks(dropping.next, SHIFT_TELEGRAPH_SECONDS + 0.1);
  assert.ok(finished.finishedDrop.length >= 1);
});

test('high score helpers sanitize initials, sort by score/wave/kills/date, and cap at Top 10', () => {
  assert.equal(sanitizeInitials('ab-12! cd'), 'AB12CD');
  assert.equal(sanitizeInitials('toolongname99'), 'TOOLON');
  assert.equal(sanitizeInitials(null), '');

  let board = insertHighScore([], {
    id: 'r1',
    initials: 'aaa',
    score: 500,
    wave: 3,
    kills: 15,
    gold: 20,
    classId: 'knight',
    mode: 'solo',
    createdAt: 100,
  });
  board = insertHighScore(board, {
    id: 'r2',
    initials: 'bbb!',
    score: 500,
    wave: 4,
    kills: 10,
    gold: 18,
    classId: 'mage',
    mode: 'coop',
    createdAt: 200,
  });
  // Higher wave breaks score tie
  assert.equal(board[0].id, 'r2');
  assert.equal(board[0].initials, 'BBB');
  assert.equal(board[1].initials, 'AAA');

  // Fill past MAX_HIGH_SCORES and verify cap + qualification check
  for (let i = 0; i < MAX_HIGH_SCORES + 3; i++) {
    board = insertHighScore(board, {
      id: `fill_${i}`,
      initials: `P${i}`,
      score: 100 + i * 50,
      wave: 2,
      kills: 5,
      gold: 5,
      classId: 'rogue',
      mode: 'solo',
      createdAt: 300 + i,
    });
  }
  assert.equal(board.length, MAX_HIGH_SCORES);
  assert.equal(qualifiesForHighScores(0, board), false);
  assert.equal(qualifiesForHighScores(board[MAX_HIGH_SCORES - 1].score, board), false);
  assert.equal(qualifiesForHighScores(board[MAX_HIGH_SCORES - 1].score + 1, board), true);

  // Duplicate ID should not insert twice
  const deduped = insertHighScore(board, board[0]);
  assert.equal(deduped.length, MAX_HIGH_SCORES);

  // Missing localStorage falls back safely with empty highScores & lastInitials
  const loaded = loadRecords();
  assert.deepEqual(loaded.highScores, []);
  assert.equal(loaded.lastInitials, '');
});

test('power-up modifiers apply distinct combat bonuses and Overcharge allows 4 shots', () => {
  assert.deepEqual([...POWERUP_ORDER], ['fury', 'haste', 'overcharge', 'frost', 'wrath']);
  assert.equal(sanitizePowerUpId('frost'), 'frost');
  assert.equal(sanitizePowerUpId('bogus'), null);

  const baseKnight = computeDerivedCombat({}, 'knight', null);
  const furyKnight = computeDerivedCombat({}, 'knight', 'fury');
  assert.ok(furyKnight.slashDamage > baseKnight.slashDamage);
  assert.ok(furyKnight.knockback > baseKnight.knockback);
  assert.ok(furyKnight.burnLevel > 0);

  const hasteRogue = computeDerivedCombat({ swift_boots: 3 }, 'rogue', 'haste');
  const baseRogue = computeDerivedCombat({ swift_boots: 3 }, 'rogue', null);
  assert.ok(hasteRogue.moveSpeed > baseRogue.moveSpeed);
  assert.ok(hasteRogue.slashCooldown < baseRogue.slashCooldown);
  assert.ok(hasteRogue.slashCooldown >= 0.09);

  const hasteArcher = computeDerivedCombat({}, 'archer', 'haste');
  const baseArcher = computeDerivedCombat({}, 'archer', null);
  assert.ok(hasteArcher.projectileSpeed > baseArcher.projectileSpeed);

  const overchargeMage = computeDerivedCombat({}, 'mage', 'overcharge');
  const baseMage = computeDerivedCombat({}, 'mage', null);
  assert.equal(overchargeMage.slashRadius, baseMage.slashRadius + 8);
  assert.ok(overchargeMage.slashHalfArc > baseMage.slashHalfArc);
  assert.equal(overchargeMage.bonusProjectiles, 1);
  assert.equal(overchargeMage.maxProjectiles, OVERCHARGE_MAX_PROJECTILES);
  assert.equal(overchargeMage.projectilePierce, baseMage.projectilePierce + 1);
  assert.equal(resolveProjectileAngles(0, 2, 0, MAX_PLAYER_PROJECTILES).length, 3);
  assert.equal(resolveProjectileAngles(0, 2, 1, OVERCHARGE_MAX_PROJECTILES).length, 4);

  const frostKnight = computeDerivedCombat({}, 'knight', 'frost');
  assert.ok(frostKnight.frostLevel > 0);
  assert.ok(frostKnight.frostDuration > 0);
  assert.ok(frostKnight.frostSlowFactor < 1);

  const wrathKnight = computeDerivedCombat({}, 'knight', 'wrath');
  assert.equal(wrathKnight.critChance, 0.45);
  assert.equal(wrathKnight.critMultiplier, 2.0);
});

test('resolveAttackHit handles crits, burn ticks, and boss-attenuated frost', () => {
  const wrath = computeDerivedCombat({}, 'knight', 'wrath');
  const critHit = resolveAttackHit(wrath, 1, false, () => 0.1);
  const normalHit = resolveAttackHit(wrath, 1, false, () => 0.9);
  assert.equal(critHit.isCrit, true);
  assert.equal(critHit.damage, wrath.slashDamage * 2);
  assert.equal(normalHit.isCrit, false);
  assert.equal(normalHit.damage, wrath.slashDamage);

  const fury = computeDerivedCombat({}, 'knight', 'fury');
  const burnW1 = resolveAttackHit(fury, 1, false, () => 0.9);
  const burnW6 = resolveAttackHit(fury, 6, false, () => 0.9);
  assert.equal(burnW1.applyBurn, true);
  assert.ok(burnW1.burnTickDamage >= 2);
  assert.ok(burnW6.burnTickDamage > burnW1.burnTickDamage);

  const frost = computeDerivedCombat({}, 'knight', 'frost');
  const regularFrost = resolveAttackHit(frost, 1, false, () => 0.9);
  const bossFrost = resolveAttackHit(frost, 1, true, () => 0.9);
  assert.equal(regularFrost.applyFrost, true);
  assert.equal(bossFrost.applyFrost, true);
  assert.ok(bossFrost.frostDuration <= BOSS_FROST_DURATION);
  assert.ok(bossFrost.frostDuration < regularFrost.frostDuration);
  assert.ok(bossFrost.frostSlowFactor >= BOSS_FROST_SLOW_FACTOR);
  assert.ok(bossFrost.frostSlowFactor > regularFrost.frostSlowFactor);
});

test('rollPowerUpDrop enforces floor cap and drop chances per source', () => {
  assert.equal(rollPowerUpDrop('boss', POWERUP_FLOOR_CAP, () => 0.0), null);
  assert.equal(rollPowerUpDrop('champion', POWERUP_FLOOR_CAP, () => 0.0), null);
  assert.ok(rollPowerUpDrop('boss', 0, () => 0.5) !== null);
  assert.ok(rollPowerUpDrop('champion', 1, () => 0.5) !== null);
  assert.ok(rollPowerUpDrop('crate', 0, () => 0.01) !== null);
  assert.equal(rollPowerUpDrop('crate', 0, () => 0.5), null);
  assert.ok(rollPowerUpDrop('elite', 0, () => 0.2) !== null);
  assert.equal(rollPowerUpDrop('elite', 0, () => 0.8), null);
});

test('UPGRADE_POOL includes searing_brand, frostbite, and wrath cards', () => {
  const ids = new Set(UPGRADE_POOL.map((u) => u.id));
  assert.ok(ids.has('searing_brand'));
  assert.ok(ids.has('frostbite'));
  assert.ok(ids.has('wrath'));

  const derivedCards = computeDerivedCombat(
    { searing_brand: 2, frostbite: 2, wrath: 3 },
    'knight',
    null
  );
  assert.equal(derivedCards.burnLevel, 2);
  assert.equal(derivedCards.frostLevel, 2);
  assert.ok(derivedCards.frostSlowFactor < 0.7);
  assert.ok(derivedCards.critChance > 0.4);
  assert.ok(derivedCards.critMultiplier > 2.0);
});

test('combo tiers and multipliers scale score, XP, and damage across all 5 tiers', () => {
  assert.equal(COMBO_TIERS.length, 5);
  assert.equal(getComboTierIndex(-4), 0);
  assert.equal(getComboTierIndex(0), 0);
  assert.equal(getComboTierIndex(4), 0);
  assert.equal(getComboTierIndex(5), 1);
  assert.equal(getComboTierIndex(15), 2);
  assert.equal(getComboTierIndex(30), 3);
  assert.equal(getComboTierIndex(50), 4);
  assert.equal(getComboTierIndex(120), 4);

  assert.equal(getComboTier(0).id, 'none');
  assert.equal(getComboTier(10).label, 'WARM');
  assert.equal(getComboTier(20).label, 'BLAZING');
  assert.equal(getComboTier(35).label, 'INFERNO');
  assert.equal(getComboTier(75).label, 'LEGEND');

  assert.equal(applyComboScoreBonus(100, 0), 100);
  assert.equal(applyComboScoreBonus(100, 5), 120);
  assert.equal(applyComboScoreBonus(100, 15), 150);
  assert.equal(applyComboScoreBonus(100, 30), 200);
  assert.equal(applyComboScoreBonus(100, 50), 250);

  assert.equal(applyComboXpBonus(100, 0), 100);
  assert.equal(applyComboXpBonus(100, 5), 110);
  assert.equal(applyComboXpBonus(100, 15), 125);
  assert.equal(applyComboXpBonus(100, 30), 140);
  assert.equal(applyComboXpBonus(100, 50), 160);

  assert.equal(applyComboDamageBonus(20, 0), 20);
  assert.equal(applyComboDamageBonus(20, 5), 21);
  assert.equal(applyComboDamageBonus(20, 15), 22);
  assert.equal(applyComboDamageBonus(20, 30), 23);
  assert.equal(applyComboDamageBonus(20, 50), 24);
});

test('stepAttackCombo cycles 0 -> 1 -> 2 (finisher) -> 0 and resets after window expiry', () => {
  const s1 = stepAttackCombo(0, 0);
  assert.deepEqual(s1, {
    isFinisher: false,
    executedStep: 0,
    nextStep: 1,
    nextTimer: ATTACK_COMBO_WINDOW,
  });

  const s2 = stepAttackCombo(s1.nextStep, s1.nextTimer);
  assert.deepEqual(s2, {
    isFinisher: false,
    executedStep: 1,
    nextStep: 2,
    nextTimer: ATTACK_COMBO_WINDOW,
  });

  const s3 = stepAttackCombo(s2.nextStep, s2.nextTimer);
  assert.deepEqual(s3, {
    isFinisher: true,
    executedStep: 2,
    nextStep: 0,
    nextTimer: 0,
  });

  // Expired window resets back to step 0
  const expired = stepAttackCombo(2, 0);
  assert.deepEqual(expired, {
    isFinisher: false,
    executedStep: 0,
    nextStep: 1,
    nextTimer: ATTACK_COMBO_WINDOW,
  });

  for (const cls of CLASS_ORDER) {
    assert.ok(FINISHER_SPECS[cls].damageMult > 1.2);
  }
  assert.ok(FINISHER_SPECS.archer.bonusPierce >= 1);
  assert.ok(FINISHER_SPECS.mage.splashRadius > 0);
});

test('rollUpgradeChoices uses all remaining unclaimed eligible cards before overlapping', () => {
  const unclaimed = new Set(UPGRADE_POOL.slice(-2).map((u) => u.id));
  const excludeIds = new Set(UPGRADE_POOL.slice(0, -2).map((u) => u.id));
  const picks = rollUpgradeChoices({}, () => 0, 3, 'knight', CLASS_DEFS.knight.maxHp, excludeIds);

  assert.equal(picks.length, 3);
  assert.equal(new Set(picks.map((p) => p.id)).size, 3);
  for (const id of unclaimed) {
    assert.ok(picks.some((p) => p.id === id), `Expected unclaimed upgrade ${id} to be included`);
  }
});

test('new upgrade cards and curse modifiers extend UPGRADE_POOL and computeDerivedCombat', () => {
  const newIds = ['ricochet', 'frost_nova', 'combo_guard', 'echo_dash', 'gilded_greed'] as const;
  for (const id of newIds) {
    assert.ok(UPGRADE_POOL.some((u) => u.id === id), `Missing upgrade ${id}`);
  }
  assert.equal(UPGRADE_POOL.length, 24);

  const base = computeDerivedCombat({}, 'knight', null, []);
  const upgraded = computeDerivedCombat(
    { ricochet: 2, frost_nova: 2, combo_guard: 2, echo_dash: 2, gilded_greed: 2 },
    'archer',
    null,
    ['blood_pact', 'ember_tithe', 'gilded_gamble']
  );

  assert.equal(upgraded.ricochetBounces, 2);
  assert.ok(upgraded.frostNovaRadius > 30);
  assert.ok(upgraded.frostNovaDamage > 0);
  assert.equal(upgraded.comboGuardMax, 2);
  assert.ok(upgraded.echoDashDamage > 0);
  assert.ok(upgraded.coinValueMult > base.coinValueMult * 2);
  assert.ok(upgraded.magnetBonus > 0);
  assert.ok(upgraded.burnLevel >= 1);

  assert.ok(computeShatterDamage(12, 3) >= 10);
  assert.ok(computeThermalShockDamage(3) >= 8);
  assert.ok(computeWildfireDamage(10, 3) >= 16);
  assert.equal(scaleCoinValue(3, 2), 6);

  for (const c of CURSE_ORDER) {
    assert.ok(CURSE_DEFS[c].gift.length > 0 && CURSE_DEFS[c].curse.length > 0);
  }
});

test('rollChamberDoors spawns a merchant door when allowed and pedestal generators return valid offers', () => {
  // rng returning 0 triggers merchant door (< 0.3) on wave >= 2 non-boss clears
  const doorsWithShop = rollChamberDoors(2, 'crypt', 'hall', 'south', () => 0, undefined, true);
  assert.equal(doorsWithShop.length, 2);
  assert.equal(doorsWithShop.some((d) => d.isMerchantDoor), true);

  // Non-boss clear with rng = 0.5 should not spawn a merchant door (30% chance)
  const doorsMidRng = rollChamberDoors(2, 'crypt', 'hall', 'south', () => 0.5, undefined, true);
  assert.equal(doorsMidRng.some((d) => d.isMerchantDoor), false);

  // Boss clear (wave 5) guarantees a merchant door even at high rng
  const doorsAfterBoss = rollChamberDoors(5, 'crypt', 'hall', 'south', () => 0.99, undefined, true);
  assert.equal(doorsAfterBoss.some((d) => d.isMerchantDoor), true);

  const doorsNoShop = rollChamberDoors(2, 'crypt', 'hall', 'south', () => 0, undefined, false);
  assert.equal(doorsNoShop.some((d) => d.isMerchantDoor), false);

  let id = 1;
  const postBoss = rollPostBossPedestals(5, [], () => 0.1, () => id++);
  assert.equal(postBoss.length, 3);
  assert.equal(postBoss[0].kind, 'supply_heart');
  assert.equal(postBoss[1].kind, 'supply_powerup');
  assert.equal(postBoss[2].kind, 'shrine');

  const shop = rollMerchantRoomPedestals(3, 0, {}, [], () => 0.1, () => id++);
  assert.equal(shop.length, 4);
  assert.equal(shop[0].kind, 'upgrade');
  assert.equal(shop[1].kind, 'upgrade');
  assert.equal(shop[2].kind, 'reroll');
  assert.equal(shop[3].kind, 'shrine');

  // Individual-mode merchant offers carry discounted cost and 1 HERO sublabel
  const indivShop = rollMerchantRoomPedestals(3, 0, {}, [], () => 0.1, () => id++, 0, true);
  assert.equal(indivShop[0].subLabel, '1 HERO');
  assert.ok(indivShop[0].cost < shop[0].cost);
});

test('economy rebalance reduces coin drops and escalates merchant upgrade prices per buy', () => {
  assert.equal(getEnemyBaseStats('slime', 1, 1).coins, 1);
  assert.equal(getEnemyBaseStats('skeleton', 1, 1).coins, 2);
  assert.equal(getEnemyBaseStats('bat', 1, 1).coins, 1);
  assert.equal(getEnemyBaseStats('boss', 1, 5).coins, 12);

  const baseSkel = getEnemyBaseStats('skeleton', 1, 1);
  assert.equal(applyEliteModifiers(baseSkel, true, false).coins, 4);
  assert.equal(applyEliteModifiers(baseSkel, true, true).coins, 6);

  const teamFirst = getMerchantUpgradeCost(3, 0, false);
  const teamSecond = getMerchantUpgradeCost(3, 1, false);
  const teamThird = getMerchantUpgradeCost(3, 2, false);
  assert.ok(teamSecond > teamFirst);
  assert.ok(teamThird > teamSecond);
  assert.equal(teamSecond, Math.round(teamFirst * 1.5));

  const indivFirst = getMerchantUpgradeCost(3, 0, true);
  const indivSecond = getMerchantUpgradeCost(3, 1, true);
  assert.ok(indivFirst < teamFirst);
  assert.equal(indivSecond, Math.round(indivFirst * 1.5));

  assert.equal(getMerchantRerollCost(1, 0), 10);
});

test('Frost Warden and Briar Sovereign expand boss roster and biome mapping', () => {
  assert.equal(BOSS_KINDS.length, 5);
  assert.equal(biomeForBoss('frost_warden'), 'frost');
  assert.equal(biomeForBoss('briar_sovereign'), 'moss');
  assert.equal(biomeForBoss('magma_golem'), 'magma');
  assert.equal(biomeForBoss('crypt_knight'), 'crypt');
  assert.equal(biomeForBoss('bone_lich'), 'crypt');
  assert.equal(getBossDef('frost_warden').name, 'FROST WARDEN');
  assert.equal(getBossDef('briar_sovereign').name, 'BRIAR SOVEREIGN');
});

test('Shieldbearer blocks frontal hits while flanking passes through, and Volatile blast scales', () => {
  assert.equal(isShieldBlockingHit(0, 100, 100, 120, 100), true);
  assert.equal(isShieldBlockingHit(0, 100, 100, 80, 100), false);
  assert.equal(isShieldBlockingHit(0, 100, 100, 100, 80), false);
  assert.ok(SHIELDBEARER_BLOCK_MULT < 0.5);
  assert.ok(VOLATILE_FUSE_SECONDS >= 0.8);
  assert.ok(VOLATILE_BLAST_RADIUS >= 24);
  assert.ok(getVolatileBlastEnemyDamage(5) > getVolatileBlastEnemyDamage(1));
});

test('Run modifiers adjust wave plans, combat math, doors, and separate high-score tabs', () => {
  assert.equal(RUN_MODIFIER_ORDER.length, 7);
  assert.equal(sanitizeRunModifier('boss_rush'), 'boss_rush');
  assert.equal(sanitizeRunModifier('invalid_mod'), 'standard');

  const brPlan = buildWavePlan(1, 1, 'boss_rush');
  assert.equal(brPlan.isBossWave, true);
  assert.equal(isChamberClearWave(1, 'boss_rush'), true);
  assert.equal(isNextWaveBoss(1, 'boss_rush'), true);
  const brDoors = rollChamberDoors(1, 'crypt', 'hall', 'south', () => 0.99, 'frost_warden', true, 'boss_rush');
  assert.equal(brDoors.some((d) => d.isBossDoor), true);
  assert.equal(brDoors.some((d) => d.isMerchantDoor), true);

  const stdPlan = buildWavePlan(3, 1, 'standard');
  const fastPlan = buildWavePlan(3, 1, 'fast_waves');
  assert.ok(fastPlan.speedScale > stdPlan.speedScale);

  const goldPlan = buildWavePlan(2, 1, 'hyper_gold');
  const goldElites = goldPlan.spawnModifiers.filter((m) => m.isElite).length;
  const stdElites = buildWavePlan(2, 1, 'standard').spawnModifiers.filter((m) => m.isElite).length;
  assert.ok(goldElites >= stdElites + 2);

  const stdCombat = computeDerivedCombat({ vampiric_blade: 1 }, 'knight', null, [], 'standard');
  const glassCombat = computeDerivedCombat({ vampiric_blade: 1 }, 'knight', null, [], 'glass_cannon');
  const noHpCombat = computeDerivedCombat({ vampiric_blade: 1 }, 'knight', null, [], 'no_hearts');
  assert.equal(glassCombat.slashDamage, stdCombat.slashDamage * 2);
  assert.equal(computeGlassCannonMaxHp(8), 4);
  assert.equal(noHpCombat.vampEveryKills, 0);
  assert.ok(RUN_MODIFIER_DEFS.glass_cannon.scoreMult > 1);

  let recs = loadRecords();
  recs = insertModifierHighScore(recs, 'standard', {
    id: 's1',
    initials: 'AAA',
    score: 500,
    wave: 4,
    gold: 25,
    kills: 20,
    classId: 'knight',
    mode: 'solo',
    createdAt: 1,
  });
  recs = insertModifierHighScore(recs, 'boss_rush', {
    id: 'b1',
    initials: 'BBB',
    score: 1200,
    wave: 6,
    gold: 40,
    kills: 15,
    classId: 'archer',
    mode: 'solo',
    createdAt: 2,
  });
  assert.equal(getScoresForModifier(recs, 'standard')[0].initials, 'AAA');
  assert.equal(getScoresForModifier(recs, 'boss_rush')[0].initials, 'BBB');
  assert.equal(getScoresForModifier(recs, 'no_hearts').length, 0);
});

test('User settings defaults, sanitizers, and screen shake scale validate bounds safely', () => {
  assert.equal(DEFAULT_USER_SETTINGS.sfxVolume, 1);
  assert.equal(DEFAULT_USER_SETTINGS.musicVolume, 1);
  assert.equal(DEFAULT_USER_SETTINGS.screenShake, 'full');
  assert.equal(DEFAULT_USER_SETTINGS.hitFlashes, true);
  assert.equal(DEFAULT_USER_SETTINGS.damageNumbers, true);
  assert.equal(DEFAULT_USER_SETTINGS.directionalPointers, true);
  assert.equal(DEFAULT_USER_SETTINGS.touchControlsMode, 'auto');

  assert.equal(sanitizeVolume(1.5), 1);
  assert.equal(sanitizeVolume(-0.2), 0);
  assert.equal(sanitizeVolume(0.354), 0.35);
  assert.equal(sanitizeVolume('bad', 0.6), 0.6);

  assert.equal(sanitizeScreenShakeMode('low'), 'low');
  assert.equal(sanitizeScreenShakeMode('extreme'), 'full');
  assert.equal(getScreenShakeScale('off'), 0);
  assert.equal(getScreenShakeScale('low'), 0.45);
  assert.equal(getScreenShakeScale('full'), 1);

  assert.equal(sanitizeTouchControlsMode('on'), 'on');
  assert.equal(sanitizeTouchControlsMode('off'), 'off');
  assert.equal(sanitizeTouchControlsMode('tablet'), 'auto');
});

test('loadLocalRoster strips disallowed characters and falls back to default names', () => {
  const originalWindow = (globalThis as { window?: unknown }).window;
  const mockStorage = new Map<string, string>([
    [
      'ember_crypt_local_roster_v1',
      JSON.stringify([
        { name: '<b>he_ro!</b>', classId: 'knight', deviceId: 'kb1', enabled: true },
        { name: '!!!@@@', classId: 'rogue', deviceId: 'kb2', enabled: true },
      ]),
    ],
  ]);
  (globalThis as { window?: unknown }).window = {
    localStorage: {
      getItem: (k: string) => mockStorage.get(k) ?? null,
    },
  };
  try {
    const roster = loadLocalRoster();
    assert.equal(roster[0].name, 'BHE_ROB');
    assert.equal(roster[1].name, 'P2');
  } finally {
    if (originalWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      (globalThis as { window?: unknown }).window = originalWindow;
    }
  }
});

test('stepBoomerangBone decelerates outbound, reverses at apex, homes toward target, spins, and catches', () => {
  let state: {
    x: number;
    y: number;
    vx: number;
    vy: number;
    outboundDirX: number;
    outboundDirY: number;
    baseSpeed: number;
    dist: number;
    maxDist: number;
    phase: 'out' | 'return';
    spinAngle: number;
  } = {
    x: 100,
    y: 100,
    vx: BONE_BOOMERANG_SPEED,
    vy: 0,
    outboundDirX: 1,
    outboundDirY: 0,
    baseSpeed: BONE_BOOMERANG_SPEED,
    dist: 0,
    maxDist: BONE_BOOMERANG_MAX_DIST,
    phase: 'out',
    spinAngle: 0,
  };

  // Early outbound steps decelerate slightly while advancing spinAngle
  const step1 = stepBoomerangBone(state, 100, 100, 0.05);
  assert.equal(step1.phase, 'out');
  assert.equal(step1.turnedAround, false);
  assert.equal(step1.caught, false);
  assert.ok(step1.x > 100);
  assert.ok(Math.abs(step1.spinAngle - BONE_BOOMERANG_SPIN_RATE * 0.05) < 1e-6);

  const step2 = stepBoomerangBone(
    {
      ...state,
      x: step1.x,
      y: step1.y,
      vx: step1.vx,
      vy: step1.vy,
      dist: step1.dist,
      phase: step1.phase,
      spinAngle: step1.spinAngle,
    },
    100,
    100,
    0.05
  );
  assert.ok(step2.x - step1.x < step1.x - state.x, 'Outbound bone should decelerate as it nears apex');

  // Step until apex turnaround
  let turned = false;
  for (let i = 0; i < 80; i++) {
    const next = stepBoomerangBone(state, 100, 100, 0.025);
    state = {
      ...state,
      x: next.x,
      y: next.y,
      vx: next.vx,
      vy: next.vy,
      dist: next.dist,
      phase: next.phase,
      spinAngle: next.spinAngle,
    };
    if (next.turnedAround) {
      turned = true;
      assert.equal(next.phase, 'return');
      break;
    }
  }
  assert.equal(turned, true, 'Expected boomerang bone to reverse at apex');

  // Move target skeleton left/down and verify homing return + continuous spin + catch
  const targetX = 80;
  const targetY = 128;
  const prevSpin = state.spinAngle;
  const returnStep = stepBoomerangBone(state, targetX, targetY, 0.04);
  assert.equal(returnStep.phase, 'return');
  assert.ok(returnStep.x < state.x, 'Returning bone should home leftward toward moved target');
  assert.ok(returnStep.y > state.y, 'Returning bone should home downward toward moved target');
  assert.ok(returnStep.spinAngle > prevSpin, 'Spin angle should advance continuously on return');

  let caught = false;
  for (let i = 0; i < 120; i++) {
    const next = stepBoomerangBone(state, targetX, targetY, 0.025);
    state = {
      ...state,
      x: next.x,
      y: next.y,
      vx: next.vx,
      vy: next.vy,
      dist: next.dist,
      phase: next.phase,
      spinAngle: next.spinAngle,
    };
    if (next.caught) {
      caught = true;
      assert.ok(Math.hypot(next.x - targetX, next.y - targetY) <= BONE_BOOMERANG_CATCH_RADIUS + 0.01);
      break;
    }
  }
  assert.equal(caught, true, 'Expected returning boomerang bone to be caught within catch radius');

  // Fallback return to origin works identically when thrower is gone
  const fallback = stepBoomerangBone(
    {
      x: 112,
      y: 100,
      vx: -20,
      vy: 0,
      outboundDirX: 1,
      outboundDirY: 0,
      baseSpeed: BONE_BOOMERANG_SPEED,
      dist: BONE_BOOMERANG_MAX_DIST,
      maxDist: BONE_BOOMERANG_MAX_DIST,
      phase: 'return',
      spinAngle: 2,
    },
    105,
    100,
    0.05
  );
  assert.equal(fallback.caught, true);
});

test('a shop never has an exit behind the merchant, and always has a way out', () => {
  for (const entry of ['north', 'south', 'east', 'west'] as const) {
    for (const wave of [2, 4, 5, 9]) {
      for (let seed = 0; seed < 40; seed++) {
        const doors = rollChamberDoors(
          wave, 'crypt', 'octagon', entry, makeSeededRng(seed), undefined, false, 'standard', undefined, true
        );
        assert.ok(doors.length > 0);
        assert.ok(doors.every((d) => d.side !== 'north' && d.side !== entry));
      }
    }
  }
});
