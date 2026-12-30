import test from 'node:test';
import assert from 'node:assert/strict';
import { writeScore } from './musicPlayer';
import { readChord, readNote, readSong, SONGS } from './songs';

test('notes and chords are read correctly', () => {
  assert.equal(readNote('A4'), 69);
  assert.equal(readNote('Bb3'), readNote('A#3'));
  assert.deepEqual(readChord('Dm'), [50, 53, 57, 62]);
  assert.deepEqual(readChord('G'), [43, 47, 50, 55]);
  assert.throws(() => readNote('H2'));
  assert.throws(() => readChord('Dsus'));
});

for (const [name, song] of Object.entries(SONGS)) {
  test(`${name}: every bar is complete and playable`, () => {
    const bars = readSong(song);
    assert.equal(bars.length % 4, 0);
    for (const { layers, melody } of bars) {
      for (const line of [...layers.lines, ...(layers.acid ?? [])]) assert.match(line, /^[0-9a-f.][0-9a-f.-]{15}$/);
      for (const line of layers.stabs ?? []) assert.match(line, /^[x.][x.-]{15}$/);
      for (const rhythm of [...Object.values(layers.drums ?? {}), ...Object.values(layers.fill ?? {})]) {
        assert.match(rhythm, /^[Xxo.]{16}$/);
      }
      for (const { midi } of melody) assert.ok(midi >= 52 && midi <= 84, `note ${midi} is out of range`);
    }
    // Dark on purpose: starts in minor, and major chords stay rare
    const isMinor = bars.map(({ chord }) => chord[1] - chord[0] === 3);
    assert.ok(isMinor[0] && isMinor.filter(Boolean).length / bars.length >= 0.7);
    const score = writeScore(song);
    assert.equal(score.steps.length, bars.length * 16);
    for (const cue of score.steps.flat()) {
      assert.ok(Number.isFinite(cue.rate) && cue.rate > 0.8 && cue.rate < 1.25);
      assert.ok(cue.gain > 0 && cue.gain < 3);
    }
  });
}
