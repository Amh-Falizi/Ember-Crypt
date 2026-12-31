import test from 'node:test';
import assert from 'node:assert/strict';
import { CoopRoom, CoopRoomManager } from './coopServer';
import { VOLATILE_FUSE_SECONDS } from './rules';
import {
  createDefaultLocalControlSettings,
  findKeyboardConflicts,
  formatKeyCode,
  formatPadButton,
} from './localInput';

/** Doors are rolled at random; this makes one of them an ordinary way to the next wave. */
function usePlainDoor(room: CoopRoom) {
  const door = (room as any).doors[0];
  delete door.surprise;
  delete door.isMerchantDoor;
  return door;
}

test('CoopRoom allows up to 4 distinct players in the same map', () => {
  const room = new CoopRoom('TEST');
  const p1 = room.addPlayer('id1', 'Alice');
  const p2 = room.addPlayer('id2', 'Bob');
  const p3 = room.addPlayer('id3', 'Cara');
  const p4 = room.addPlayer('id4', 'Dan');
  const p5 = room.addPlayer('id5', 'Overflow');

  assert.equal(p1?.slot, 0);
  assert.equal(p2?.slot, 1);
  assert.equal(p3?.slot, 2);
  assert.equal(p4?.slot, 3);
  assert.equal(p5, null);
  assert.equal(room.getPlayerCount(), 4);

  const snap = room.getSnapshot();
  assert.equal(snap.roomCode, 'TEST');
  assert.equal(snap.players.length, 4);
  assert.equal(snap.players[0].name, 'ALICE');
  assert.equal(snap.players[1].name, 'BOB');
});

test('CoopRoom moves players independently based on authoritative input', () => {
  const room = new CoopRoom('MOVE');
  const p1 = room.addPlayer('p1', 'Hero1')!;
  const p2 = room.addPlayer('p2', 'Hero2')!;
  const startX1 = p1.x;
  const startX2 = p2.x;

  room.setPlayerInput('p1', 1, 0, false, false);
  room.setPlayerInput('p2', -1, 0, false, false);

  for (let i = 0; i < 15; i++) {
    room.step(1 / 30);
  }

  const snap = room.getSnapshot();
  const s1 = snap.players.find((p) => p.id === 'p1')!;
  const s2 = snap.players.find((p) => p.id === 'p2')!;

  assert.ok(s1.x > startX1 + 10);
  assert.ok(s2.x < startX2 - 10);
});

test('CoopRoom generates slash events and cleans up empty rooms', () => {
  const manager = new CoopRoomManager();
  const code = manager.generateRoomCode();
  const room = manager.getOrCreateRoom(code);
  room.addPlayer('p1', 'Solo');
  room.setPlayerInput('p1', 0, 0, true, false);
  room.step(1 / 30);

  const events = room.drainEvents();
  assert.ok(events.some((e) => e.type === 'slash'));

  room.removePlayer('p1');
  assert.equal(room.getPlayerCount(), 0);
  manager.cleanupEmptyRooms();
  assert.equal(manager.getRoomCount(), 0);
});

test('CoopRoom restart resets wave, phase, and player HP cleanly', () => {
  const room = new CoopRoom('RSTR');
  const p1 = room.addPlayer('p1', 'Knight')!;
  p1.hp = 1;
  p1.kills = 7;

  room.restartRun();
  const snap = room.getSnapshot();
  assert.equal(snap.phase, 'playing');
  assert.equal(snap.wave, 1);
  assert.equal(snap.players[0].hp, snap.players[0].maxHp);
  assert.equal(snap.players[0].kills, 0);
});

test('CoopRoom emits valid randomized pillars, spikes, and props and refreshes on restart', () => {
  const room = new CoopRoom('LAYT');
  room.addPlayer('p1', 'Hero');
  const first = room.getSnapshot();

  assert.ok(first.pillars.length >= 2 && first.pillars.length <= 5);
  assert.ok(first.spikes.length >= 1 && first.spikes.length <= 5);
  assert.ok(first.props.length >= 4 && first.props.length <= 8);
  assert.ok(first.spikeElapsed >= 0);

  for (const pl of first.pillars) {
    assert.ok(pl.x >= 16 && pl.x + pl.w <= 304);
    assert.ok(pl.y >= 32 && pl.y + pl.h <= 160);
  }
  for (const sp of first.spikes) {
    assert.ok(sp.x >= 16 && sp.x + 16 <= 304);
    assert.ok(sp.y >= 32 && sp.y + 16 <= 160);
    assert.ok(sp.phaseOffset >= 0 && sp.phaseOffset < 1.2);
  }

  let changed = false;
  const sig = (s: typeof first) =>
    `${s.pillars.map((p) => `${p.x},${p.y}`).join('|')}|${s.spikes.map((p) => `${p.x},${p.y}`).join('|')}`;
  const firstSig = sig(first);
  for (let i = 0; i < 6; i++) {
    room.restartRun();
    if (sig(room.getSnapshot()) !== firstSig) {
      changed = true;
      break;
    }
  }
  assert.ok(changed, 'Expected restartRun to generate a fresh randomized layout');
});

test('CoopRoom syncs lava pools, lets dashing players avoid burn, and burns ground foes', () => {
  const room = new CoopRoom('LAVA');
  const p1 = room.addPlayer('p1', 'Runner')!;
  const snap0 = room.getSnapshot();
  assert.ok(snap0.lava.length >= 1, 'Expected wave-start lava pools in snapshot');

  const pool = snap0.lava[0];
  // Move player onto lava without invulnerability and verify grounded burn
  p1.x = pool.x + 8;
  p1.y = pool.y + 8;
  p1.invulnTimer = 0;
  p1.dashTimer = 0;
  const startHp = p1.hp;
  room.step(1 / 30);
  assert.ok(p1.hp < startHp, 'Expected grounded player to take lava damage');

  // Now dash over lava with zero invuln timer and verify no burn damage
  const hpBeforeDash = p1.hp;
  p1.invulnTimer = 0;
  p1.dashTimer = 0.2;
  room.step(1 / 30);
  assert.equal(p1.hp, hpBeforeDash, 'Expected dashing player to skip lava damage');

  // Verify grounded slime burns while airborne bat is unaffected
  const roomAny = room as unknown as {
    spawnEnemy: (kind: 'slime' | 'bat', x: number, y: number) => void;
    enemies: Array<{ kind: string; hp: number; maxHp: number; lavaBurnTimer: number }>;
  };
  roomAny.spawnEnemy('slime', pool.x + 8, pool.y + 8);
  roomAny.spawnEnemy('bat', pool.x + 8, pool.y + 8);
  room.step(1 / 30);
  const slime = roomAny.enemies.find((e) => e.kind === 'slime')!;
  const bat = roomAny.enemies.find((e) => e.kind === 'bat')!;
  assert.ok(slime.hp < slime.maxHp, 'Expected ground slime to burn in lava');
  assert.equal(bat.hp, bat.maxHp, 'Expected airborne bat to hover safely above lava');
});

