import test from 'node:test';
import assert from 'node:assert/strict';
import { CoopRoom } from './coopServer';
import { CLASS_ORDER, ClassId } from './rules';
import { MIRROR_QUAKE_RADIUS, MirrorFoeState, stepMirror } from './mirrorFoe';
import {
  chargeSpecial,
  createSpecialState,
  getSpecialPower,
  NO_SPECIAL_POWER,
  SPECIAL_BUFFER_SECONDS,
  SPECIAL_FULL,
  stepSpecial,
} from './specials';
import {
  addSurpriseDoor,
  createSurpriseRoom,
  DICE_THROWS,
  isDiceWin,
  startsAtOnce,
  stepDice,
  SURPRISE_KINDS,
  SurpriseKind,
  SURVIVE_SECONDS,
  throwDice,
} from './surpriseRooms';

function makeFoe(x: number, y: number, extra: object = {}) {
  return {
    x, y, radius: 6, hp: 1000, dyingTimer: 0, kind: 'skeleton',
    burnTimer: 0, burnTickDamage: 0, slowTimer: 0, slowFactor: 1, ...extra,
  };
}

/** Uses the move with a full meter and plays it to the end. */
function cast(classId: ClassId, foes: ReturnType<typeof makeFoe>[], press = false, power = NO_SPECIAL_POWER) {
  const state = createSpecialState(SPECIAL_FULL);
  const hero = { x: 160, y: 100, damage: 10, attackPressed: false, power };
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
  stepSpecial(early, 'mage', { x: 0, y: 0, damage: 1, attackPressed: false, power: NO_SPECIAL_POWER }, 0.1, null as any);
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

test('Unleashed makes every move reach further, and Rising Fury and the wick feed the meter', () => {
  const grown = { ...NO_SPECIAL_POWER, growth: 3 };
  const hurt = (classId: ClassId, x: number, power = NO_SPECIAL_POWER, press = false) => {
    const foe = makeFoe(x, 100);
    const { log } = cast(classId, [foe], press, power);
    return { lost: 1000 - foe.hp, log };
  };
  // Out of reach before, inside it afterwards
  assert.equal(hurt('knight', 245).lost, 0);
  assert.ok(hurt('knight', 245, grown).lost > 0);
  assert.equal(hurt('knight', 190, grown).log.filter((l) => l === 'slam' || l === 'aftershock').length, 2);
  assert.ok(!hurt('knight', 190).log.includes('aftershock'));
  assert.equal(hurt('mage', 245).lost, 0);
  assert.ok(hurt('mage', 245, grown).lost > 0);
  assert.ok(hurt('rogue', 220, grown, true).lost > hurt('rogue', 220, NO_SPECIAL_POWER, true).lost);
  assert.ok(hurt('archer', 220, grown).lost > hurt('archer', 220).lost);

  assert.deepEqual(getSpecialPower({}, []), NO_SPECIAL_POWER);
  const power = getSpecialPower({ rising_fury: 2, unleashed: 1 }, ['undying_wick']);
  const [slow, fast] = [createSpecialState(), createSpecialState()];
  chargeSpecial(slow, { killed: true, direct: true });
  chargeSpecial(fast, { killed: true, direct: true }, power);
  assert.ok(fast.charge > slow.charge * 1.5);
  assert.ok(Math.abs(cast('mage', [], false, power).state.charge - SPECIAL_FULL / 3) < 0.01);
});

test('the shadow fights like its hero, and quakes on every third attack', () => {
  const fight = (heroClass: ClassId, distance: number) => {
    const foe: MirrorFoeState = {
      x: 100, y: 100, speed: 40, state: 'idle', stateTimer: 0, cooldown: 0, hopPhase: 0, flashTimer: 0,
      aimX: 0, aimY: 0, heroClass,
    };
    const seen: string[] = [];
    for (let i = 0; i < 60 * 9; i++) {
      const step = stepMirror(foe, { x: 100 + distance, y: 100 }, 1 / 60, true);
      foe.cooldown = Math.max(0, foe.cooldown - 1 / 60);
      if (step.action) seen.push(step.action.type);
    }
    return seen;
  };
  for (const classId of CLASS_ORDER) {
    const plain = classId === 'mage' || classId === 'archer' ? 'shots' : 'cut';
    assert.deepEqual(fight(classId, 20).slice(0, 4), [plain, plain, 'quake', plain], classId);
  }
  // Far away it can only shoot, and keeps the quake for when the hero is close
  assert.deepEqual(fight('knight', 120), []);
  assert.deepEqual(fight('mage', MIRROR_QUAKE_RADIUS + 40), ['shots', 'shots']);
});

test('the dice tell the truth: they land once, the higher one wins and a tie is yours', () => {
  const room = createSurpriseRoom('gambler');
  const rolls = [0.99, 0];
  throwDice(room, 'gold', 20, () => rolls.shift()!);
  assert.deepEqual([room.roll!.his, room.roll!.yours, room.throwsLeft], [6, 1, DICE_THROWS - 1]);
  let landed = 0;
  for (let i = 0; i < 200; i++) if (stepDice(room, 1 / 60)) landed++;
  assert.equal(landed, 1);
  assert.equal(room.roll, undefined);
  assert.equal(isDiceWin({ his: 6, yours: 1 }), false);
  assert.equal(isDiceWin({ his: 3, yours: 3 }), true);
});

test('every kind of surprise can be behind a door', () => {
  const door: any = { side: 'north', targetShape: 'hall', isBossDoor: false };
  const found = SURPRISE_KINDS.map((_, i) => {
    const values = [0, (i + 0.5) / SURPRISE_KINDS.length];
    return addSurpriseDoor([door, door], 4, 'standard', () => values.shift()!)[0].surprise;
  });
  assert.deepEqual(found, SURPRISE_KINDS);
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
    assert.equal(next.surprise.phase, startsAtOnce(kind) ? 'fight' : 'waiting');
    assert.equal(next.doorsOpen, !startsAtOnce(kind));
    assert.equal(next.players.get('a').special.charge, 40);
  }
});

