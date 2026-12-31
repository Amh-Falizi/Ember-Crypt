import assert from 'node:assert/strict';
import test from 'node:test';
import {
  bindSoloKey,
  canBindSoloKey,
  DEFAULT_SOLO_BINDINGS,
  formatSoloMoveKeys,
  getSoloAction,
  getSoloKeyHelp,
  loadLocalControlSettings,
} from './localInput';

const KEYS = DEFAULT_SOLO_BINDINGS;

test('the usual solo keys all still work', () => {
  const expected = {
    up: ['KeyW', 'ArrowUp'],
    down: ['KeyS', 'ArrowDown'],
    left: ['KeyA', 'ArrowLeft'],
    right: ['KeyD', 'ArrowRight'],
    attack: ['Space', 'KeyZ', 'KeyJ'],
    dash: ['ShiftLeft', 'ShiftRight', 'KeyX', 'KeyK'],
    aim: ['KeyC', 'KeyL'],
    special: ['KeyV', 'KeyE', 'KeyI'],
  };
  for (const [action, codes] of Object.entries(expected)) {
    for (const code of codes) assert.equal(getSoloAction(code, KEYS), action, code);
  }
  assert.equal(getSoloAction('KeyQ', KEYS), null);
});

test('a chosen key beats a spare one, and picking a used key swaps the two', () => {
  const jAim = bindSoloKey(KEYS, 'aim', 'KeyJ');
  assert.equal(getSoloAction('KeyJ', jAim), 'aim');
  assert.equal(getSoloAction('KeyC', jAim), null);

  const swapped = bindSoloKey(KEYS, 'attack', 'KeyW');
  assert.equal(swapped.attack, 'KeyW');
  assert.equal(swapped.up, 'Space');
  assert.equal(new Set(Object.values(swapped)).size, 8);
  assert.deepEqual(bindSoloKey(KEYS, 'up', 'KeyW'), KEYS);
});

test('keys that pause or belong to the browser cannot be picked', () => {
  for (const code of ['', 'Escape', 'ControlLeft', 'AltRight', 'MetaLeft', 'F5', 'F12']) {
    assert.equal(canBindSoloKey(code), false, code);
  }
  for (const code of ['KeyF', 'Space', 'Enter', 'KeyM']) assert.equal(canBindSoloKey(code), true, code);
});

test('help texts name the chosen keys', () => {
  assert.deepEqual(getSoloKeyHelp(KEYS), {
    move: 'WASD/ARROWS',
    attack: 'SPACE/Z/J',
    dash: 'SHIFT/X/K',
    aim: 'C/L',
    special: 'V/E/I',
  });
  assert.equal(getSoloKeyHelp(bindSoloKey(KEYS, 'aim', 'KeyJ')).attack, 'SPACE/Z');
  const arrows = { ...KEYS, up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' };
  assert.equal(formatSoloMoveKeys(arrows), 'ARROWS');
  assert.equal(getSoloKeyHelp(arrows).move, 'ARROWS');
});

test('settings saved before solo keys existed load, and broken ones fall back', () => {
  const load = (saved: unknown) => {
    const store = { getItem: () => JSON.stringify(saved) };
    (globalThis as any).window = { localStorage: store };
    try {
      return loadLocalControlSettings();
    } finally {
      delete (globalThis as any).window;
    }
  };
  const old = load({ kb1: { attack: 'KeyQ' } });
  assert.deepEqual(old.solo, KEYS);
  assert.equal(old.kb1.attack, 'KeyQ');

  // Buttons chosen before the special move existed keep their place
  const { special: _solo, ...solo } = { ...KEYS, attack: 'KeyV' };
  const before = load({ solo, kb1: { attack: 'KeyF' }, pad: { pad0: { attack: 3, dash: 1, aim: 4, pause: 9 } } });
  assert.equal(before.solo.attack, 'KeyV');
  assert.equal(new Set(Object.values(before.solo)).size, 8);
  assert.equal(before.kb1.attack, 'KeyF');
  assert.equal(new Set([...Object.values(before.kb1), ...Object.values(before.kb2)]).size, 16);
  assert.equal(before.pad.pad0.attack, 3);
  assert.equal(new Set(Object.values(before.pad.pad0)).size, Object.values(before.pad.pad0).length);
  assert.equal(load({ solo: { ...KEYS, attack: 'KeyF' } }).solo.attack, 'KeyF');
  assert.deepEqual(load({ solo: { ...KEYS, attack: 'KeyW' } }).solo, KEYS);
  assert.deepEqual(load({ solo: { ...KEYS, attack: 'Escape' } }).solo, KEYS);
});
