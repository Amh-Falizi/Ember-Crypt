import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOSS_RUSH_VICTORY_WAVE,
  STANDARD_VICTORY_WAVE,
  createEmptyProgression,
  createSeededRng,
  FEAT_DEFS,
  getAdjacentUnlockedClass,
  getFeatRewardLabel,
  getDailyRunConfig,
  getDailyScoresForDate,
  getUpgradeSynergies,
  getUtcDateKey,
  getVictoryWaveForModifier,
  hashStringToSeed,
  insertDailyHighScore,
  isVictoryMilestoneWave,
  loadProgression,
  recordProgressionBossDefeated,
  recordProgressionEnemySeen,
  sanitizeSavedSoloRun,
  unlockFeat,
} from './progression';
import { BOSS_KINDS, CLASS_ORDER } from './rules';

test('seeded RNG is deterministic for the same seed and bounded to [0, 1)', () => {
  const s1 = hashStringToSeed('ember-crypt-daily:2026-12-22');
  const s2 = hashStringToSeed('ember-crypt-daily:2026-12-22');
  assert.equal(s1, s2);
  assert.notEqual(s1, hashStringToSeed('ember-crypt-daily:2026-12-23'));

  const rngA = createSeededRng(s1);
  const rngB = createSeededRng(s2);
  for (let i = 0; i < 20; i++) {
    const a = rngA();
    const b = rngB();
    assert.equal(a, b);
    assert.ok(a >= 0 && a < 1);
  }
});

test('getDailyRunConfig produces stable config per UTC date', () => {
  const d1 = new Date('2026-12-22T01:00:00Z');
  const d2 = new Date('2026-12-22T23:59:59Z');
  const d3 = new Date('2026-12-23T00:00:01Z');

  assert.equal(getUtcDateKey(d1), '2026-12-22');
  const cfg1 = getDailyRunConfig(d1);
  const cfg2 = getDailyRunConfig(d2);
  const cfg3 = getDailyRunConfig(d3);

  assert.deepEqual(cfg1, cfg2);
  assert.notEqual(cfg1.dateKey, cfg3.dateKey);
  assert.notEqual(cfg1.seed, cfg3.seed);
  assert.ok(cfg1.label.includes('2026-12-22'));
});

test('victory milestone wave respects standard vs boss_rush', () => {
  assert.equal(getVictoryWaveForModifier('standard'), STANDARD_VICTORY_WAVE);
  assert.equal(getVictoryWaveForModifier('boss_rush'), BOSS_RUSH_VICTORY_WAVE);

  assert.equal(isVictoryMilestoneWave(19, 'standard'), false);
  assert.equal(isVictoryMilestoneWave(20, 'standard'), true);
  assert.equal(isVictoryMilestoneWave(4, 'boss_rush'), false);
  assert.equal(isVictoryMilestoneWave(5, 'boss_rush'), true);
});

test('upgrade synergies activate from upgrade pairs and ember_tithe curse', () => {
  const empty = getUpgradeSynergies({});
  assert.equal(empty.some((s) => s.active), false);

  const shatter = getUpgradeSynergies({ frostbite: 1, chain_lightning: 1 });
  assert.equal(shatter.find((s) => s.id === 'shatter')?.active, true);
  assert.equal(shatter.find((s) => s.id === 'thermal_shock')?.active, false);

  const thermalViaCurse = getUpgradeSynergies({ frostbite: 1 }, ['ember_tithe']);
  assert.equal(thermalViaCurse.find((s) => s.id === 'thermal_shock')?.active, true);
});