test('CoopRoom supports mixed classes, ranged weapons with no friendly fire, and all three bosses', () => {
  const room = new CoopRoom('CLSS');
  const knight = room.addPlayer('k1', 'Arthur', 'knight')!;
  const mage = room.addPlayer('m1', 'Merlin', 'mage')!;
  const archer = room.addPlayer('a1', 'Robin', 'archer')!;
  const rogue = room.addPlayer('r1', 'Shade', 'rogue')!;

  assert.equal(knight.classId, 'knight');
  assert.equal(knight.maxHp, 10);
  assert.equal(mage.classId, 'mage');
  assert.equal(mage.maxHp, 4);
  assert.equal(archer.classId, 'archer');
  assert.equal(archer.maxHp, 6);
  assert.equal(rogue.classId, 'rogue');
  assert.equal(rogue.maxHp, 8);

  // Position knight directly in front of mage so bolt passes over teammate
  mage.x = 120;
  mage.y = 100;
  knight.x = 132;
  knight.y = 100;
  knight.invulnTimer = 0;
  const knightStartHp = knight.hp;

  const roomAny = room as unknown as {
    spawnEnemy: (
      kind: 'slime' | 'boss',
      x?: number,
      y?: number,
      forcedBossKind?: 'crypt_knight' | 'magma_golem' | 'bone_lich'
    ) => void;
    enemies: Array<{ id: number; kind: string; bossKind?: string; hp: number; maxHp: number }>;
  };
  roomAny.spawnEnemy('slime', 150, 100);
  const slime = roomAny.enemies.find((e) => e.kind === 'slime')!;

  // Aim mage right and fire bolt
  room.setPlayerInput('m1', 1, 0, true, false);
  for (let i = 0; i < 12; i++) {
    room.step(1 / 30);
  }

  assert.equal(knight.hp, knightStartHp, 'Player projectile must not hurt teammates');
  assert.ok(slime.hp < slime.maxHp, 'Expected mage bolt to damage slime');

  // Verify all three boss kinds report their distinct names
  roomAny.spawnEnemy('boss', 160, 56, 'magma_golem');
  assert.equal(room.getSnapshot().bossKind, 'magma_golem');
  assert.equal(room.getSnapshot().bossName, 'MAGMA GOLEM');

  roomAny.spawnEnemy('boss', 160, 56, 'bone_lich');
  assert.equal(room.getSnapshot().bossKind, 'bone_lich');
  assert.equal(room.getSnapshot().bossName, 'BONE LICH');

  roomAny.spawnEnemy('boss', 160, 56, 'crypt_knight');
  assert.equal(room.getSnapshot().bossKind, 'crypt_knight');
  assert.equal(room.getSnapshot().bossName, 'CRYPT KNIGHT');
});

test('CoopRoom emits dual mini-arcs for Rogue, delayed Twin Slash for melee, and dropping Archer arrows', () => {
  const room = new CoopRoom('TWNS');
  const rogue = room.addPlayer('r1', 'Shade', 'rogue')!;
  const knight = room.addPlayer('k1', 'Arthur', 'knight')!;
  const archer = room.addPlayer('a1', 'Robin', 'archer')!;

  rogue.x = 120;
  rogue.y = 90;
  knight.x = 180;
  knight.y = 90;
  archer.x = 60;
  archer.y = 120;

  // Rogue single attack swings first hand immediately, then second hand slightly later
  room.drainEvents();
  room.setPlayerInput('r1', 1, 0, true, false);
  room.step(1 / 30);
  room.setPlayerInput('r1', 0, 0, false, false);
  const firstHandSlashes = room.drainEvents().filter((e) => e.type === 'slash');
  assert.equal(firstHandSlashes.length, 1, 'Expected only first Rogue hand immediately');
  assert.ok((firstHandSlashes[0].sweep ?? Math.PI) < Math.PI * 0.7);

  // Step forward ~0.066s so the second Rogue hand swings
  const secondHandSlashes = [];
  for (let i = 0; i < 3; i++) {
    room.step(1 / 30);
    secondHandSlashes.push(...room.drainEvents().filter((e) => e.type === 'slash'));
  }
  assert.equal(secondHandSlashes.length, 1, 'Expected second Rogue hand to swing slightly after first');
  assert.notEqual(firstHandSlashes[0].angle, secondHandSlashes[0].angle);

  // Give team twin_slash upgrade and trigger Knight attack: rear slash happens slightly later
  const roomAny = room as unknown as {
    stats: { upgrades: Partial<Record<string, number>> };
    pillars: unknown[];
    props: unknown[];
  };
  roomAny.stats.upgrades.twin_slash = 1;
  roomAny.pillars = [];
  roomAny.props = [];

  room.setPlayerInput('k1', 1, 0, true, false);
  room.step(1 / 30);
  room.setPlayerInput('k1', 0, 0, false, false);

  const immediateSlashes = room.drainEvents().filter((e) => e.type === 'slash');
  assert.equal(immediateSlashes.length, 1, 'Expected only first slash immediately');

  // Step forward ~0.12s so the delayed rear gold slash fires
  let delayedSlashes = 0;
  for (let i = 0; i < 4; i++) {
    room.step(1 / 30);
    delayedSlashes += room
      .drainEvents()
      .filter((e) => e.type === 'slash' && e.color === '#f7cf4f').length;
  }
  assert.equal(delayedSlashes, 1, 'Expected delayed gold rear slash to fire slightly after first');

  // Fire Archer arrow right and confirm it drops before landing
  room.setPlayerInput('a1', 1, 0, true, false);
  room.step(1 / 30);
  room.setPlayerInput('a1', 0, 0, false, false);
  let sawDrop = false;
  for (let i = 0; i < 20; i++) {
    room.step(1 / 30);
    const arrow = room.getSnapshot().projectiles.find((p) => p.style === 'arrow' && p.owner === 'player');
    if (arrow && (arrow.drop ?? 0) > 0) {
      sawDrop = true;
      break;
    }
  }
  assert.equal(sawDrop, true, 'Expected Archer arrow to drop downward after distance');
});

test('CoopRoom syncs biome, roomShape, shifting blocks, and opens glowing doors on chamber clear', () => {
  const room = new CoopRoom('DOOR');
  const p1 = room.addPlayer('p1', 'Scout', 'rogue')!;
  const snap0 = room.getSnapshot();
  assert.equal(snap0.biome, 'crypt');
  assert.equal(snap0.roomShape, 'hall');
  assert.equal(snap0.doorsOpen, false);
  assert.ok(snap0.shiftBlocks.length >= 2);

  // Force clearing Wave 2 so chamber doors unlock
  const roomAny = room as unknown as {
    wave: number;
    pendingSpawns: unknown[];
    enemies: unknown[];
    waveClearDelay: number;
    openChamberDoors: () => void;
  };
  roomAny.wave = 2;
  roomAny.pendingSpawns = [];
  roomAny.enemies = [];
  roomAny.waveClearDelay = 1.2;
  room.step(1 / 30);

  const openSnap = room.getSnapshot();
  assert.equal(openSnap.doorsOpen, true);
  assert.equal(openSnap.doors.length, 2);

  // Move solo player into first unlocked door to immediately transition chambers
  const chosen = usePlainDoor(room);
  p1.x = chosen.triggerX;
  p1.y = chosen.triggerY;
  room.drainEvents();
  room.step(1 / 30);

  const events = room.drainEvents();
  assert.ok(events.some((e) => e.type === 'chamber_enter'));
  const nextSnap = room.getSnapshot();
  assert.equal(nextSnap.doorsOpen, false);
  assert.equal(nextSnap.biome, chosen.targetBiome);
  assert.equal(nextSnap.roomShape, chosen.targetShape);
  assert.equal(nextSnap.wave, 3);
});

test('CoopRoom assigns host to first player and promotes lowest remaining slot on disconnect', () => {
  const room = new CoopRoom('HOST');
  room.addPlayer('p1', 'One', 'knight');
  room.addPlayer('p2', 'Two', 'rogue');
  room.addPlayer('p3', 'Three', 'mage');

  assert.equal(room.getHostId(), 'p1');
  assert.equal(room.isHost('p1'), true);
  assert.equal(room.isHost('p2'), false);
  assert.equal(room.getSnapshot().hostPlayerId, 'p1');

  room.removePlayer('p1');
  assert.equal(room.getHostId(), 'p2');
  assert.equal(room.isHost('p2'), true);
  assert.equal(room.getSnapshot().hostPlayerId, 'p2');

  room.removePlayer('p2');
  assert.equal(room.getHostId(), 'p3');
  room.removePlayer('p3');
  assert.equal(room.getHostId(), null);
  assert.equal(room.getSnapshot().hostPlayerId, '');
});