test('co-op: every hero meets their own shadow, and beating them all gives each an upgrade', () => {
  const room = coopRoom('rogue');
  enter(room, 'mirror');
  assert.equal(room.doorsOpen, true);
  room.completePedestalPurchase(room.pedestals[0], room.players.get('a'));
  assert.equal(room.doorsOpen, false);
  steps(room, 2);
  assert.deepEqual(room.enemies.map((e: any) => e.heroClass).sort(), ['mage', 'rogue']);
  assert.ok(room.getSnapshot().enemies.every((e: any) => e.heroClass));
  // Nobody can be stuck in there: the shadows really fight
  room.players.get('a').hp = 6;
  steps(room, 8);
  const seen = room.drainEvents();
  assert.ok(seen.some((e: any) => e.fx === 'mirror_cut' || e.type === 'shoot'));
  for (const e of [...room.enemies]) room.damageEnemy(e, 99999, 0, 0, undefined, '#fff');
  for (let i = 0; i < 90 && room.surprise.phase !== 'done'; i++) room.step(1 / 30);
  assert.equal(room.surprise.phase, 'done');
  assert.equal(room.getIndividualUpgradeStates().length, 2);
  assert.ok(room.drainEvents().some((e: any) => e.type === 'surprise_done' && e.kind === 'mirror'));
});

test('co-op: the gambler takes or pays exactly the stake, and leaves after three throws', () => {
  const room = coopRoom();
  room.stats.coins = 90;
  enter(room, 'gambler');
  steps(room, 20);
  assert.equal(room.lava.length, 0, 'no eruptions at the table');
  const ana = room.players.get('a');
  const find = (kind: string) => room.pedestals.find((p: any) => p.kind === kind);
  // Heroes stand well away, so that only the test throws
  const away = () => {
    for (const p of room.players.values()) Object.assign(p, { x: 160, y: 140 });
  };
  const play = (kind: string, his: number, yours: number) => {
    assert.equal(room.completePedestalPurchase(find(kind), ana), true);
    Object.assign(room.surprise.roll, { his, yours });
    steps(room, 2.2, away);
  };
  play('stake_gold', 1, 5);
  assert.equal(room.stats.coins, 120);
  play('stake_gold', 5, 1);
  assert.equal(room.stats.coins, 80);
  ana.hp = 2;
  assert.equal(room.completePedestalPurchase(find('stake_blood'), ana), false, 'too weak to pay');
  ana.hp = 6;
  play('stake_blood', 6, 2);
  assert.equal(ana.hp, 4);
  assert.equal(room.surprise.phase, 'done');
  assert.equal(room.pedestals.length, 0);
  assert.equal(room.doorsOpen, true);
});

test('co-op: the dark room is a fight that pays double gold', () => {
  const room = coopRoom();
  enter(room, 'blackout');
  assert.equal(room.doorsOpen, false);
  steps(room, 30, () => {
    for (const e of [...room.enemies]) room.damageEnemy(e, 99999, 0, 0, undefined, '#fff');
  });
  assert.equal(room.surprise.phase, 'done');
  assert.equal(room.doorsOpen, true);
});

test("co-op: the Martyr's Bell turns a wound into charge", () => {
  const room = coopRoom();
  const ana = room.players.get('a');
  Object.assign(ana, { invulnTimer: 0, hp: 6 });
  room.relics = ['martyrs_bell'];
  room.damagePlayer(ana, 1, 0, 0);
  assert.equal(ana.special.charge, 20);
});