test('progression discovery, boss feats, and daily high score insertion', () => {
  let prog = createEmptyProgression();

  assert.equal(recordProgressionEnemySeen(prog, 'slime'), true);
  assert.equal(recordProgressionEnemySeen(prog, 'slime'), false);
  assert.equal(recordProgressionEnemySeen(prog, 'boss', 'magma_golem'), true);
  assert.deepEqual(prog.discoveredBosses, ['magma_golem']);

  assert.equal(unlockFeat(prog, 'first_blood'), true);
  assert.equal(unlockFeat(prog, 'first_blood'), false);

  const firstBossFeats = recordProgressionBossDefeated(prog, BOSS_KINDS[0]);
  assert.ok(firstBossFeats.includes('boss_slayer'));
  assert.equal(firstBossFeats.includes('all_bosses'), false);

  let unlockedAll = false;
  for (const kind of BOSS_KINDS.slice(1)) {
    const unlocked = recordProgressionBossDefeated(prog, kind);
    if (unlocked.includes('all_bosses')) unlockedAll = true;
  }
  assert.equal(unlockedAll, true);
  assert.equal(prog.defeatedBosses.length, BOSS_KINDS.length);

  prog = insertDailyHighScore(
    prog,
    {
      id: 'd1',
      initials: 'AAA',
      score: 1200,
      wave: 8,
      kills: 40,
      gold: 100,
      classId: 'knight',
      mode: 'solo',
      modifier: 'standard',
      createdAt: 1000,
    },
    '2026-12-22'
  );
  prog = insertDailyHighScore(
    prog,
    {
      id: 'd2',
      initials: 'BBB',
      score: 2500,
      wave: 12,
      kills: 80,
      gold: 200,
      classId: 'mage',
      mode: 'solo',
      modifier: 'standard',
      createdAt: 2000,
    },
    '2026-12-22'
  );
  // Same score & wave: higher kills breaks tie before createdAt (matches compareHighScores)
  prog = insertDailyHighScore(
    prog,
    {
      id: 'd3',
      initials: 'CCC',
      score: 2500,
      wave: 12,
      kills: 95,
      gold: 210,
      classId: 'rogue',
      mode: 'solo',
      modifier: 'standard',
      createdAt: 3000,
    },
    '2026-12-22'
  );
  assert.equal(prog.dailyHighScores[0]?.id, 'd3');
  assert.equal(prog.dailyHighScores[1]?.id, 'd2');
  assert.equal(prog.dailyBestScore['2026-12-22'], 2500);

  const beforeZero = prog.dailyHighScores.length;
  prog = insertDailyHighScore(
    prog,
    {
      id: 'd0',
      initials: 'ZZZ',
      score: 0,
      wave: 1,
      kills: 0,
      gold: 0,
      classId: 'knight',
      mode: 'solo',
      modifier: 'standard',
      createdAt: 4000,
    },
    '2026-12-22'
  );
  assert.equal(prog.dailyHighScores.length, beforeZero);

  // Per-date isolation: a newer date has its own empty/independent board
  prog = insertDailyHighScore(
    prog,
    {
      id: 'd_next',
      initials: 'NEW',
      score: 400,
      wave: 3,
      kills: 15,
      gold: 20,
      classId: 'archer',
      mode: 'solo',
      modifier: 'fast_waves',
      createdAt: 5000,
    },
    '2026-12-23'
  );
  assert.equal(getDailyScoresForDate(prog, '2026-12-22').length, 3);
  assert.equal(getDailyScoresForDate(prog, '2026-12-23').length, 1);
  assert.equal(getDailyScoresForDate(prog, '2026-12-23')[0]?.id, 'd_next');
  assert.equal(getDailyScoresForDate(prog, '2026-12-24').length, 0);
});

test('loadProgression deduplicates daily scores by id and keeps highest-ranked entry', () => {
  const prevStorage = (globalThis as { localStorage?: Storage }).localStorage;
  const mockData: Record<string, string> = {
    ember_crypt_progression_v1: JSON.stringify({
      dailyHighScores: [
        { id: 'dup1', initials: 'LOW', score: 300, wave: 2, kills: 5, gold: 10, classId: 'knight', mode: 'solo', modifier: 'standard', createdAt: 100 },
        { id: 'dup1', initials: 'TOP', score: 900, wave: 5, kills: 20, gold: 30, classId: 'mage', mode: 'solo', modifier: 'standard', createdAt: 200 },
      ],
      dailyHighScoresByDate: {
        '2026-12-22': [
          { id: 'dup2', initials: 'AAA', score: 500, wave: 4, kills: 10, gold: 10, classId: 'knight', mode: 'solo', modifier: 'standard', createdAt: 100 },
          { id: 'dup2', initials: 'BBB', score: 500, wave: 4, kills: 10, gold: 10, classId: 'knight', mode: 'solo', modifier: 'standard', createdAt: 200 },
        ],
      },
    }),
  };
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (k: string) => mockData[k] ?? null,
      setItem: (k: string, v: string) => {
        mockData[k] = v;
      },
      removeItem: (k: string) => {
        delete mockData[k];
      },
    },
  });
  try {
    const loaded = loadProgression();
    assert.equal(loaded.dailyHighScores.length, 1);
    assert.equal(loaded.dailyHighScores[0]?.initials, 'TOP');
    assert.equal(loaded.dailyHighScoresByDate['2026-12-22']?.length, 1);
    assert.equal(loaded.dailyHighScoresByDate['2026-12-22']?.[0]?.initials, 'AAA');
  } finally {
    if (prevStorage === undefined) {
      delete (globalThis as { localStorage?: Storage }).localStorage;
    } else {
      Object.defineProperty(globalThis, 'localStorage', {
        configurable: true,
        value: prevStorage,
      });
    }
  }
});