test('CoopRoom syncs dashReadyRatio and emits classId and slot on dash events', () => {
  const room = new CoopRoom('DASH');
  room.addPlayer('p1', 'Lead', 'knight');
  room.addPlayer('p2', 'Shade', 'rogue');

  assert.equal(room.getSnapshot().players[1].dashReadyRatio, 1);
  room.drainEvents();
  room.setPlayerInput('p2', 1, 0, false, true);
  room.step(1 / 30);

  const dashEv = room.drainEvents().find((e) => e.type === 'dash');
  assert.ok(dashEv && dashEv.type === 'dash');
  assert.equal(dashEv.playerId, 'p2');
  assert.equal(dashEv.classId, 'rogue');
  assert.equal(dashEv.slot, 1);

  const p2Snap = room.getSnapshot().players.find((p) => p.id === 'p2')!;
  assert.ok(p2Snap.dashReadyRatio < 1, 'Expected dashReadyRatio to drop below 1 on cooldown');
});

test('CoopRoom filters max_heart when all players are capped and exposes pending level-up event', () => {
  const room = new CoopRoom('LCAP');
  const knight = room.addPlayer('k1', 'Arthur', 'knight')!;
  const mage = room.addPlayer('m1', 'Merlin', 'mage')!;
  knight.maxHp = 16;
  mage.maxHp = 8;

  assert.equal(room.getPendingLevelUpEvent(), null);

  const roomAny = room as unknown as {
    bonusMaxHp: number;
    stats: { xp: number; xpToNext: number; level: number };
    pickups: Array<{ id: number; kind: 'xp'; x: number; y: number; vx: number; vy: number; value: number; phase: number }>;
  };
  roomAny.bonusMaxHp = 6;
  roomAny.stats.xp = roomAny.stats.xpToNext - 1;

  // Run multiple times to confirm max_heart never rolls while everyone is capped
  for (let trial = 0; trial < 12; trial++) {
    roomAny.stats.xp = roomAny.stats.xpToNext - 1;
    roomAny.pickups.push({
      id: 9000 + trial,
      kind: 'xp',
      x: knight.x,
      y: knight.y,
      vx: 0,
      vy: 0,
      value: 10,
      phase: 0,
    });
    room.step(1 / 30);
    const pending = room.getPendingLevelUpEvent();
    assert.ok(pending && pending.type === 'levelup');
    assert.equal(
      pending.choices.some((c) => c.id === 'max_heart'),
      false,
      'max_heart must not roll when all players are at maxHpCap'
    );
    // Non-integer index must be ignored
    room.applyUpgradeChoice(1.5);
    assert.ok(room.getPendingLevelUpEvent() !== null);
    room.applyUpgradeChoice(0);
    assert.equal(room.getPendingLevelUpEvent(), null);
  }
});

test('CoopRoom attaches playerId and handIndex to slash and player shoot events', () => {
  const room = new CoopRoom('ANIM');
  room.addPlayer('r1', 'Shade', 'rogue');
  room.addPlayer('m1', 'Merlin', 'mage');
  room.drainEvents();

  room.setPlayerInput('r1', 1, 0, true, false);
  room.setPlayerInput('m1', 1, 0, true, false);
  room.step(1 / 30);
  room.setPlayerInput('r1', 0, 0, false, false);
  room.setPlayerInput('m1', 0, 0, false, false);

  const events = room.drainEvents();
  const firstSlash = events.find((e) => e.type === 'slash');
  const mageShoot = events.find((e) => e.type === 'shoot' && e.playerId === 'm1');
  assert.ok(firstSlash && firstSlash.type === 'slash');
  assert.equal(firstSlash.playerId, 'r1');
  assert.equal(firstSlash.classId, 'rogue');
  assert.equal(firstSlash.handIndex, 0);
  assert.ok(mageShoot && mageShoot.type === 'shoot');

  let secondSlashHand: number | undefined;
  let secondSlashClass: string | undefined;
  for (let i = 0; i < 4; i++) {
    room.step(1 / 30);
    const next = room.drainEvents().find((e) => e.type === 'slash' && e.playerId === 'r1');
    if (next && next.type === 'slash') {
      secondSlashHand = next.handIndex;
      secondSlashClass = next.classId;
      break;
    }
  }
  assert.equal(secondSlashHand, 1);
  assert.equal(secondSlashClass, 'rogue');
});

test('CoopRoom caps mid-run joiner HP to per-class maxHpCap when bonusMaxHp is active', () => {
  const room = new CoopRoom('HCAP');
  const roomAny = room as unknown as { bonusMaxHp: number };
  roomAny.bonusMaxHp = 8;

  const mage = room.addPlayer('m1', 'Merlin', 'mage')!;
  const archer = room.addPlayer('a1', 'Robin', 'archer')!;
  const rogue = room.addPlayer('r1', 'Shade', 'rogue')!;
  const knight = room.addPlayer('k1', 'Arthur', 'knight')!;

  assert.equal(mage.maxHp, 8);
  assert.equal(mage.hp, 8);
  assert.equal(archer.maxHp, 10);
  assert.equal(archer.hp, 10);
  assert.equal(rogue.maxHp, 12);
  assert.equal(rogue.hp, 12);
  assert.equal(knight.maxHp, 16);
  assert.equal(knight.hp, 16);
});

test('CoopRoom clears pendingSlashes, dashTimer, and input buffers across chamber doors', () => {
  const room = new CoopRoom('DCLR');
  const rogue = room.addPlayer('r1', 'Shade', 'rogue')!;

  const roomAny = room as unknown as {
    wave: number;
    pendingSpawns: unknown[];
    enemies: unknown[];
    waveClearDelay: number;
    players: Map<
      string,
      {
        dashTimer: number;
        dashDirX: number;
        dashDirY: number;
        dashBuffer: number;
        slashBuffer: number;
        pendingSlashes: unknown[];
      }
    >;
  };

  roomAny.wave = 2;
  roomAny.pendingSpawns = [];
  roomAny.enemies = [];
  roomAny.waveClearDelay = 1.2;
  room.step(1 / 30);

  const openSnap = room.getSnapshot();
  assert.equal(openSnap.doorsOpen, true);

  // Queue a Rogue attack (leaves a pending second dagger slash) and dash state right as entering the door
  const pState = roomAny.players.get('r1')!;
  pState.dashTimer = 0.12;
  pState.dashDirX = 1;
  pState.dashDirY = 0;
  pState.dashBuffer = 0.1;
  pState.slashBuffer = 0.1;
  pState.pendingSlashes.push({
    timer: 0.05,
    angleOffset: 0.2,
    color: '#38b6d6',
    damage: 12,
    handIndex: 1,
  });

  const chosen = usePlainDoor(room);
  rogue.x = chosen.triggerX;
  rogue.y = chosen.triggerY;
  room.drainEvents();
  room.step(1 / 30);

  assert.equal(pState.dashTimer, 0);
  assert.equal(pState.dashDirX, 0);
  assert.equal(pState.dashDirY, 0);
  assert.equal(pState.dashBuffer, 0);
  assert.equal(pState.slashBuffer, 0);
  assert.equal(pState.pendingSlashes.length, 0);

  // Stepping forward in the new room must not fire the stale second slash
  room.drainEvents();
  for (let i = 0; i < 4; i++) {
    room.step(1 / 30);
  }
  const staleSlashes = room.drainEvents().filter((e) => e.type === 'slash');
  assert.equal(staleSlashes.length, 0);
});

