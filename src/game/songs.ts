import type { MusicTrack } from './audio';

// ============================================================
// SONGS: every melody, chord and rhythm in the game, as text
// ============================================================
//
// The music is dark, heavy synth. It is never cheerful: home is always a minor
// chord, and beats are heavy instead of danceable.
//
// A bar has 16 steps. Melodies are "note:steps" with "-" for silence.
// Rhythms are 16 characters, one per step, and "." is silence:
//   drums  X loud, x normal, o soft
//   lines  0-f semitones above the root of the chord, "-" keeps the note going
//   stabs  x hits the chord, "-" holds it

export type LeadId = 'saw' | 'cold' | 'grave';
export type DrumId =
  | 'boom'
  | 'crack'
  | 'tick'
  | 'open'
  | 'crash'
  | 'hiTom'
  | 'midTom'
  | 'floorTom'
  | 'anvil';
type Drums = Partial<Record<DrumId, string>>;

export interface Layers {
  /** Bass. With more than one line they take turns, one per bar. */
  lines: readonly string[];
  /** A cold repeating pattern above the bass. */
  acid?: readonly string[];
  stabs?: readonly string[];
  pad?: boolean;
  drums?: Drums;
  /** Replaces the drums in the last bar of every four. */
  fill?: Drums;
  /** The melody again, an octave lower. */
  double?: boolean;
}

export interface Section {
  layers: Layers;
  /** "chord | melody" */
  bars: readonly string[];
}

export interface Song {
  lead: LeadId;
  sections: readonly Section[];
}

interface Parts {
  beat: Drums;
  fill: Drums;
  lines: readonly string[];
  acid: readonly string[];
  stabs?: readonly string[];
  /** No big build before the end of a quiet song. */
  calm?: boolean;
}

type SectionId = 'intro' | 'main' | 'full' | 'empty';

/** Every song grows from bass and drums, falls away to almost nothing, then slams back. */
function darkSong(lead: LeadId, parts: Parts, sections: readonly [SectionId, readonly string[]][]): Song {
  const { beat, fill, lines, acid, stabs, calm } = parts;
  const layers: Record<SectionId, Layers> = {
    intro: { lines, pad: true, drums: beat, fill, acid: calm ? acid : undefined },
    main: { lines, pad: true, drums: beat, fill, acid: calm ? acid : undefined },
    full: { lines, pad: true, drums: beat, fill, acid, stabs, double: true },
    empty: {
      lines: ['0---------------'], pad: true, acid, drums: { boom: 'X...............' },
      fill: calm ? undefined : { boom: 'X.....X...X.X...', floorTom: '........x..x..xx', crack: '............xxXX' },
    },
  };
  return { lead, sections: sections.map(([id, bars]) => ({ layers: layers[id], bars })) };
}

