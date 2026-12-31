import test from 'node:test';
import assert from 'node:assert/strict';
import { CoopRoom } from './coopServer';
import { CLASS_ORDER, ClassId } from './rules';
import { chargeSpecial, createSpecialState, SPECIAL_BUFFER_SECONDS, SPECIAL_FULL, stepSpecial } from './specials';
import { addSurpriseDoor, SURPRISE_KINDS, SurpriseKind, SURVIVE_SECONDS } from './surpriseRooms';

function makeFoe(x: number, y: number, extra: object = {}) {
  return {
    x, y, radius: 6, hp: 1000, dyingTimer: 0, kind: 'skeleton',
    burnTimer: 0, burnTickDamage: 0, slowTimer: 0, slowFactor: 1, ...extra,
  };
}

/** Uses the move with a full meter and plays it to the end. */
function cast(classId: ClassId, foes: ReturnType<typeof makeFoe>[], press = false) {
  const state = createSpecialState(SPECIAL_FULL);
  const hero = { x: 160, y: 100, damage: 10, attackPressed: false };
  const log: string[] = [];
  const pushes: number[] = [];
  const host = {
    foes,
    hit: (f: (typeof foes)[number], amount: number, kx: number) => {
      f.hp -= amount;
      pushes.push(kx);
    },
    shield: () => log.push('shield'),
    decoy: () => log.push('decoy'),
    clearShots: () => log.push('clear'),
    flame: () => log.push('flame'),
    moveHero: (x: number, y: number) => Object.assign(hero, { x, y }),
    fx: (ev: { fx: string }) => log.push(ev.fx),
  };
  state.buffer = SPECIAL_BUFFER_SECONDS;
  for (let i = 0; i < 240 && (i === 0 || state.cast); i++) {
    hero.attackPressed = press && i > 30;
    stepSpecial(state, classId, hero, 1 / 60, host, () => 0.5);
  }
  assert.equal(state.cast, null, 'every move ends');
  return { state, hero, log, pushes };
}

test('the meter fills by fighting, says so once, and is spent on use', () => {
  const state = createSpecialState();
  let ready = 0;
  for (let i = 0; i < 200; i++) if (chargeSpecial(state, { killed: false, direct: true })) ready++;
  assert.equal(ready, 1);
  assert.equal(state.charge, SPECIAL_FULL);
  assert.equal(cast('knight', []).state.charge, 0);

  // Pressing with a meter that is not full does nothing
  const early = createSpecialState(SPECIAL_FULL - 1);
  early.buffer = 1;
  stepSpecial(early, 'mage', { x: 0, y: 0, damage: 1, attackPressed: false }, 0.1, null as any);
  assert.equal(early.charge, SPECIAL_FULL - 1);
});

test('the Knight hurls foes near him away, but not a boss or a foe far off', () => {
  const [near, boss, far] = [makeFoe(190, 100), makeFoe(130, 100, { kind: 'boss' }), makeFoe(300, 100)];
  const { log, pushes } = cast('knight', [near, boss, far]);
  assert.ok(near.hp < 1000 && boss.hp < 1000);
  assert.equal(far.hp, 1000);
  assert.ok(pushes[0] > 0);
  assert.equal(Math.abs(pushes[1]), 0);
  assert.deepEqual(log.filter((l) => l === 'leap' || l === 'slam'), ['leap', 'slam']);
});

test('the Rogue strikes from behind on the next attack, or just steps back out', () => {
  const foe = makeFoe(220, 100);
  const { hero, log } = cast('rogue', [foe], true);
  assert.ok(foe.hp < 1000);
  assert.ok(hero.x > foe.x, 'ends up on the far side');
  assert.ok(log.includes('decoy') && log.includes('strike'));
  assert.ok(!cast('rogue', []).log.includes('strike'));
});

test('the Mage burns foes once each, and the Archer hits foes anywhere', () => {
  const near = makeFoe(190, 100);
  const mage = cast('mage', [near]);
  assert.equal(mage.pushes.length, 1);
  assert.ok(near.burnTimer > 0 && mage.log.includes('flame'));
  const far = makeFoe(20, 20);
  cast('archer', [far]);
  assert.ok(far.hp < 1000);
});

test('a surprise door never replaces a boss door or the shop', () => {
  const plain: any = (extra = {}) => ({ side: 'north', targetShape: 'hall', isBossDoor: false, ...extra });
  const pick = (doors: any[], wave = 4, modifier: any = 'standard') => addSurpriseDoor(doors, wave, modifier, () => 0);
  assert.ok(pick([plain(), plain()])[0].surprise);
  const [shop, other] = pick([plain({ isMerchantDoor: true }), plain()]);
  assert.equal(shop.surprise, undefined);
  assert.ok(other.surprise);
  for (const doors of [pick([plain({ isBossDoor: true }), plain()]), pick([plain(), plain()], 1), pick([plain(), plain()], 4, 'boss_rush')]) {
    assert.ok(doors.every((d) => !d.surprise));
  }
});

// ------------------------------------------------------------
// Couch co-op
// ------------------------------------------------------------