test('CoopRoom isolates temporary power-up buffs to grabbing player, emits pickup/expire events, and syncs enemy status flags', () => {
  const room = new CoopRoom('PWRU');
  const p1 = room.addPlayer('p1', 'Alice', 'knight')!;
  const p2 = room.addPlayer('p2', 'Bob', 'archer')!;
  p1.x = 120;
  p1.y = 100;
  p2.x = 200;
  p2.y = 100;

  const roomAny = room as unknown as {
    pickups: Array<{
      id: number;
      kind: 'powerup';
      powerUpId: 'fury' | 'frost';
      x: number;
      y: number;
      vx: number;
      vy: number;
      value: number;
      life: number;
      phase: number;
    }>;
    spawnEnemy: (kind: 'slime', x?: number, y?: number) => void;
    enemies: Array<{
      id: number;
      kind: string;
      x: number;
      y: number;
      hp: number;
      burnTimer: number;
      burnTickTimer: number;
      burnTickDamage: number;
      slowTimer: number;
      slowFactor: number;
    }>;
    players: Map<
      string,
      {
        activePowerUp: { id: 'fury' | 'frost'; remaining: number; duration: number } | null;
      }
    >;
  };

  roomAny.pickups.push({
    id: 5001,
    kind: 'powerup',
    powerUpId: 'frost',
    x: p1.x,
    y: p1.y,
    vx: 0,
    vy: 0,
    value: 1,
    life: 12,
    phase: 0,
  });

  room.drainEvents();
  room.step(1 / 30);

  const pickupEvents = room.drainEvents();
  const picked = pickupEvents.find((e) => e.type === 'powerup_pickup');
  assert.ok(picked && picked.type === 'powerup_pickup');
  assert.equal(picked.playerId, 'p1');
  assert.equal(picked.powerUpId, 'frost');

  const snapAfterGrab = room.getSnapshot();
  const s1 = snapAfterGrab.players.find((p) => p.id === 'p1')!;
  const s2 = snapAfterGrab.players.find((p) => p.id === 'p2')!;
  assert.equal(s1.activePowerUp?.id, 'frost');
  assert.equal(s2.activePowerUp, null, 'Teammate must NOT receive another player pickup buff');

  // Verify burning & chilled snapshot flags propagate from enemy state
  roomAny.spawnEnemy('slime', 140, 100);
  const slime = roomAny.enemies.find((e) => e.kind === 'slime')!;
  slime.burnTimer = 2.0;
  slime.burnTickTimer = 0.5;
  slime.burnTickDamage = 4;
  slime.slowTimer = 1.5;
  slime.slowFactor = 0.55;
  const statusSnap = room.getSnapshot();
  const snapSlime = statusSnap.enemies.find((e) => e.id === slime.id)!;
  assert.equal(snapSlime.burning, true);
  assert.equal(snapSlime.chilled, true);

  // Verify expiry emits powerup_expire and clears activePowerUp
  const p1State = roomAny.players.get('p1')!;
  p1State.activePowerUp!.remaining = 0.01;
  room.drainEvents();
  room.step(1 / 30);
  const expireEv = room.drainEvents().find((e) => e.type === 'powerup_expire');
  assert.ok(expireEv && expireEv.type === 'powerup_expire');
  assert.equal(expireEv.playerId, 'p1');
  assert.equal(expireEv.powerUpId, 'frost');
  assert.equal(room.getSnapshot().players.find((p) => p.id === 'p1')!.activePowerUp, null);

  // Verify restartRun clears activePowerUp on players
  p1State.activePowerUp = { id: 'fury', remaining: 8, duration: 9.5 };
  room.restartRun();
  assert.equal(room.getSnapshot().players.find((p) => p.id === 'p1')!.activePowerUp, null);
});

test('CoopRoom versions layout changes and omits static geometry in delta snapshots', () => {
  const room = new CoopRoom('DELT');
  const p1 = room.addPlayer('p1', 'Scout', 'rogue')!;

  const v0 = room.getLayoutVersion();
  const full0 = room.getSnapshot(true);
  assert.equal(full0.layoutVersion, v0);
  assert.ok(Array.isArray(full0.pillars));
  assert.ok(Array.isArray(full0.spikes));
  assert.ok(Array.isArray(full0.carvedWalls));
  assert.ok(Array.isArray(full0.doors));

  const delta0 = room.getSnapshot(false);
  assert.equal(delta0.layoutVersion, v0);
  assert.equal('pillars' in delta0, false);
  assert.equal('spikes' in delta0, false);
  assert.equal('carvedWalls' in delta0, false);
  assert.equal('doors' in delta0, false);

  // Restarting run builds a new chamber layout and bumps layoutVersion
  room.restartRun();
  const vAfterRestart = room.getLayoutVersion();
  assert.ok(vAfterRestart > v0, 'Expected restartRun to increment layoutVersion');

  // Opening chamber doors updates doors geometry and bumps layoutVersion
  const roomAny = room as unknown as {
    wave: number;
    pendingSpawns: unknown[];
    enemies: unknown[];
    waveClearDelay: number;
    applyWaveLayout: () => void;
  };
  roomAny.applyWaveLayout();
  const vAfterShift = room.getLayoutVersion();
  assert.ok(vAfterShift > vAfterRestart, 'Expected applyWaveLayout to increment layoutVersion');

  roomAny.wave = 2;
  roomAny.pendingSpawns = [];
  roomAny.enemies = [];
  roomAny.waveClearDelay = 1.2;
  room.step(1 / 30);
  const vAfterDoors = room.getLayoutVersion();
  assert.ok(vAfterDoors > vAfterShift, 'Expected openChamberDoors to increment layoutVersion');

  const openSnap = room.getSnapshot(true);
  assert.equal(openSnap.doorsOpen, true);
  assert.equal(openSnap.layoutVersion, vAfterDoors);

  // Entering a door transitions chamber and bumps layoutVersion again
  const chosen = usePlainDoor(room);
  p1.x = chosen.triggerX;
  p1.y = chosen.triggerY;
  room.step(1 / 30);
  assert.ok(room.getLayoutVersion() > vAfterDoors, 'Expected chamber entry to increment layoutVersion');
});

test('CoopRoom assigns unique numeric IDs to projectiles in snapshots', () => {
  const room = new CoopRoom('PRID');
  room.addPlayer('m1', 'Merlin', 'mage');
  room.addPlayer('a1', 'Robin', 'archer');

  room.setPlayerInput('m1', 1, 0, true, false);
  room.setPlayerInput('a1', -1, 0, true, false);
  room.step(1 / 30);
  room.setPlayerInput('m1', 0, 0, false, false);
  room.setPlayerInput('a1', 0, 0, false, false);

  const snap = room.getSnapshot();
  assert.ok(snap.projectiles.length >= 2, 'Expected both mage and archer projectiles');
  const ids = snap.projectiles.map((p) => p.id);
  for (const id of ids) {
    assert.equal(typeof id, 'number');
    assert.ok(Number.isFinite(id));
  }
  assert.equal(new Set(ids).size, ids.length, 'Expected unique projectile IDs');
});

test('CoopRoom individual upgrade mode deals exclusive cards, has no auto-pick timer, and applies upgrades per player', () => {
  const room = new CoopRoom('LOCAL', { upgradeMode: 'individual' });
  const p1 = room.addPlayer('local_0', 'P1', 'knight')!;
  const p2 = room.addPlayer('local_1', 'P2', 'archer')!;
  p1.x = 120;
  p1.y = 100;
  p2.x = 220;
  p2.y = 100;

  const roomAny = room as unknown as {
    pickups: Array<{
      id: number;
      kind: 'xp';
      x: number;
      y: number;
      vx: number;
      vy: number;
      value: number;
      life: number;
      phase: number;
    }>;
  };
  roomAny.pickups.push({
    id: 9001,
    kind: 'xp',
    x: p1.x,
    y: p1.y,
    vx: 0,
    vy: 0,
    value: 100,
    life: 10,
    phase: 0,
  });

  room.drainEvents();
  room.step(1 / 30);
  assert.equal(room.isUpgradePending(), true);

  const states = room.getIndividualUpgradeStates();
  assert.equal(states.length, 2);
  const p1Ids = states[0].choices.map((c) => c.id);
  const p2Ids = states[1].choices.map((c) => c.id);
  assert.equal(p1Ids.length, 3);
  assert.equal(p2Ids.length, 3);
  assert.equal(p1Ids.filter((id) => p2Ids.includes(id)).length, 0, 'Expected exclusive upgrade cards per player');

  // Verify no 10-second auto-pick in individual mode
  for (let i = 0; i < 400; i++) {
    room.step(0.05);
  }
  assert.equal(room.isUpgradePending(), true, 'Individual mode must wait for every player');

  // Lock P1, unlock P1, re-lock P1 -> still waiting for P2
  assert.equal(room.lockIndividualUpgrade('local_0', 0), false);
  room.unlockIndividualUpgrade('local_0');
  assert.equal(room.getIndividualUpgradeStates()[0].lockedIndex, null);
  assert.equal(room.lockIndividualUpgrade('local_0', 1), false);
  assert.equal(room.isUpgradePending(), true);

  // Lock P2 -> finalizes both simultaneously into independent upgrade maps
  const p1Pick = states[0].choices[1].id;
  const p2Pick = states[1].choices[2].id;
  assert.equal(room.lockIndividualUpgrade('local_1', 2), true);
  assert.equal(room.isUpgradePending(), false);

  const snap = room.getSnapshot();
  const np1 = snap.players.find((pl) => pl.id === 'local_0')!;
  const np2 = snap.players.find((pl) => pl.id === 'local_1')!;
  assert.equal(np1.activeUpgrades?.[p1Pick], 1);
  assert.equal(np1.activeUpgrades?.[p2Pick] ?? 0, 0);
  assert.equal(np2.activeUpgrades?.[p2Pick], 1);
  assert.equal(np2.activeUpgrades?.[p1Pick] ?? 0, 0);
});