export const SONGS: Record<MusicTrack, Song> = {
  // A cold wind over a slow heartbeat
  menu: darkSong('cold', {
    beat: { boom: 'X..o............' }, fill: { boom: 'X..o............', floorTom: '........o..o.x..' },
    lines: ['0---------------'], acid: ['0...7...c...7...', '0...7...d...c...'], calm: true,
  }, [
    ['intro', ['Dm | -:16', 'Dm | -:16', 'Eb | -:16', 'Dm | -:16']],
    ['main', ['Dm | D5:10 Db5:6', 'Dm | A4:16', 'Eb | Bb4:10 G4:6', 'Dm | A4:8 F4:8', 'Gm | Bb4:10 A4:6', 'Fm | Ab4:16', 'A | A4:8 E4:8', 'Dm | D4:16']],
    ['full', ['Dm | D4:4 F4:4 A4:8', 'Abm | Ab4:10 Eb4:6', 'Dm | D4:4 F4:4 Bb4:8', 'Dm | A4:16', 'Gm | G4:4 Bb4:4 D5:8', 'Eb | Eb5:10 Bb4:6', 'A | Db5:16', 'Dm | D5:16']],
    ['empty', ['Dm | -:16', 'Eb | -:16', 'Abm | -:16', 'Dm | -:16']],
  ]),

  // Everything slows down and sinks
  gameover: darkSong('cold', {
    beat: { boom: 'X...............' }, fill: { boom: 'X.........o.....' },
    lines: ['0---------------'], acid: ['0.....7.....3...'], calm: true,
  }, [
    ['intro', ['Fm | -:16', 'Fm | -:16', 'Fm | -:16', 'Fm | -:16']],
    ['main', ['Fm | C5:8 B4:8', 'Fm | Ab4:16', 'F# | Bb4:8 F#4:8', 'Fm | F4:16']],
    ['full', ['Bbm | Db5:8 C5:4 Bb4:4', 'Fm | Ab4:8 F4:8', 'Bm | F#4:8 D4:8', 'C | E4:16']],
    ['empty', ['Fm | -:16', 'F# | -:16', 'Fm | -:16', 'Fm | -:16']],
  ]),

  // The tyrant is dead, but the crypt remains: grim, not glad
  victory: darkSong('grave', {
    beat: { boom: 'X.....x.........', crack: '........X.......', floorTom: '............x.x.' },
    fill: { boom: 'X.....x.........', crack: '........X...xxXX' },
    lines: ['0-----0-0-------', '0-----0-0---0---'], acid: ['0.7.c.7.0.7.c.7.'], stabs: ['x-------x-------'],
  }, [
    ['intro', ['Dm | -:16', 'Dm | -:16', 'Dm | -:16', 'Dm | -:16']],
    ['main', ['Dm | D4:6 F4:2 A4:8', 'Gm | Bb4:6 A4:2 G4:8', 'Eb | G4:6 Bb4:2 Eb5:8', 'Dm | D5:16', 'Dm | D5:6 E5:2 F5:8', 'Gm | D5:6 Bb4:2 G4:8', 'A | A4:8 Db5:8', 'Dm | D5:16']],
    ['full', ['Gm | D5:8 Bb4:8', 'Dm | A4:12 F4:4', 'Eb | Bb4:8 G4:8', 'Dm | A4:16', 'Fm | Ab4:8 C5:8', 'Gm | Bb4:12 D5:4', 'A | E5:8 Db5:8', 'Dm | D5:16']],
    ['empty', ['Dm | -:16', 'Eb | -:16', 'A | -:16', 'Dm | -:16']],
  ]),

  // Knight: a slow armoured stomp
  char_knight: darkSong('saw', {
    beat: { boom: 'X.....x...x.....', crack: '........X.......', tick: 'x...x...x...x...' },
    fill: { boom: 'X.....x...x.....', crack: '........X...x.XX', floorTom: '...........xx.x.' },
    lines: ['0.000.000.000.00', '0.000.000.001.1.'], acid: ['0c7c0c7c0c7c0c7c'], stabs: ['x-----x---------'],
  }, [
    ['intro', ['Cm | -:16', 'Cm | -:16', 'Db | -:16', 'Cm | -:16']],
    ['main', ['Cm | C5:12 B4:4', 'Cm | G4:16', 'Db | Ab4:12 F4:4', 'Cm | G4:6 Eb4:2 C4:8', 'Fm | C5:12 Ab4:4', 'Fm | F4:8 G4:4 Ab4:4', 'G | B4:12 G4:4', 'Cm | C5:16']],
    ['full', ['Cm | Eb5:6 D5:2 C5:8', 'F#m | Db5:6 A4:2 F#4:8', 'Cm | G4:3 C5:3 Eb5:2 D5:8', 'G | B4:16', 'Fm | F5:6 Eb5:2 C5:8', 'Ebm | Eb5:6 Bb4:2 F#4:8', 'Db | Db5:8 Ab4:8', 'G | B4:8 D5:8']],
    ['empty', ['Cm | -:16', 'F#m | -:16', 'Cm | -:16', 'G | -:16']],
    ['full', ['Cm | C5:12 B4:4', 'Cm | G4:16', 'Db | Ab4:12 F4:4', 'Cm | G4:6 Eb4:2 C4:8', 'Fm | C5:12 Ab4:4', 'Fm | F4:8 G4:4 Ab4:4', 'G | B4:12 G4:4', 'Cm | C5:16']],
  ]),

  // Rogue: footsteps behind you
  char_rogue: darkSong('cold', {
    beat: { boom: 'X......x..x.....', crack: '........X.......', tick: 'x.ox.ox.x.ox.oxo' },
    fill: { boom: 'X......x..x...x.', crack: '........X..x.xXx', tick: 'x.ox.ox.........' },
    lines: ['0..0..1.0..0..6.', '0..0..1.0..c..b.'], acid: ['0..7..c.0..7..d.'], stabs: ['...........x--..'],
  }, [
    ['intro', ['Fm | -:16', 'Fm | -:16', 'Fm | -:16', 'F# | -:16']],
    ['main', ['Fm | -:2 C5:2 B4:2 C5:10', 'Fm | -:2 Ab4:2 F#4:2 F4:10', 'F# | -:2 Db5:2 C5:2 Bb4:10', 'Fm | -:8 Ab4:4 F4:4', 'Fm | -:2 C5:2 B4:2 F5:10', 'Abm | -:2 Eb5:2 B4:2 Ab4:10', 'Bm | -:2 D5:2 B4:2 F#4:10', 'Fm | F4:16']],
    ['full', ['Fm | F5:3 E5:3 C5:10', 'Bm | D5:3 B4:3 F#4:10', 'Fm | F5:3 G5:3 Ab5:10', 'F# | F#5:3 F5:3 Db5:10', 'Bbm | F5:3 Db5:3 Bb4:10', 'Abm | Eb5:3 B4:3 Ab4:10', 'C | E5:3 C5:3 G4:10', 'Fm | Ab4:3 F#4:3 F4:10']],
    ['empty', ['Fm | -:16', 'F# | -:16', 'Fm | -:16', 'Bm | -:16']],
    ['full', ['Fm | -:2 C5:2 B4:2 C5:10', 'Fm | -:2 Ab4:2 F#4:2 F4:10', 'F# | -:2 Db5:2 C5:2 Bb4:10', 'Fm | -:8 Ab4:4 F4:4', 'Fm | -:2 C5:2 B4:2 F5:10', 'Abm | -:2 Eb5:2 B4:2 Ab4:10', 'Bm | -:2 D5:2 B4:2 F#4:10', 'Fm | F4:16']],
  ]),

  // Mage: a ritual in an empty church
  char_mage: darkSong('grave', {
    beat: { boom: 'X.........X.....', crack: '........X.......' },
    fill: { boom: 'X.........X.....', crack: '........X.....xX', floorTom: '..........x.x...' },
    lines: ['0-----0---------', '0-----0-----1---'], acid: ['0.7.c.f.c.7.c.f.', '0.7.c.f.d.7.c.b.'], stabs: ['x---------x-----'],
  }, [
    ['intro', ['Dbm | -:16', 'Em | -:16', 'Dbm | -:16', 'Ab | -:16']],
    ['main', ['Dbm | Db4:8 E4:8', 'Em | G4:8 E4:8', 'Dbm | Ab4:12 G4:4', 'Ab | Eb4:8 C4:8', 'Dbm | Db4:8 Ab4:8', 'Gm | Bb4:8 G4:8', 'D | A4:8 F#4:8', 'Dbm | Db4:16']],
    ['full', ['Dbm | Db5:8 E5:8', 'Am | C5:8 A4:8', 'Dbm | Db5:8 Ab4:8', 'Em | B4:8 G4:8', 'Gm | Bb4:8 D5:8', 'F#m | Db5:8 A4:8', 'Ab | C5:8 Eb5:8', 'Dbm | Db5:16']],
    ['empty', ['Dbm | -:16', 'Am | -:16', 'Dbm | -:16', 'Ab | -:16']],
    ['full', ['Dbm | Db4:8 E4:8', 'Em | G4:8 E4:8', 'Dbm | Ab4:12 G4:4', 'Ab | Eb4:8 C4:8', 'Dbm | Db4:8 Ab4:8', 'Gm | Bb4:8 G4:8', 'D | A4:8 F#4:8', 'Dbm | Db4:16']],
  ]),

  // Archer: hunted through a dead forest
  char_archer: darkSong('saw', {
    beat: { boom: 'X..X......X.....', crack: '........X.......', floorTom: '......x......x..', tick: 'x..x..x.x..x..x.' },
    fill: { boom: 'X..X......X.....', crack: '........X.....XX', hiTom: '..........xx....', floorTom: '......x.....xx..' },
    lines: ['0.00.00.0.00.00.', '0.00.00.0.00.a1.'], acid: ['0.7c.7f.c.7c.7d.'], stabs: ['x-----------x---'],
  }, [
    ['intro', ['Gm | -:16', 'Gm | -:16', 'Cm | -:16', 'Gm | -:16']],
    ['main', ['Gm | G4:6 F#4:2 G4:8', 'Gm | Bb4:6 Ab4:2 G4:8', 'Cm | C5:6 Bb4:2 G4:8', 'Ab | Ab4:12 Eb4:4', 'Gm | G4:6 Bb4:2 D5:8', 'Dbm | Db5:6 E5:2 Db5:8', 'Cm | Eb5:6 D5:2 C5:8', 'Gm | Bb4:8 G4:8']],
    ['full', ['Gm | D5:8 Bb4:8', 'Bbm | Db5:8 F5:8', 'Cm | G5:8 Eb5:8', 'Gm | D5:12 Db5:4', 'Ab | Eb5:8 C5:8', 'Dbm | Db5:8 Ab4:8', 'D | A4:8 F#4:8', 'Gm | G4:16']],
    ['empty', ['Gm | -:16', 'Cm | -:16', 'Ab | -:16', 'Gm | -:16']],
    ['full', ['Gm | G4:6 F#4:2 G4:8', 'Gm | Bb4:6 Ab4:2 G4:8', 'Cm | C5:6 Bb4:2 G4:8', 'Ab | Ab4:12 Eb4:4', 'Gm | G4:6 Bb4:2 D5:8', 'Dbm | Db5:6 E5:2 Db5:8', 'Cm | Eb5:6 D5:2 C5:8', 'Gm | Bb4:8 G4:8']],
  ]),

  // Crypt Knight: iron on iron
  boss_crypt_knight: darkSong('saw', {
    beat: { boom: 'X.X...x.X.X...x.', crack: '....X.......X...', anvil: '....X.......X...', tick: 'x.x.x.x.x.x.x.x.' },
    fill: { boom: 'X.X...x.X.X.X.X.', crack: '....X...x.xxXXXX', anvil: '....X...........' },
    lines: ['0000001000000060', '0000001000006510'], acid: ['0c7c1c7c0c7c6c7c'], stabs: ['x-..x-..........'],
  }, [
    ['intro', ['Dm | -:16', 'Dm | -:16', 'Abm | -:16', 'Dm | -:16']],
    ['main', ['Dm | D4:3 D4:3 Eb4:2 D4:8', 'Dm | A4:3 Ab4:3 F4:2 D4:8', 'Abm | Ab4:3 Ab4:3 B4:2 Ab4:8', 'Eb | G4:8 Eb4:8', 'Dm | D4:3 D4:3 F4:2 A4:8', 'Gm | Bb4:3 A4:3 G4:2 D4:8', 'Fm | Ab4:3 F4:3 C4:2 F4:8', 'A | E4:8 Db4:8']],
    ['full', ['Dm | D5:6 Db5:2 D5:8', 'Abm | Eb5:6 B4:2 Ab4:8', 'Dm | D5:6 E5:2 F5:8', 'Eb | Eb5:8 Bb4:8', 'Gm | D5:6 Bb4:2 G4:8', 'Fm | C5:6 Ab4:2 F4:8', 'Eb | Bb4:6 G4:2 Eb4:8', 'A | Db4:8 E4:8']],
    ['empty', ['Dm | -:16', 'Abm | -:16', 'Eb | -:16', 'A | -:16']],
    ['full', ['Dm | D4:3 D4:3 Eb4:2 D4:8', 'Dm | A4:3 Ab4:3 F4:2 D4:8', 'Abm | Ab4:3 Ab4:3 B4:2 Ab4:8', 'Eb | G4:8 Eb4:8', 'Dm | D4:3 D4:3 F4:2 A4:8', 'Gm | Bb4:3 A4:3 G4:2 D4:8', 'Fm | Ab4:3 F4:3 C4:2 F4:8', 'A | E4:8 Db4:8']],
  ]),

  // Magma Golem: a mountain walking
  boss_magma_golem: darkSong('grave', {
    beat: { boom: 'X.............X.', crack: '........X.......', floorTom: '....x......x....' },
    fill: { boom: 'X...........X.X.', crack: '........X.......', floorTom: '....x.....xx.xXX' },
    lines: ['0-----0-1---0---', '0-----0-6---5-1-'], acid: ['0.0.1.0.0.0.6.1.'], stabs: ['x-------------x-'],
  }, [
    ['intro', ['Em | -:16', 'Em | -:16', 'Em | -:16', 'Em | -:16']],
    ['main', ['Em | E4:12 F4:4', 'Em | E4:16', 'Bbm | Bb4:12 Db5:4', 'F | A4:8 F4:8', 'Em | G4:12 F4:4', 'Am | E4:8 C4:8', 'F | F4:12 C4:4', 'Em | E4:16']],
    ['full', ['Em | B4:8 Bb4:8', 'Bbm | Bb4:8 F4:8', 'Em | G4:8 E4:8', 'F | F4:16']],
    ['empty', ['Em | -:16', 'F | -:16', 'Bbm | -:16', 'Em | -:16']],
    ['full', ['Em | E4:12 F4:4', 'Em | E4:16', 'Bbm | Bb4:12 Db5:4', 'F | A4:8 F4:8', 'Em | G4:12 F4:4', 'Am | E4:8 C4:8', 'F | F4:12 C4:4', 'Em | E4:16']],
  ]),

  // Bone Lich: an organ played by the dead
  boss_bone_lich: darkSong('grave', {
    beat: { boom: 'X..X..X.X.......', crack: '........X.......', tick: 'x.xxx.xxx.xxx.xx' },
    fill: { boom: 'X..X..X.X...X...', crack: '........X.x.xXXX' },
    lines: ['0..00.0.0..00.1.', '0..00.0.b..aa.6.'], acid: ['0f7c0f7c0f7c0e7b'], stabs: ['x--x--x---------'],
  }, [
    ['intro', ['Bm | -:16', 'Bm | -:16', 'Gm | -:16', 'F# | -:16']],
    ['main', ['Bm | B4:4 Bb4:4 B4:8', 'Gm | Bb4:4 G4:4 D4:8', 'Bm | F#4:4 F4:4 F#4:8', 'F# | Db4:4 F#4:4 Bb4:8', 'Bm | B4:4 D5:4 B4:8', 'Fm | C5:4 Ab4:4 F4:8', 'Em | G4:4 B4:4 E4:8', 'F# | F#4:8 Bb4:8']],
    ['full', ['Bm | D5:2 Db5:2 B4:4 F#4:8', 'Gm | D5:2 Db5:2 Bb4:4 G4:8', 'Fm | F5:2 Eb5:2 C5:4 Ab4:8', 'F# | Db5:2 B4:2 Bb4:4 F#4:8', 'Bm | D5:2 Db5:2 B4:4 F#4:8', 'Dm | D5:2 C5:2 A4:4 F4:8', 'C | E5:2 D5:2 C5:4 G4:8', 'F# | Db5:4 Bb4:4 F#4:8']],
    ['empty', ['Bm | -:16', 'Gm | -:16', 'Fm | -:16', 'F# | -:16']],
    ['full', ['Bm | B4:4 Bb4:4 B4:8', 'Gm | Bb4:4 G4:4 D4:8', 'Bm | F#4:4 F4:4 F#4:8', 'F# | Db4:4 F#4:4 Bb4:8', 'Bm | B4:4 D5:4 B4:8', 'Fm | C5:4 Ab4:4 F4:8', 'Em | G4:4 B4:4 E4:8', 'F# | F#4:8 Bb4:8']],
  ]),

  // Frost Warden: ice cracking under your feet
  boss_frost_warden: darkSong('cold', {
    beat: { boom: 'X.....X..X......', crack: '........X.......', tick: 'xxoxxxoxxxoxxxox' },
    fill: { boom: 'X.....X..X....X.', crack: '........X..x.xXX', hiTom: '..........x.x...' },
    lines: ['0---..0-0---..1-', '0---..0-0---6-1-'], acid: ['c7f7c7f7d7f7c7f7', 'c7f7c7f7b7e7c7f7'], stabs: ['......x-........'],
  }, [
    ['intro', ['F#m | -:16', 'F#m | -:16', 'Am | -:16', 'F#m | -:16']],
    ['main', ['F#m | F#5:10 F5:6', 'F#m | Db5:10 C5:6', 'Am | C5:10 A4:6', 'F#m | F#4:16', 'Cm | Eb5:10 C5:6', 'G | D5:10 B4:6', 'Db | Ab4:10 F4:6', 'F#m | F#4:16']],
    ['full', ['F#m | F#5:4 Db5:4 A4:8', 'Am | E5:4 C5:4 A4:8', 'Cm | G5:4 Eb5:4 C5:8', 'Db | F5:4 Db5:4 Ab4:8', 'F#m | F#5:4 Db5:4 A4:8', 'Dm | F5:4 D5:4 A4:8', 'G | D5:4 B4:4 G4:8', 'Db | Ab4:8 F4:8']],
    ['empty', ['F#m | -:16', 'Am | -:16', 'Cm | -:16', 'Db | -:16']],
    ['full', ['F#m | F#5:10 F5:6', 'F#m | Db5:10 C5:6', 'Am | C5:10 A4:6', 'F#m | F#4:16', 'Cm | Eb5:10 C5:6', 'G | D5:10 B4:6', 'Db | Ab4:10 F4:6', 'F#m | F#4:16']],
  ]),

  // Briar Sovereign: roots tightening
  boss_briar_sovereign: darkSong('saw', {
    beat: { boom: 'X..X..X...X..x..', crack: '........X.......', floorTom: '....x.......x..x', tick: 'x..x..x..x..x.x.' },
    fill: { boom: 'X..X..X...X.....', crack: '........X.....XX', midTom: '..........xx....', floorTom: '....x.......xx..' },
    lines: ['0..1..0..6..5.1.', '0..1..0..6..7.8.'], acid: ['0..6..1..7..6.1.'], stabs: ['x--......x--....'],
  }, [
    ['intro', ['Am | -:16', 'Am | -:16', 'Bb | -:16', 'Am | -:16']],
    ['main', ['Am | A4:3 Bb4:3 A4:10', 'Ebm | Bb4:3 F#4:3 Eb4:10', 'Am | C5:3 Bb4:3 A4:10', 'Bb | Bb4:3 D5:3 Bb4:10', 'Am | A4:3 Bb4:3 C5:10', 'Ebm | Eb5:3 Db5:3 Bb4:10', 'Dm | D5:3 C5:3 A4:10', 'E | Ab4:16']],
    ['full', ['Am | E5:6 Eb5:2 C5:8', 'Ebm | Eb5:6 Db5:2 Bb4:8', 'Dm | F5:6 E5:2 D5:8', 'Bb | F5:6 D5:2 Bb4:8', 'Am | E5:6 F5:2 E5:8', 'Cm | Eb5:6 C5:2 G4:8', 'Ebm | Bb4:6 Db5:2 Eb5:8', 'E | B4:8 Ab4:8']],
    ['empty', ['Am | -:16', 'Ebm | -:16', 'Bb | -:16', 'E | -:16']],
    ['full', ['Am | A4:3 Bb4:3 A4:10', 'Ebm | Bb4:3 F#4:3 Eb4:10', 'Am | C5:3 Bb4:3 A4:10', 'Bb | Bb4:3 D5:3 Bb4:10', 'Am | A4:3 Bb4:3 C5:10', 'Ebm | Eb5:3 Db5:3 Bb4:10', 'Dm | D5:3 C5:3 A4:10', 'E | Ab4:16']],
  ]),

  // Ember Tyrant: the end of everything
  boss_ember_tyrant: darkSong('saw', {
    beat: { boom: 'X.XX..X.X.XX..X.', crack: '....X.......X..o', tick: 'x.xxx.xxx.xxx.xx', floorTom: '..............x.' },
    fill: { boom: 'X.XX..X.X.X.X.X.', crack: '....X...xxxxXXXX', floorTom: '........x.x.x.x.' },
    lines: ['000c000c000c001d', '000c000c0006051d'], acid: ['0c70fc70dc70fc70', '0c70fc70dc706c10'], stabs: ['x--x--x---------', 'x--x--x-----x---'],
  }, [
    ['intro', ['Em | -:16', 'Em | -:16', 'Em | -:16', 'Em | -:16']],
    ['main', ['Em | B4:6 C5:2 B4:8', 'Em | E5:6 F5:2 E5:8', 'F | C5:6 A4:2 F4:8', 'Em | G4:4 F4:4 E4:8', 'Cm | Eb5:6 C5:2 G4:8', 'Bbm | Db5:6 Bb4:2 F4:8', 'F | A4:4 F4:4 C4:8', 'B | Eb4:8 F#4:8']],
    ['full', ['Em | E4:3 G4:3 B4:2 Bb4:2 G4:2 E4:4', 'F | F4:3 A4:3 C5:2 B4:2 A4:2 F4:4', 'Em | E4:3 G4:3 B4:2 E5:8', 'Bbm | F5:6 Db5:2 Bb4:8', 'Am | E4:3 A4:3 C5:2 B4:2 A4:2 E4:4', 'Cm | Eb4:3 G4:3 C5:2 Eb5:8', 'F | F5:6 E5:2 C5:8', 'B | Eb5:4 B4:4 F#4:8']],
    ['empty', ['Em | -:16', 'Bbm | -:16', 'Em | -:16', 'Bbm | -:16']],
    ['full', ['Em | B4:6 C5:2 B4:8', 'Em | E5:6 F5:2 E5:8', 'F | C5:6 A4:2 F4:8', 'Em | G4:4 F4:4 E4:8', 'Cm | Eb5:6 C5:2 G4:8', 'Bbm | Db5:6 Bb4:2 F4:8', 'F | A4:4 F4:4 C4:8', 'B | Eb4:8 F#4:8']],
  ]),
};

