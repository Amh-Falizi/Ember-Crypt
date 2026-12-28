import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BIOME_BANNERS,
  BOSS_STORY,
  CLASS_STORY,
  ENEMY_LORE,
  INTRO_PANELS,
  MERCHANT_BROKE_QUIPS,
  MERCHANT_GREETINGS,
  MERCHANT_PURCHASE_QUIPS,
  MERCHANT_RESTOCK_QUIPS,
  MERCHANT_TRUE_ENDING_NOD,
  MERCHANT_NPC_X,
  MERCHANT_NPC_Y,
  SHRINE_STORY,
  STANDARD_VICTORY_LINE,
  TRUE_ENDING_LINES,
  clampBubbleLayout,
  isTrueEndingUnlocked,
  nextRotatingQuip,
  pickMerchantGreeting,
} from './story';
import { BOSS_KINDS, DEFAULT_USER_SETTINGS, loadRecords } from './rules';

test('3-panel rhyming intro matches finalized verbatim script', () => {
  assert.equal(INTRO_PANELS.length, 3);
  assert.deepEqual(INTRO_PANELS[0].lines, [
    'One sacred flame beneath the stone,',
    'Four sealed-up vaults to guard the throne.',
  ]);
  assert.deepEqual(INTRO_PANELS[1].lines, [
    'The Ember split; the wards grew cold,',
    'Five wardens keep the flame of old.',
  ]);
  assert.deepEqual(INTRO_PANELS[2].lines, [
    'Step down the stairs, ignite the pyre—',
    'Outlive the dead, or feed the fire.',
  ]);
});

test('all class, boss, biome, shrine, and enemy lines are populated verbatim', () => {
  assert.equal(CLASS_STORY.knight.opening, 'First through the door. Last to fall.');
  assert.equal(CLASS_STORY.knight.defeat, 'Well... someone had to test that.');
  assert.equal(CLASS_STORY.knight.downed, 'Still breathing. Little help?');
  assert.equal(CLASS_STORY.rogue.victory, "Best payday I've ever bled for.");
  assert.equal(CLASS_STORY.rogue.defeat, 'Tell the merchant not to touch my loot.');
  assert.equal(CLASS_STORY.rogue.downed, "Don't touch my coins. Pick me up!");
  assert.equal(CLASS_STORY.archer.victory, 'One hunt ended. The trail goes deeper.');
  assert.equal(CLASS_STORY.archer.defeat, 'Missed a shot. Guess it counted.');
  assert.equal(CLASS_STORY.archer.downed, 'Bad luck. Could use a hand.');
  assert.equal(CLASS_STORY.mage.opening, 'Horrid ventilation down here. And dreadful lighting.');
  assert.equal(CLASS_STORY.mage.defeat, 'And now the floor is terribly cold, too.');
  assert.equal(CLASS_STORY.mage.downed, 'Do hurry. This stone is ruining my robe.');

  for (const kind of BOSS_KINDS) {
    assert.ok(BOSS_STORY[kind].intro.length > 0);
    assert.ok(BOSS_STORY[kind].halfHp.length > 0);
    assert.ok(BOSS_STORY[kind].defeat.length > 0);
    assert.ok(BOSS_STORY[kind].lore.length > 0);
  }
  assert.equal(BOSS_STORY.magma_golem.defeat, 'THE LOCK... IS BROKEN...');
  assert.equal(BOSS_STORY.briar_sovereign.intro, 'The stone forgets. The roots remember.');

  assert.equal(BIOME_BANNERS.crypt, 'Cold stone. Fresh ash.');
  assert.equal(BIOME_BANNERS.magma, 'The floor remembers fire.');
  assert.equal(BIOME_BANNERS.moss, 'Something breathes beneath the ivy.');
  assert.equal(BIOME_BANNERS.frost, 'Keep moving before your breath freezes.');

  assert.equal(SHRINE_STORY.blood_pact.whisper, 'Trade a heartbeat for sharper ruin?');
  assert.equal(SHRINE_STORY.ember_tithe.accept, 'Let the fire hurry us both.');
  assert.equal(SHRINE_STORY.gilded_gamble.accept, 'The crypt loves a greedy hero.');

  assert.equal(ENEMY_LORE.skeleton, 'Refused to drop a weapon, even after losing the bow.');
  assert.equal(ENEMY_LORE.miniSlime, 'Proof that cutting a problem in half just makes two.');
  assert.equal(STANDARD_VICTORY_LINE, 'A shard burns again. The crypt shudders, waking deeper vaults below.');
  assert.equal(TRUE_ENDING_LINES.length, 4);
  assert.equal(MERCHANT_TRUE_ENDING_NOD, "Guess the light's back on. Funny... I almost miss the dark.");
});