test('localInput defaults use Arrows+A/S for P1 and Numpad+K/L for P2 with conflict detection', () => {
  const defaults = createDefaultLocalControlSettings();
  assert.equal(defaults.kb1.up, 'ArrowUp');
  assert.equal(defaults.kb1.down, 'ArrowDown');
  assert.equal(defaults.kb1.left, 'ArrowLeft');
  assert.equal(defaults.kb1.right, 'ArrowRight');
  assert.equal(defaults.kb1.attack, 'KeyA');
  assert.equal(defaults.kb1.dash, 'KeyS');

  assert.equal(defaults.kb2.up, 'Numpad8');
  assert.equal(defaults.kb2.down, 'Numpad5');
  assert.equal(defaults.kb2.left, 'Numpad4');
  assert.equal(defaults.kb2.right, 'Numpad6');
  assert.equal(defaults.kb2.attack, 'KeyK');
  assert.equal(defaults.kb2.dash, 'KeyL');

  assert.equal(findKeyboardConflicts(defaults).length, 0);

  const clashing = createDefaultLocalControlSettings();
  clashing.kb2.attack = 'KeyA';
  const conflicts = findKeyboardConflicts(clashing);
  assert.equal(conflicts.length, 1);
  assert.equal(conflicts[0].code, 'KeyA');

  assert.equal(formatKeyCode('Numpad8'), 'NUM 8');
  assert.equal(formatKeyCode('ArrowLeft'), 'LEFT');
  assert.equal(formatPadButton(0), 'A / X');
  assert.equal(formatPadButton(9), 'START');
});

test('CoopRoom shares teamCombo across players, emits tier/break cues, and resets on damage', () => {
  const room = new CoopRoom('COMBO');
  const p1 = room.addPlayer('p1', 'Hero1', 'knight')!;
  const p2 = room.addPlayer('p2', 'Hero2', 'archer')!;
  room.drainEvents();

  const roomAny = room as unknown as {
    damageEnemy: (
      e: {
        hp: number;
        maxHp: number;
        dyingTimer: number;
        flashTimer: number;
        knockX: number;
        knockY: number;
        x: number;
        y: number;
        kind: string;
        bossMidDropDone?: boolean;
      },
      amount: number,
      kx: number,
      ky: number,
      attacker?: typeof p1
    ) => boolean;
    damagePlayer: (p: typeof p1, amount: number, fromX: number, fromY: number) => void;
    enemies: Array<{
      id: number;
      hp: number;
      maxHp: number;
      dyingTimer: number;
      flashTimer: number;
      knockX: number;
      knockY: number;
      x: number;
      y: number;
      kind: string;
      xp?: number;
      coins?: number;
      score?: number;
    }>;
  };

  // Step until wave 1 spawns durable enemies
  for (let i = 0; i < 120 && roomAny.enemies.length < 2; i++) {
    room.step(1 / 30);
  }
  const target = roomAny.enemies[0];
  assert.ok(target);
  target.hp = 500;
  target.maxHp = 500;
  target.dyingTimer = 0;

  // Alternate hits between p1 and p2 -> shared teamCombo reaches 5 (WARM tier)
  room.drainEvents();
  roomAny.damageEnemy(target, 5, 0, 0, p1);
  roomAny.damageEnemy(target, 5, 0, 0, p2);
  roomAny.damageEnemy(target, 5, 0, 0, p1);
  roomAny.damageEnemy(target, 5, 0, 0, p2);
  roomAny.damageEnemy(target, 5, 0, 0, p1);

  let snap = room.getSnapshot();
  assert.equal(snap.teamCombo, 5);
  assert.equal(snap.teamMaxCombo, 5);
  const tierEv = room.drainEvents().find((e) => e.type === 'combo_tier');
  assert.ok(tierEv);
  assert.equal(tierEv.type === 'combo_tier' ? tierEv.label : '', 'WARM');

  // Killing blow adds +2 (1 hit + 1 kill bonus)
  target.hp = 1;
  roomAny.damageEnemy(target, 10, 0, 0, p2);
  snap = room.getSnapshot();
  assert.equal(snap.teamCombo, 7);
  assert.equal(snap.teamMaxCombo, 7);

  // Passive damage (no attacker) on a hit does NOT add combo
  const target2 = roomAny.enemies.find((e) => e.id !== target.id && e.dyingTimer <= 0);
  if (target2) {
    target2.hp = 100;
    target2.maxHp = 100;
    roomAny.damageEnemy(target2, 5, 0, 0, undefined);
    assert.equal(room.getSnapshot().teamCombo, 7);
  }

  // Any player taking damage resets shared teamCombo and emits combo_break
  room.drainEvents();
  p2.invulnTimer = 0;
  roomAny.damagePlayer(p2, 1, p2.x + 10, p2.y);
  snap = room.getSnapshot();
  assert.equal(snap.teamCombo, 0);
  assert.equal(snap.teamMaxCombo, 7);
  const breakEv = room.drainEvents().find((e) => e.type === 'combo_break');
  assert.ok(breakEv);
  assert.equal(breakEv.type === 'combo_break' ? breakEv.broken : 0, 7);
});

test('CoopRoom tracks per-player attackStep independently for 3-hit finishers', () => {
  const room = new CoopRoom('FIN');
  room.addPlayer('k1', 'Knight', 'knight');
  room.addPlayer('a1', 'Archer', 'archer');
  room.drainEvents();

  const waitAndAttack = (id: string) => {
    const collected: Array<{ type: string; playerId?: string; finisher?: boolean }> = [];
    for (let i = 0; i < 30; i++) {
      room.setPlayerInput(id, 1, 0, true, false);
      room.step(1 / 30);
      const evs = room.drainEvents();
      for (const ev of evs) {
        if ((ev.type === 'slash' || ev.type === 'shoot') && ev.playerId === id) {
          collected.push(ev);
        }
      }
      if (collected.length > 0) {
        room.setPlayerInput(id, 1, 0, false, false);
        break;
      }
    }
    return collected[0];
  };

  // Knight executes 2 hits -> attackStep should be primed at 2 without affecting Archer
  const kHit1 = waitAndAttack('k1');
  const kHit2 = waitAndAttack('k1');
  assert.equal(kHit1?.type, 'slash');
  assert.equal(kHit2?.type, 'slash');
  assert.equal(kHit1?.finisher ?? false, false);
  assert.equal(kHit2?.finisher ?? false, false);

  const primedSnap = room.getSnapshot();
  assert.equal(primedSnap.players.find((p) => p.id === 'k1')?.attackStep, 2);
  assert.equal(primedSnap.players.find((p) => p.id === 'a1')?.attackStep ?? 0, 0);

  // Archer's first shot is NOT a finisher (independent rhythm)
  const aHit1 = waitAndAttack('a1');
  assert.equal(aHit1?.type, 'shoot');
  assert.equal(aHit1?.finisher ?? false, false);

  // Knight's 3rd strike IS a finisher
  const kHit3 = waitAndAttack('k1');
  assert.equal(kHit3?.type, 'slash');
  assert.equal(kHit3?.finisher, true);
});