function coopRoom(classId: ClassId = 'knight'): any {
  const room = new CoopRoom('LOCAL', { upgradeMode: 'individual', modifier: 'standard', beatenBosses: [] });
  room.addPlayer('a', 'ANA', classId, 0);
  room.addPlayer('b', 'BO', 'mage', 1);
  return room;
}

function enter(room: any, kind: SurpriseKind) {
  room.wave = 4;
  Object.assign(room, { pendingSpawns: [], enemies: [], doorsOpen: true });
  room.enterChamberDoor({ id: 1, side: 'north', targetBiome: 'frost', targetShape: 'octagon', isBossDoor: false, triggerX: 160, triggerY: 36, surprise: kind });
  room.drainEvents();
}

const steps = (room: any, seconds: number, each: () => void = () => {}) => {
  for (let i = 0; i < seconds * 30; i++) {
    for (const p of room.players.values()) p.invulnTimer = 9;
    each();
    room.step(1 / 30);
  }
};

test('co-op: every hero has a special move that works and is shown to the screen', () => {
  for (const classId of CLASS_ORDER) {
    const room = coopRoom(classId);
    const ana = room.players.get('a');
    ana.special.charge = SPECIAL_FULL;
    room.setPlayerInput('a', 0, 0, false, false, false, true);
    room.step(1 / 30);
    room.setPlayerInput('a', 0, 0, false, false);
    const events = room.drainEvents().filter((e: any) => e.type === 'special');
    assert.ok(events.length > 0, classId);
    assert.equal(events[0].playerId, 'a');
    steps(room, 3);
    assert.equal(ana.special.cast, null, classId);
    assert.ok(room.getSnapshot().players[0].specialRatio < 1, classId);
  }
});

test('co-op: the chest pays out only after its fight', () => {
  const room = coopRoom();
  enter(room, 'cursed_chest');
  assert.equal(room.doorsOpen, true);
  assert.equal(room.wave, 4);
  const chest = room.pedestals.find((p: any) => p.kind === 'chest');
  room.completePedestalPurchase(chest, room.players.get('a'));
  assert.equal(room.doorsOpen, false);
  assert.ok(room.pendingSpawns.length > 0);
  steps(room, 25, () => {
    for (const e of [...room.enemies]) room.damageEnemy(e, 99999, 0, 0, undefined, '#fff');
  });
  assert.equal(room.surprise.phase, 'done');
  assert.equal(room.doorsOpen, true);
  assert.equal(room.pedestals.filter((p: any) => p.kind === 'relic').length, 2);
  assert.ok(room.doors.every((d: any) => !d.surprise));
});

test('co-op: the survival room ends by itself and its foes fall', () => {
  const room = coopRoom();
  enter(room, 'survival');
  assert.equal(room.doorsOpen, false);
  steps(room, SURVIVE_SECONDS - 2);
  assert.equal(room.surprise.phase, 'fight');
  assert.ok(room.enemies.length > 0);
  steps(room, 3);
  assert.equal(room.surprise.phase, 'done');
  assert.equal(room.enemies.length, 0);
  assert.equal(room.doorsOpen, true);
});

test('co-op: freeing the soul costs blood, devouring it costs gold', () => {
  let room = coopRoom();
  enter(room, 'trapped_soul');
  let [ana, bo] = [...room.players.values()] as any[];
  ana.hp = 4;
  const find = (kind: string) => room.pedestals.find((p: any) => p.kind === kind);
  assert.equal(room.completePedestalPurchase(find('soul_free'), ana), false);
  ana.hp = 6;
  bo.hp = 3;
  assert.equal(room.completePedestalPurchase(find('soul_free'), ana), true);
  assert.deepEqual([ana.hp, bo.hp], [2, 1]);
  assert.equal(room.getIndividualUpgradeStates().length, 2);
  assert.equal(room.pedestals.length, 0);

  room = coopRoom();
  room.stats.coins = 100;
  enter(room, 'trapped_soul');
  [ana, bo] = [...room.players.values()] as any[];
  ana.hp = 1;
  assert.equal(room.completePedestalPurchase(find('soul_take'), ana), true);
  assert.equal(room.stats.coins, 50);
  assert.equal(ana.hp, ana.maxHp);
  assert.equal(bo.special.charge, SPECIAL_FULL);
});

test('co-op: a surprise room is saved, and an unfinished fight starts over', () => {
  for (const kind of SURPRISE_KINDS) {
    const room = coopRoom();
    enter(room, kind);
    room.players.get('a').special.charge = 40;
    const saved = JSON.parse(JSON.stringify(room.exportRun()));
    assert.equal(saved.run.surprise.kind, kind);
    const next = coopRoom();
    next.restoreRun(saved);
    assert.equal(next.surprise.kind, kind);
    assert.equal(next.wave, 4);
    assert.equal(next.surprise.phase, kind === 'survival' ? 'fight' : 'waiting');
    assert.equal(next.doorsOpen, kind !== 'survival');
    assert.equal(next.players.get('a').special.charge, 40);
  }
});
