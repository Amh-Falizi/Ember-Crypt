import assert from 'node:assert/strict';
import test from 'node:test';
import { CoopRoom } from './coopServer';
import {
  applyModifierMaxHp,
  buildWavePlan,
  CLASS_DEFS,
  CLASS_ORDER,
  createEmptyModifierScores,
  getHitDamage,
  rollUpgradeChoices,
  RUN_MODIFIER_ORDER,
  sanitizeRunModifier,
} from './rules';

test('easy mode is a real modifier with its own score board', () => {
  assert.equal(sanitizeRunModifier('easy'), 'easy');
  assert.deepEqual(createEmptyModifierScores().easy, []);
  assert.deepEqual(Object.keys(createEmptyModifierScores()).sort(), [...RUN_MODIFIER_ORDER].sort());
});

test('easy mode has the same rooms with weaker enemies and softer hits', () => {
  for (const wave of [1, 5, 12, 20]) {
    const normal = buildWavePlan(wave, 3);
    const easy = buildWavePlan(wave, 3, 'easy');
    assert.deepEqual(easy.spawns, normal.spawns);
    assert.ok(easy.hpScale < normal.hpScale);
  }
  assert.equal(getHitDamage(3, 'easy', 12), 1);
  assert.equal(getHitDamage(3, 'standard', 12), 3);
});

test('the heart upgrade is offered until the real limit in every modifier', () => {
  const offered = (maxHp: number, classId: (typeof CLASS_ORDER)[number], modifier: any) =>
    rollUpgradeChoices({}, () => 0, 99, classId, maxHp, undefined, modifier).some(
      (u) => u.id === 'max_heart'
    );
  for (const id of CLASS_ORDER) {
    for (const modifier of ['standard', 'easy', 'glass_cannon'] as const) {
      const start = applyModifierMaxHp(CLASS_DEFS[id].maxHp, modifier);
      const cap = applyModifierMaxHp(CLASS_DEFS[id].maxHpCap, modifier);
      assert.equal(offered(start, id, modifier), start < cap, `${id} ${modifier} start`);
      assert.equal(offered(cap, id, modifier), false, `${id} ${modifier} cap`);
    }
  }
});

test('co-op easy gives two more hearts, softer hits and a longer safe time', () => {
  const room: any = new CoopRoom('EASY', { modifier: 'easy' });
  const p = room.addPlayer('p1', 'Hero');
  assert.equal(p.maxHp, CLASS_DEFS[p.classId as 'knight'].maxHp + 4);
  assert.equal(p.hp, p.maxHp);
  p.invulnTimer = 0;
  room.damagePlayer(p, 3, p.x + 5, p.y);
  assert.equal(p.hp, p.maxHp - 1);
  assert.ok(p.invulnTimer > 1);
});