test('localInput defaults assign Aim-Lock to D (P1), J (P2), and LB/L1 (gamepad) with conflict detection', () => {
  const defaults = createDefaultLocalControlSettings();
  assert.equal(defaults.kb1.aim, 'KeyD');
  assert.equal(defaults.kb2.aim, 'KeyJ');
  assert.equal(defaults.pad.pad0.aim, 4);
  assert.equal(formatPadButton(defaults.pad.pad0.aim), 'LB / L1');
  assert.equal(findKeyboardConflicts(defaults).length, 0);

  const clashing = createDefaultLocalControlSettings();
  clashing.kb2.aim = 'KeyD';
  const conflicts = findKeyboardConflicts(clashing);
  assert.equal(conflicts.length, 1);
  assert.equal(conflicts[0].action, 'aim');
});

test('CoopRoom Aim button plants feet so directional input rotates facing in place without walking', () => {
  const room = new CoopRoom('AIM');
  room.addPlayer('a1', 'Archer', 'archer');
  room.drainEvents();

  // Face right first
  room.setPlayerInput('a1', 1, 0, false, false, false);
  room.step(1 / 30);
  const startSnap = room.getSnapshot().players[0];
  assert.equal(startSnap.facing, 'right');
  assert.ok(Math.abs(startSnap.facingAngle) < 0.05);
  assert.equal(startSnap.aimLock ?? false, false);

  // Hold Aim while pressing left -> stays in place (x unchanged), rotates aim left, moving is false
  const startX = startSnap.x;
  const startY = startSnap.y;
  room.setPlayerInput('a1', -1, 0, false, false, true);
  for (let i = 0; i < 6; i++) {
    room.step(1 / 30);
  }
  const aimedSnap = room.getSnapshot().players[0];
  assert.equal(aimedSnap.x, startX);
  assert.equal(aimedSnap.y, startY);
  assert.equal(aimedSnap.facing, 'left');
  assert.ok(Math.abs(Math.abs(aimedSnap.facingAngle) - Math.PI) < 0.05);
  assert.equal(aimedSnap.moving, false);
  assert.equal(aimedSnap.aimLock, true);

  // Attack while holding Aim facing left -> fires left (angle ~PI) without walking
  room.drainEvents();
  room.setPlayerInput('a1', -1, 0, true, false, true);
  room.step(1 / 30);
  const arrowProj = room.getSnapshot().projectiles.find((pr) => pr.owner === 'player');
  assert.ok(arrowProj);
  assert.ok(Math.abs(Math.abs(arrowProj.angle) - Math.PI) < 0.1);
  assert.equal(room.getSnapshot().players[0].x, startX);

  // Dash while holding Aim pressing up -> dashes upward and faces up
  const beforeDashY = room.getSnapshot().players[0].y;
  room.setPlayerInput('a1', 0, -1, false, true, true);
  for (let i = 0; i < 4; i++) {
    room.step(1 / 30);
  }
  const afterDash = room.getSnapshot().players[0];
  assert.ok(afterDash.y < beforeDashY - 5);
  assert.equal(afterDash.facing, 'up');

  // Releasing Aim resumes normal walking with movement
  const xBeforeRelease = afterDash.x;
  room.setPlayerInput('a1', -1, 0, false, false, false);
  for (let i = 0; i < 4; i++) {
    room.step(1 / 30);
  }
  const releasedSnap = room.getSnapshot().players[0];
  assert.ok(releasedSnap.x < xBeforeRelease);
  assert.equal(releasedSnap.facing, 'left');
  assert.equal(releasedSnap.aimLock ?? false, false);
});

test('CoopRoom.addPlayer honors preferredSlot when unused and falls back on collision or invalid slot', () => {
  const room = new CoopRoom('SLOTS', { upgradeMode: 'individual' });
  const p2 = room.addPlayer('local_0', 'P2', 'rogue', 1);
  const p3 = room.addPlayer('local_1', 'P3', 'mage', 2);
  assert.equal(p2?.slot, 1);
  assert.equal(p3?.slot, 2);

  // Duplicate preferredSlot falls back to first open slot (0)
  const fallbackDup = room.addPlayer('local_2', 'P1', 'knight', 1);
  assert.equal(fallbackDup?.slot, 0);

  // Out-of-range preferredSlot falls back to remaining open slot (3)
  const fallbackInvalid = room.addPlayer('local_3', 'P4', 'archer', 9);
  assert.equal(fallbackInvalid?.slot, 3);

  const slots = room.getSnapshot().players.map((p) => `${p.slot}:${p.name}`);
  assert.deepEqual(slots, ['0:P1', '1:P2', '2:P3', '3:P4']);
});

test('CoopRoom enters Merchant room without advancing wave, supports purchase/denied/reroll/shrine curses', () => {
  const room = new CoopRoom('SHOP');
  const p1 = room.addPlayer('p1', 'Alice', 'knight')!;
  const p2 = room.addPlayer('p2', 'Bob', 'archer')!;

  const roomAny = room as unknown as {
    wave: number;
    stats: { coins: number };
    enterChamberDoor: (door: {
      id: number;
      side: 'north';
      x: number;
      y: number;
      w: number;
      h: number;
      triggerX: number;
      triggerY: number;
      targetBiome: 'crypt';
      targetShape: 'octagon';
      isBossDoor: boolean;
      isMerchantDoor: boolean;
    }) => void;
    pedestals: Array<{
      id: number;
      kind: string;
      x: number;
      y: number;
      cost: number;
      purchased: boolean;
      progress: number;
      curseId?: string;
    }>;
  };

  roomAny.wave = 2;
  roomAny.stats.coins = 5; // too poor to buy upgrade
  roomAny.enterChamberDoor({
    id: 1,
    side: 'north',
    x: 146,
    y: 16,
    w: 28,
    h: 16,
    triggerX: 160,
    triggerY: 36,
    targetBiome: 'crypt',
    targetShape: 'octagon',
    isBossDoor: false,
    isMerchantDoor: true,
  });

  const shopSnap = room.getSnapshot();
  assert.equal(shopSnap.inMerchantRoom, true);
  assert.equal(shopSnap.wave, 2, 'Merchant room must not advance wave number');
  assert.equal(shopSnap.doorsOpen, true);
  assert.equal(shopSnap.pedestals?.length, 4);

  // Move onto upgrade pedestal with low gold -> denied event
  const upg = roomAny.pedestals[0];
  p1.x = upg.x;
  p1.y = upg.y;
  p2.x = 260;
  p2.y = 140;
  room.drainEvents();
  for (let i = 0; i < 20; i++) room.step(1 / 30);
  assert.ok(room.drainEvents().some((e) => e.type === 'pedestal_denied'));
  assert.equal(upg.purchased, false);

  // Fund team gold and buy upgrade -> remaining upgrade price escalates immediately
  roomAny.stats.coins = 200;
  const firstUpgCost = upg.cost;
  const secondUpg = roomAny.pedestals[1];
  for (let i = 0; i < 20; i++) room.step(1 / 30);
  assert.ok(room.drainEvents().some((e) => e.type === 'purchase'));
  assert.equal(upg.purchased, true);
  assert.equal(roomAny.stats.coins, 200 - firstUpgCost);
  assert.ok(secondUpg.cost > firstUpgCost, 'Remaining upgrade pedestal should cost more after a buy');
  const escalatedCost = secondUpg.cost;

  // Trigger restock pedestal -> restocked upgrades preserve escalated cost
  const reroll = roomAny.pedestals[2];
  const prevId = upg.id;
  p1.x = reroll.x;
  p1.y = reroll.y;
  for (let i = 0; i < 20; i++) room.step(1 / 30);
  assert.notEqual(roomAny.pedestals[0].id, prevId, 'Restock should refresh pedestal IDs');
  assert.equal(roomAny.pedestals[0].cost, escalatedCost, 'Restock should keep escalated price within visit');

  // Force blood_pact shrine and verify maxHp decreases by 2 (min 2)
  const shrine = roomAny.pedestals[3];
  shrine.kind = 'shrine';
  shrine.curseId = 'blood_pact';
  shrine.purchased = false;
  shrine.progress = 0;
  const maxBefore = p1.maxHp;
  p1.x = shrine.x;
  p1.y = shrine.y;
  room.drainEvents();
  for (let i = 0; i < 20; i++) room.step(1 / 30);
  const shrineEvents = room.drainEvents();
  assert.ok(shrineEvents.some((e) => e.type === 'shrine_accept' && e.curseId === 'blood_pact'));
  assert.equal(p1.maxHp, Math.max(2, maxBefore - 2));
  assert.ok(room.getSnapshot().activeCurses?.includes('blood_pact'));
});

