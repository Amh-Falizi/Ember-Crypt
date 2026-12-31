import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SOLO_BINDINGS } from './localInput';
import { getGuideText, Guide, GUIDE_STEPS, GuideScene, GuideStepId, sanitizeGuideSeen } from './guide';

const FIGHT: GuideScene = {
  teachControls: true,
  doorsOpen: false,
  hasPedestal: false,
  hasCurse: false,
  moved: false,
  attacked: false,
  dashed: false,
  specialReady: false,
  bought: false,
};

function run(guide: Guide, seconds: number, scene: Partial<GuideScene> = {}): GuideStepId[] {
  const shown: GuideStepId[] = [];
  for (let t = 0; t < seconds; t += 0.05) {
    guide.tick(0.05, { ...FIGHT, ...scene });
    if (guide.step && shown.at(-1) !== guide.step) shown.push(guide.step);
  }
  return shown;
}

test('the guide teaches moving, attacking and dashing in turn', () => {
  const seen: GuideStepId[] = [];
  const guide = new Guide(seen);
  assert.deepEqual(run(guide, 3), ['move']);
  assert.deepEqual(run(guide, 0.2, { moved: true }), ['attack']);
  // Following a hint at once still leaves time to read it
  assert.deepEqual(run(guide, 1, { attacked: true }), ['attack']);
  assert.deepEqual(run(guide, 1), ['attack', 'dash']);
  assert.deepEqual(run(guide, 2, { dashed: true }), ['dash']);
  assert.equal(guide.step, null);
  assert.deepEqual(seen, ['move', 'attack', 'dash']);
});

test('hints for things the player already does are skipped, and ignored ones go away', () => {
  const guide = new Guide([]);
  assert.deepEqual(run(guide, 3, { moved: true, attacked: true, dashed: true }), ['move']);
  assert.deepEqual(run(new Guide([]), 60), ['move', 'attack', 'dash']);
});

test('a cleared room explains pedestals, curses and doors, in co-op too', () => {
  const room = { teachControls: false, doorsOpen: true, hasPedestal: true, hasCurse: true };
  const seen: GuideStepId[] = [];
  const guide = new Guide(seen);
  assert.deepEqual(run(guide, 3, { teachControls: false }), []);
  assert.deepEqual(run(guide, 40, room), ['pedestal', 'curse', 'door']);
  assert.deepEqual(run(guide, 40, room), []);
  // Rushing out of the room keeps the hint for the next one
  const rushed = new Guide([]);
  run(rushed, 0.5, room);
  run(rushed, 1, { teachControls: false });
  assert.deepEqual(run(rushed, 1, room), ['pedestal']);
});

test('the special move is explained once its meter is full', () => {
  const guide = new Guide(['move', 'attack', 'dash']);
  assert.deepEqual(run(guide, 5), []);
  assert.deepEqual(run(guide, 0.3, { specialReady: true }), ['special']);
  assert.deepEqual(run(guide, 1), []);
  assert.deepEqual(run(guide, 3, { specialReady: true }), ['special'], 'used before it could be read: shown again');
  assert.deepEqual(run(guide, 1), []);
  assert.ok(guide.step === null);
  assert.deepEqual(run(guide, 1, { specialReady: true }), []);
});

test('people who already played do not get the guide', () => {
  assert.deepEqual(sanitizeGuideSeen(undefined, true), GUIDE_STEPS);
  assert.deepEqual(sanitizeGuideSeen(undefined, false), []);
  assert.deepEqual(sanitizeGuideSeen(['dash', 'nope', 3], true), ['dash']);
});

test('hints name the right control for each kind of input', () => {
  const pad = { attack: 0, dash: 1, special: 3 };
  assert.match(getGuideText('attack', 'keys', pad, DEFAULT_SOLO_BINDINGS), /^SPACE/);
  assert.match(getGuideText('attack', 'touch', pad, DEFAULT_SOLO_BINDINGS), /^Tap A/);
  assert.notEqual(getGuideText('dash', 'pad', pad, DEFAULT_SOLO_BINDINGS), getGuideText('dash', 'pad', { ...pad, dash: 5 }, DEFAULT_SOLO_BINDINGS));
});