test('sanitizeSavedSoloRun validates fields and rejects invalid versions', () => {
  assert.equal(sanitizeSavedSoloRun(null), null);
  assert.equal(sanitizeSavedSoloRun({ version: 2 }), null);

  const clean = sanitizeSavedSoloRun({
    version: 1,
    savedAt: 12345,
    classId: 'unknown_class',
    modifier: 'bad_mod',
    dailyDateKey: 'not-a-date',
    runSeed: 99,
    wave: 7,
    hp: 999,
    maxHp: 10,
    xp: 20,
    xpToNext: 50,
    level: 3,
    coins: 45,
    kills: 19,
    score: 880,
    maxCombo: 9,
    upgrades: { frostbite: 2, fake_upgrade: 99, wrath: 999 },
    curses: ['blood_pact', 'blood_pact', 'bad_curse'],
    biome: 'frost',
    roomShape: 'octagon',
    entrySide: 'west',
    victoryShown: false,
    endlessActive: false,
  });

  assert.ok(clean);
  assert.equal(clean.classId, 'knight');
  assert.equal(clean.modifier, 'standard');
  assert.equal(clean.dailyDateKey, null);
  assert.equal(clean.hp, 10);
  assert.equal(clean.wave, 7);
  assert.deepEqual(clean.upgrades, { frostbite: 2, wrath: 20 });
  assert.deepEqual(clean.curses, ['blood_pact']);
  assert.equal(clean.biome, 'frost');
  assert.equal(clean.roomShape, 'octagon');
  assert.equal(clean.entrySide, 'west');

  const wingShape = sanitizeSavedSoloRun({
    ...clean,
    roomShape: 'l_wing',
  });
  assert.equal(wingShape?.roomShape, 'l_wing');

  const legacyAlias = sanitizeSavedSoloRun({
    ...clean,
    roomShape: 'corners',
  });
  assert.equal(legacyAlias?.roomShape, 'octagon');

  const invalidShape = sanitizeSavedSoloRun({
    ...clean,
    roomShape: 'nonexistent_room',
  });
  assert.equal(invalidShape?.roomShape, 'hall');

  const merchantAndUpgrades = sanitizeSavedSoloRun({
    ...clean,
    inMerchantRoom: true,
    pendingUpgradeIds: ['frostbite', 'invalid_card', 'frostbite', 'wrath', 'iron_edge', 'quick_dash'],
  });
  assert.equal(merchantAndUpgrades?.inMerchantRoom, true);
  assert.deepEqual(merchantAndUpgrades?.pendingUpgradeIds, ['frostbite', 'wrath', 'iron_edge']);
});

test('every feat has its own reward, and every class but the Knight is behind one', () => {
  const labels = FEAT_DEFS.map(getFeatRewardLabel);
  assert.equal(new Set(labels).size, FEAT_DEFS.length);
  const classes = FEAT_DEFS.flatMap((f) => (f.reward.kind === 'class' ? [f.reward.classId] : []));
  assert.deepEqual([...classes].sort(), CLASS_ORDER.filter((c) => c !== 'knight').sort());
});

test('keyboard class selection skips locked classes in both directions', () => {
  const prog = createEmptyProgression();
  assert.equal(getAdjacentUnlockedClass(prog, 'knight', 1), 'knight');
  unlockFeat(prog, 'boss_slayer');
  assert.equal(getAdjacentUnlockedClass(prog, 'knight', 1), 'mage');
  assert.equal(getAdjacentUnlockedClass(prog, 'knight', -1), 'mage');
  assert.equal(getAdjacentUnlockedClass(prog, 'mage', 1), 'knight');
});