test('CoopRoom individual mode discounts shop upgrades, labels 1 HERO, and grants upgrade to buyer only', () => {
  const shared = new CoopRoom('SHRD', { upgradeMode: 'shared' });
  const indiv = new CoopRoom('INDV', { upgradeMode: 'individual' });
  const p1 = indiv.addPlayer('p1', 'Alice', 'knight')!;
  const p2 = indiv.addPlayer('p2', 'Bob', 'archer')!;
  shared.addPlayer('s1', 'Alice', 'knight');

  const merchantDoor = {
    id: 1,
    side: 'north' as const,
    x: 146,
    y: 16,
    w: 28,
    h: 16,
    triggerX: 160,
    triggerY: 36,
    targetBiome: 'crypt' as const,
    targetShape: 'octagon' as const,
    isBossDoor: false,
    isMerchantDoor: true,
  };

  type ShopRoom = {
    wave: number;
    stats: { coins: number };
    enterChamberDoor: (door: typeof merchantDoor) => void;
    pedestals: Array<{
      id: number;
      kind: string;
      x: number;
      y: number;
      cost: number;
      purchased: boolean;
      upgradeId?: string;
      subLabel: string;
    }>;
  };
  const sharedAny = shared as unknown as ShopRoom;
  const indivAny = indiv as unknown as ShopRoom;

  sharedAny.wave = 3;
  indivAny.wave = 3;
  sharedAny.enterChamberDoor(merchantDoor);
  indivAny.enterChamberDoor(merchantDoor);

  const sharedCost = sharedAny.pedestals[0].cost;
  const indivCost = indivAny.pedestals[0].cost;
  assert.ok(indivCost < sharedCost, 'Individual mode upgrades should be cheaper than shared upgrades');
  assert.equal(indivAny.pedestals[0].subLabel, '1 HERO');

  indivAny.stats.coins = 100;
  const boughtId = indivAny.pedestals[0].upgradeId!;
  p1.x = indivAny.pedestals[0].x;
  p1.y = indivAny.pedestals[0].y;
  p2.x = 260;
  p2.y = 140;
  for (let i = 0; i < 20; i++) indiv.step(1 / 30);

  assert.equal(indivAny.pedestals[0].purchased, true);
  assert.equal(p1.upgrades[boughtId as keyof typeof p1.upgrades] ?? 0, 1);
  assert.equal(p2.upgrades[boughtId as keyof typeof p2.upgrades] ?? 0, 0);
  assert.ok(indivAny.pedestals[1].cost > indivCost);
});

test('CoopRoom Combo Guard preserves team combo on hit and synergies emit shatter/frost_nova', () => {
  const room = new CoopRoom('SYNR');
  const p1 = room.addPlayer('p1', 'Alice', 'knight')!;
  const roomAny = room as unknown as {
    teamCombo: number;
    players: Map<string, { comboGuardCharges: number; invulnTimer: number; upgrades: Record<string, number> }>;
    damagePlayer: (p: unknown, amount: number, fromX: number, fromY: number) => void;
    enemies: Array<{
      id: number;
      kind: 'slime';
      x: number;
      y: number;
      radius: number;
      hp: number;
      maxHp: number;
      dyingTimer: number;
      slowTimer: number;
      slowFactor: number;
      burnTimer: number;
      burnTickTimer: number;
      burnTickDamage: number;
      flashTimer: number;
      knockX: number;
      knockY: number;
      score: number;
      xp: number;
      coins: number;
      damage: number;
      speed: number;
      state: 'idle';
      stateTimer: number;
      cooldown: number;
      hopPhase: number;
      aimX: number;
      aimY: number;
      facingLeft: boolean;
      slashHitIds: number;
      lavaBurnTimer: number;
    }>;
    triggerChainLightning: (source: unknown, damage: number, attacker: unknown) => void;
    stats: { upgrades: Record<string, number> };
  };

  // Combo Guard test
  const sp = roomAny.players.get('p1')!;
  sp.comboGuardCharges = 1;
  sp.invulnTimer = 0;
  roomAny.teamCombo = 12;
  room.drainEvents();
  roomAny.damagePlayer(sp, 1, p1.x + 10, p1.y);
  assert.equal(roomAny.teamCombo, 12, 'Combo Guard should preserve team combo');
  assert.equal(sp.comboGuardCharges, 0);
  assert.ok(room.drainEvents().some((e) => e.type === 'combo_guard'));

  // Shatter & Frost Nova synergy test
  roomAny.stats.upgrades = { frost_nova: 1, chain_lightning: 1 };
  roomAny.enemies = [
    {
      id: 901,
      kind: 'slime',
      x: 150,
      y: 90,
      radius: 6,
      hp: 50,
      maxHp: 50,
      dyingTimer: 0,
      slowTimer: 0,
      slowFactor: 1,
      burnTimer: 0,
      burnTickTimer: 0,
      burnTickDamage: 0,
      flashTimer: 0,
      knockX: 0,
      knockY: 0,
      score: 10,
      xp: 5,
      coins: 1,
      damage: 1,
      speed: 20,
      state: 'idle',
      stateTimer: 0,
      cooldown: 0,
      hopPhase: 0,
      aimX: 0,
      aimY: 0,
      facingLeft: false,
      slashHitIds: 0,
      lavaBurnTimer: 0,
    },
    {
      id: 902,
      kind: 'slime',
      x: 170,
      y: 90,
      radius: 6,
      hp: 5,
      maxHp: 20,
      dyingTimer: 0,
      slowTimer: 2,
      slowFactor: 0.6,
      burnTimer: 0,
      burnTickTimer: 0,
      burnTickDamage: 0,
      flashTimer: 0,
      knockX: 0,
      knockY: 0,
      score: 10,
      xp: 5,
      coins: 1,
      damage: 1,
      speed: 20,
      state: 'idle',
      stateTimer: 0,
      cooldown: 0,
      hopPhase: 0,
      aimX: 0,
      aimY: 0,
      facingLeft: false,
      slashHitIds: 0,
      lavaBurnTimer: 0,
    },
  ];
  room.drainEvents();
  roomAny.triggerChainLightning(roomAny.enemies[0], 10, sp);
  const events = room.drainEvents();
  assert.ok(events.some((e) => e.type === 'shatter'), 'Expected shatter event on chilled lightning target');
  assert.ok(events.some((e) => e.type === 'frost_nova'), 'Expected frost_nova event on chilled kill');
});

test('CoopRoom applies Run Modifiers (boss_rush and glass_cannon) and records modifier in snapshot', () => {
  const manager = new CoopRoomManager();
  assert.equal(manager.getRoom('NOPE'), undefined);
  assert.equal(manager.getRoomCount(), 0);
  const brRoom = manager.getOrCreateRoom('BR01', { modifier: 'boss_rush' });
  brRoom.addPlayer('h1', 'Host', 'knight');
  const brSnap = brRoom.getSnapshot();
  assert.equal(brSnap.modifier, 'boss_rush');
  assert.equal(brSnap.isBossWave, true);

  const gcRoom = new CoopRoom('GC01', { modifier: 'glass_cannon' });
  const gp = gcRoom.addPlayer('h1', 'Glass', 'knight')!;
  assert.equal(gp.maxHp, 5);
  assert.equal(gp.hp, 5);
  assert.equal(gcRoom.getSnapshot().modifier, 'glass_cannon');
});

