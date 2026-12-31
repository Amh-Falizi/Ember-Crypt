import test from 'node:test';
import assert from 'node:assert/strict';
import { Rumble } from './rumble';

function withNavigator(value: object, run: () => void) {
  const before = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  Object.defineProperty(globalThis, 'navigator', { value, configurable: true });
  try {
    run();
  } finally {
    if (before) Object.defineProperty(globalThis, 'navigator', before);
    else delete (globalThis as any).navigator;
  }
}

test('shakes the right device, and a weak shake never cuts a strong one short', () => {
  const played: string[] = [];
  const pad = (name: string) => ({
    vibrationActuator: {
      playEffect: (_: string, { duration }: { duration: number }) => {
        played.push(`${name}:${duration}`);
        return Promise.resolve('complete');
      },
    },
  });
  withNavigator({ getGamepads: () => [pad('one'), pad('two')], vibrate: (ms: number) => played.push(`phone:${ms}`) }, () => {
    const rumble = new Rumble();
    assert.equal(rumble.play('pad1', 'heavy', 0), true);
    assert.equal(rumble.play('pad1', 'tap', 50), false);
    assert.equal(rumble.play('pad0', 'tap', 50), true);
    assert.equal(rumble.play('touch', 'hit', 50), true);
    assert.equal(rumble.play('touch', 'hurt', 60), true, 'a stronger one takes over');
    assert.equal(rumble.play('kb1', 'heavy', 0), false);
    rumble.enabled = false;
    assert.equal(rumble.play('touch', 'heavy', 9999), false);
  });
  assert.deepEqual(played, ['two:240', 'one:35', 'phone:60', 'phone:140']);
});

test('devices without a motor are left alone', () => {
  for (const nav of [{}, { getGamepads: () => [null] }, { getGamepads: () => [{ vibrationActuator: null }] }]) {
    withNavigator(nav, () => {
      const rumble = new Rumble();
      assert.equal(rumble.play('pad0', 'heavy', 0), false);
      assert.equal(rumble.play('touch', 'heavy', 0), false);
    });
  }
});