test('pickMerchantGreeting respects full 7-tier priority order', () => {
  const base = {
    nextWaveIsBoss: false,
    playerCount: 1,
    defeatedBossCount: 0,
    victories: 0,
    totalKills: 0,
    hasMetMerchant: true,
  };

  // 7. Early runs fallback
  assert.equal(pickMerchantGreeting(base), MERCHANT_GREETINGS.earlyRuns);
  // 6. First visit ever
  assert.equal(pickMerchantGreeting({ ...base, hasMetMerchant: false }), MERCHANT_GREETINGS.firstVisit);
  // 5. Veteran (100+ kills)
  assert.equal(pickMerchantGreeting({ ...base, totalKills: 99, hasMetMerchant: false }), MERCHANT_GREETINGS.firstVisit);
  assert.equal(pickMerchantGreeting({ ...base, totalKills: 100, hasMetMerchant: false }), MERCHANT_GREETINGS.veteran);
  // 4. After first win
  assert.equal(pickMerchantGreeting({ ...base, totalKills: 250, victories: 1 }), MERCHANT_GREETINGS.afterFirstWin);
  // 3. All 5 bosses slain
  assert.equal(
    pickMerchantGreeting({ ...base, totalKills: 250, victories: 2, defeatedBossCount: 5 }),
    MERCHANT_GREETINGS.allBossesSlain
  );
  // 2. Co-op squad
  assert.equal(
    pickMerchantGreeting({ ...base, playerCount: 2, defeatedBossCount: 5, victories: 2 }),
    MERCHANT_GREETINGS.coopSquad
  );
  // 1. Before boss wave wins over everything
  assert.equal(
    pickMerchantGreeting({ ...base, nextWaveIsBoss: true, playerCount: 4, defeatedBossCount: 5, victories: 3 }),
    MERCHANT_GREETINGS.beforeBoss
  );
});

test('nextRotatingQuip cycles through each pool without immediate repeats', () => {
  let idx = -1;
  const seenBuy: string[] = [];
  for (let i = 0; i < MERCHANT_PURCHASE_QUIPS.length; i++) {
    const res = nextRotatingQuip(MERCHANT_PURCHASE_QUIPS, idx);
    seenBuy.push(res.text);
    idx = res.index;
  }
  assert.deepEqual(seenBuy, [...MERCHANT_PURCHASE_QUIPS]);
  assert.equal(nextRotatingQuip(MERCHANT_PURCHASE_QUIPS, idx).text, MERCHANT_PURCHASE_QUIPS[0]);
  assert.equal(MERCHANT_BROKE_QUIPS.length, 3);
  assert.equal(MERCHANT_RESTOCK_QUIPS.length, 2);
});

test('isTrueEndingUnlocked requires all 5 unique bosses defeated', () => {
  assert.equal(isTrueEndingUnlocked(undefined), false);
  assert.equal(isTrueEndingUnlocked(['crypt_knight', 'magma_golem', 'bone_lich', 'frost_warden']), false);
  assert.equal(
    isTrueEndingUnlocked(['crypt_knight', 'crypt_knight', 'magma_golem', 'bone_lich', 'frost_warden']),
    false
  );
  assert.equal(isTrueEndingUnlocked([...BOSS_KINDS]), true);
});

test('storyText defaults to true and loads cleanly from records', () => {
  assert.equal(DEFAULT_USER_SETTINGS.storyText, true);
  assert.equal(loadRecords().storyText, true);
});

test('clampBubbleLayout centers above speaker, flips below near top wall, and tracks tail at edges', () => {
  assert.equal(MERCHANT_NPC_X, 160);
  assert.ok(MERCHANT_NPC_Y > 32 && MERCHANT_NPC_Y < 86);

  // Centered speaker with plenty of room above
  const center = clampBubbleLayout({
    anchorX: 500,
    anchorY: 320,
    bubbleW: 200,
    bubbleH: 60,
    containerW: 1000,
    containerH: 562,
    safeTop: 64,
    gap: 12,
  });
  assert.equal(center.placement, 'above');
  assert.equal(center.left, 400);
  assert.equal(center.top, 248);
  assert.equal(center.tailX, 100);

  // Speaker near top wall flips cleanly below with upward tail
  const beside = clampBubbleLayout({
    anchorX: 400,
    anchorY: 200,
    bubbleW: 200,
    bubbleH: 60,
    containerW: 960,
    containerH: 540,
    beside: true,
  });
  assert.equal(beside.left, 382);
  assert.equal(beside.tailX, 18);

  const nearTop = clampBubbleLayout({
    anchorX: 500,
    anchorY: 90,
    bubbleW: 200,
    bubbleH: 60,
    containerW: 1000,
    containerH: 562,
    safeTop: 64,
    gap: 12,
  });
  assert.equal(nearTop.placement, 'below');
  assert.equal(nearTop.top, 102);
  assert.equal(nearTop.tailX, 100);

  // Speaker near left wall clamps bubble inside safePadX and slides tail left
  const nearLeft = clampBubbleLayout({
    anchorX: 40,
    anchorY: 300,
    bubbleW: 200,
    bubbleH: 60,
    containerW: 1000,
    containerH: 562,
    safePadX: 10,
    tailEdgePad: 18,
  });
  assert.equal(nearLeft.left, 10);
  assert.equal(nearLeft.tailX, 30);

  // Speaker near right wall clamps bubble inside container and slides tail right
  const nearRight = clampBubbleLayout({
    anchorX: 960,
    anchorY: 300,
    bubbleW: 200,
    bubbleH: 60,
    containerW: 1000,
    containerH: 562,
    safePadX: 10,
    tailEdgePad: 18,
  });
  assert.equal(nearRight.left, 790);
  assert.equal(nearRight.tailX, 170);

  // Mobile vertical overflow mode keeps tail aimed at speaker while allowing bubble above tiny arena
  const mobile = clampBubbleLayout({
    anchorX: 195,
    anchorY: 40,
    bubbleW: 220,
    bubbleH: 56,
    containerW: 390,
    containerH: 219,
    gap: 10,
    allowVerticalOverflow: true,
  });
  assert.equal(mobile.placement, 'above');
  assert.equal(mobile.top, -26);
  assert.equal(mobile.tailX, 110);
});