test('CoopRoom Shieldbearer blocks frontal projectile hits and Volatile detonates after fuse', () => {
  const room = new CoopRoom('TACT');
  const p = room.addPlayer('p1', 'Archer', 'archer')!;
  p.x = 120;
  p.y = 90;
  p.invulnTimer = 0;

  const roomAny = room as unknown as {
    enemies: Array<Record<string, unknown>>;
    projectiles: Array<Record<string, unknown>>;
    updateEnemies: (dt: number) => void;
    updateProjectiles: (dt: number) => void;
  };

  roomAny.enemies = [
    {
      id: 701,
      kind: 'shieldbearer',
      x: 160,
      y: 90,
      radius: 6,
      hp: 60,
      maxHp: 60,
      dyingTimer: 0,
      slowTimer: 0,
      slowFactor: 1,
      burnTimer: 0,
      burnTickTimer: 0,
      burnTickDamage: 0,
      flashTimer: 0,
      knockX: 0,
      knockY: 0,
      score: 100,
      xp: 20,
      coins: 3,
      damage: 1,
      speed: 20,
      state: 'idle',
      stateTimer: 0,
      cooldown: 0,
      hopPhase: 0,
      aimX: -1,
      aimY: 0,
      facingLeft: true,
      shieldAngle: Math.PI,
      slashHitIds: 0,
      lavaBurnTimer: 0,
    },
  ];
  roomAny.projectiles = [
    {
      id: 801,
      x: 156,
      y: 90,
      vx: 160,
      vy: 0,
      owner: 'player',
      attackerId: p.id,
      damage: 10,
      knockSpeed: 40,
      style: 'arrow',
      life: 1,
      remainingPierces: 0,
      hitEnemyIds: new Set<number>(),
    },
  ];
  room.drainEvents();
  roomAny.updateProjectiles(1 / 60);
  const blockEvents = room.drainEvents();
  assert.ok(blockEvents.some((e) => e.type === 'shield_block'), 'Expected shield_block event on frontal hit');
  assert.ok((roomAny.enemies[0].hp as number) > 55, 'Expected frontal hit damage to be heavily reduced');

  roomAny.enemies = [
    {
      id: 702,
      kind: 'volatile',
      x: 128,
      y: 90,
      radius: 6,
      hp: 24,
      maxHp: 24,
      dyingTimer: 0,
      slowTimer: 0,
      slowFactor: 1,
      burnTimer: 0,
      burnTickTimer: 0,
      burnTickDamage: 0,
      flashTimer: 0,
      knockX: 0,
      knockY: 0,
      score: 95,
      xp: 22,
      coins: 2,
      damage: 2,
      speed: 38,
      state: 'chase',
      stateTimer: 0,
      cooldown: 0,
      hopPhase: 0,
      aimX: -1,
      aimY: 0,
      facingLeft: true,
      fuseTimer: 0,
      slashHitIds: 0,
      lavaBurnTimer: 0,
    },
  ];
  room.drainEvents();
  let blasted = false;
  for (let i = 0; i < Math.ceil(VOLATILE_FUSE_SECONDS * 30) + 10; i++) {
    roomAny.updateEnemies(1 / 30);
    if (room.drainEvents().some((e) => e.type === 'volatile_blast')) {
      blasted = true;
      break;
    }
  }
  assert.equal(blasted, true, 'Expected volatile_blast event after fuse expires');
});

test('CoopRoom skeletons throw returning boomerang bones that damage once per pass and emit bone_catch', () => {
  const room = new CoopRoom('BONE');
  const p = room.addPlayer('p1', 'Knight', 'knight')!;
  p.x = 120;
  p.y = 90;
  p.invulnTimer = 0;

  const roomAny = room as unknown as {
    pillars: unknown[];
    props: unknown[];
    enemies: Array<Record<string, unknown>>;
    projectiles: Array<Record<string, unknown>>;
    updateEnemies: (dt: number) => void;
    updateProjectiles: (dt: number) => void;
  };
  roomAny.pillars = [];
  roomAny.props = [];
  roomAny.projectiles = [];
  roomAny.enemies = [
    {
      id: 950,
      kind: 'skeleton',
      x: 190,
      y: 90,
      radius: 6,
      hp: 40,
      maxHp: 40,
      dyingTimer: 0,
      slowTimer: 0,
      slowFactor: 1,
      burnTimer: 0,
      burnTickTimer: 0,
      burnTickDamage: 0,
      flashTimer: 0,
      knockX: 0,
      knockY: 0,
      score: 50,
      xp: 15,
      coins: 2,
      damage: 1,
      speed: 0,
      state: 'telegraph',
      stateTimer: 0.01,
      cooldown: 0,
      hopPhase: 0,
      aimX: p.x,
      aimY: p.y,
      facingLeft: true,
      slashHitIds: 0,
      lavaBurnTimer: 0,
    },
  ];

  room.drainEvents();
  roomAny.updateEnemies(1 / 30);
  const throwEvents = room.drainEvents();
  assert.ok(throwEvents.some((e) => e.type === 'bone'), 'Expected bone throw event from skeleton');

  const boneProj = room.getSnapshot().projectiles.find((pr) => pr.style === 'bone');
  assert.ok(boneProj, 'Expected skeleton projectile style to be bone');
  assert.equal(boneProj.boomerangPhase, 'out');

  let sawReturn = false;
  let sawCatch = false;
  const startHp = p.hp;
  for (let i = 0; i < 160; i++) {
    roomAny.updateProjectiles(1 / 30);
    const snapProj = room.getSnapshot().projectiles.find((pr) => pr.id === boneProj.id);
    if (snapProj?.boomerangPhase === 'return') {
      sawReturn = true;
    }
    if (room.drainEvents().some((e) => e.type === 'bone_catch')) {
      sawCatch = true;
      break;
    }
  }
  assert.ok(p.hp < startHp, 'Expected thrown bone to damage player');
  assert.equal(sawReturn, true, 'Expected boomerang bone to enter return phase');
  assert.equal(sawCatch, true, 'Expected skeleton to catch returning boomerang bone');
});

test('CoopRoom outbound boomerang bone rebounds off a pillar and still returns to be caught', () => {
  const room = new CoopRoom('BNCE');
  const p = room.addPlayer('p1', 'Knight', 'knight')!;
  p.x = 110;
  p.y = 90;

  const roomAny = room as unknown as {
    pillars: Array<{ x: number; y: number; w: number; h: number }>;
    props: unknown[];
    enemies: Array<Record<string, unknown>>;
    projectiles: Array<Record<string, unknown>>;
    updateEnemies: (dt: number) => void;
    updateProjectiles: (dt: number) => void;
  };
  roomAny.pillars = [{ x: 156, y: 82, w: 16, h: 16 }];
  roomAny.props = [];
  roomAny.projectiles = [];
  roomAny.enemies = [
    {
      id: 951,
      kind: 'skeleton',
      x: 196,
      y: 90,
      radius: 6,
      hp: 40,
      maxHp: 40,
      dyingTimer: 0,
      slowTimer: 0,
      slowFactor: 1,
      burnTimer: 0,
      burnTickTimer: 0,
      burnTickDamage: 0,
      flashTimer: 0,
      knockX: 0,
      knockY: 0,
      score: 50,
      xp: 15,
      coins: 2,
      damage: 1,
      speed: 0,
      state: 'telegraph',
      stateTimer: 0.01,
      cooldown: 0,
      hopPhase: 0,
      aimX: p.x,
      aimY: p.y,
      facingLeft: true,
      slashHitIds: 0,
      lavaBurnTimer: 0,
    },
  ];

  room.drainEvents();
  roomAny.updateEnemies(1 / 30);
  const boneProj = room.getSnapshot().projectiles.find((pr) => pr.style === 'bone');
  assert.ok(boneProj, 'Expected bone projectile');

  let sawReturn = false;
  let sawCatch = false;
  for (let i = 0; i < 120; i++) {
    roomAny.updateProjectiles(1 / 30);
    const snapProj = room.getSnapshot().projectiles.find((pr) => pr.id === boneProj.id);
    if (snapProj?.boomerangPhase === 'return') {
      sawReturn = true;
    }
    if (room.drainEvents().some((e) => e.type === 'bone_catch')) {
      sawCatch = true;
      break;
    }
  }
  assert.equal(sawReturn, true, 'Expected outbound bone hitting pillar to rebound into return phase');
  assert.equal(sawCatch, true, 'Expected rebounding bone to return and be caught by the skeleton');
});



