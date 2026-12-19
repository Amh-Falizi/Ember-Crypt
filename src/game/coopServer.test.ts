import test from 'node:test';
import assert from 'node:assert/strict';
import { CoopRoom, CoopRoomManager } from './coopServer';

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
  assert.ok(first.spikes.length >= 2 && first.spikes.length <= 5);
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

