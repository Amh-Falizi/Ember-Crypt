import test from 'node:test';
import assert from 'node:assert/strict';
import { type FoeLook, type FoePose, paintFoe } from './foeSprites';

const LOOKS: FoeLook[] = [
  'slime', 'miniSlime', 'volatile', 'skeleton', 'shieldbearer', 'bat', 'cinderToad', 'tombShade', 'sporecap',
  'rimeRam', 'gravebinder', 'cryptColossus', 'lanternWisp',
  'crypt_knight', 'magma_golem', 'bone_lich', 'frost_warden', 'briar_sovereign', 'ember_tyrant',
];

test('every enemy and boss really moves: walking and each part of an attack look different', () => {
  const inOrder: FoePose[] = ['idle0', 'idle1', 'windup', 'windup1', 'attack', 'attack1', 'recover'];
  for (const look of LOOKS) {
    const drawn = inOrder.map((pose) => JSON.stringify(paintFoe(look, pose)));
    assert.equal(new Set(drawn).size, inOrder.length, look);
    assert.notEqual(JSON.stringify(paintFoe(look, 'idle1')), JSON.stringify(paintFoe(look, 'idle3')), `${look} steps`);
  }
});