const PITCHES: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

function readPitch(letter: string, accidental: string): number {
  return PITCHES[letter] + (accidental === '#' ? 1 : accidental === 'b' ? -1 : 0);
}

/** MIDI number of a note such as "F#4". */
export function readNote(text: string): number {
  const m = /^([A-G])([#b]?)(\d)$/.exec(text);
  if (!m) throw new Error(`Not a note: ${text}`);
  return 12 * (Number(m[3]) + 1) + readPitch(m[1], m[2]);
}

/** Four rising notes; the fourth is the seventh or the root again. */
export function readChord(text: string): number[] {
  const m = /^([A-G])([#b]?)(m?)(7?)$/.exec(text);
  if (!m) throw new Error(`Not a chord: ${text}`);
  // Root between F2 and E3
  const root = 41 + ((readPitch(m[1], m[2]) - 5 + 12) % 12);
  return [root, root + (m[3] ? 3 : 4), root + 7, root + (m[4] ? 10 : 12)];
}

export interface MelodyNote {
  step: number;
  steps: number;
  midi: number;
}

export interface Bar {
  layers: Layers;
  chord: number[];
  melody: MelodyNote[];
  /** Place in its section. */
  index: number;
  first: boolean;
  last: boolean;
}

export function readSong(song: Song): Bar[] {
  return song.sections.flatMap(({ layers, bars }) =>
    bars.map((text, i) => {
      const [chord, melody] = text.split('|').map((t) => t.trim());
      const notes: MelodyNote[] = [];
      let step = 0;
      for (const item of melody.split(/\s+/)) {
        const [note, length] = item.split(':');
        const steps = Number(length);
        if (note !== '-') notes.push({ step, steps, midi: readNote(note) });
        step += steps;
      }
      if (step !== 16) throw new Error(`Bar has ${step} steps: ${text}`);
      return { layers, chord: readChord(chord), melody: notes, index: i, first: i === 0, last: i % 4 === 3 };
    })
  );
}
