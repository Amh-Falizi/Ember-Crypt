/**
 * Procedural Web Audio 8-bit synthesizer for Ember Crypt.
 * Zero external audio files. All SFX + 4 chiptune dungeon/boss themes generated on demand.
 */

export type MusicTrack =
  | 'menu'
  | 'gameover'
  | 'victory'
  | 'char_knight'
  | 'char_rogue'
  | 'char_mage'
  | 'char_archer'
  | 'boss_crypt_knight'
  | 'boss_magma_golem'
  | 'boss_bone_lich'
  | 'boss_frost_warden'
  | 'boss_briar_sovereign'
  | 'boss_ember_tyrant';

type DrumStyle =
  | 'ambient'
  | 'lament'
  | 'heroic'
  | 'groove'
  | 'shimmer'
  | 'jig'
  | 'march'
  | 'stomp'
  | 'toccata'
  | 'glacial'
  | 'ritual'
  | 'fanfare';

interface TrackDef {
  stepMs: number;
  bass: readonly number[];
  lead: readonly number[];
  arpChords: readonly (readonly number[])[];
  drumStyle: DrumStyle;
  bassVol: number;
  bassSawVol: number;
  leadVol: number;
  leadType: OscillatorType;
  arpVol: number;
  arpType: OscillatorType;
  arpEveryStep: boolean;
}

const OPEN_MUSIC_GAIN = 0.86;
const DUCKED_MUSIC_GAIN = 0.25;
const OPEN_FILTER_HZ = 1480;
const DUCKED_FILTER_HZ = 420;

const TRACKS: Record<MusicTrack, TrackDef> = {
  // Menu: Crypt Threshold — slow, eerie torch-lit D minor entrance theme (290ms/step): Dm -> Bb -> Gm -> A7
  menu: {
    stepMs: 290,
    drumStyle: 'ambient',
    bassVol: 0.11,
    bassSawVol: 0.022,
    leadVol: 0.036,
    leadType: 'triangle',
    arpVol: 0.018,
    arpType: 'triangle',
    arpEveryStep: false,
    bass: [
      73.42, 0, 0, 0, 0, 0, 0, 0,
      73.42, 0, 0, 0, 87.31, 0, 0, 0,
      58.27, 0, 0, 0, 0, 0, 0, 0,
      58.27, 0, 0, 0, 65.41, 0, 0, 0,
      49.0, 0, 0, 0, 0, 0, 0, 0,
      49.0, 0, 0, 0, 58.27, 0, 0, 0,
      55.0, 0, 0, 0, 0, 0, 0, 0,
      69.3, 0, 0, 0, 55.0, 0, 0, 0,
    ],
    lead: [
      293.66, 0, 0, 0, 0, 0, 0, 0,
      261.63, 0, 0, 0, 220.0, 0, 0, 0,
      233.08, 0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 220.0, 0, 0, 0,
      196.0, 0, 0, 0, 233.08, 0, 0, 0,
      220.0, 0, 0, 0, 0, 0, 0, 0,
      277.18, 0, 0, 0, 0, 0, 220.0, 0,
      261.63, 0, 0, 0, 293.66, 0, 0, 0,
    ],
    arpChords: [
      [146.83, 174.61, 220.0, 293.66], // Dm low
      [116.54, 146.83, 174.61, 233.08], // Bb low
      [98.0, 116.54, 146.83, 196.0], // Gm low
      [110.0, 138.59, 164.81, 196.0], // A7 low
    ],
  },

  // Game Over: Dying Embers — slow, somber D minor lament (325ms/step): Dm -> Bb -> Gm -> A7sus4/A
  gameover: {
    stepMs: 325,
    drumStyle: 'lament',
    bassVol: 0.115,
    bassSawVol: 0.014,
    leadVol: 0.048,
    leadType: 'triangle',
    arpVol: 0.016,
    arpType: 'triangle',
    arpEveryStep: false,
    bass: [
      73.42, 0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 65.41, 0, 0, 0,
      58.27, 0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 55.0, 0, 0, 0,
      49.0, 0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 58.27, 0, 0, 0,
      55.0, 0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 55.0, 0, 0, 0,
    ],
    lead: [
      349.23, 0, 0, 0, 329.63, 0, 0, 0,
      293.66, 0, 0, 0, 0, 0, 0, 0,
      293.66, 0, 0, 0, 261.63, 0, 0, 0,
      233.08, 0, 0, 0, 220.0, 0, 0, 0,
      261.63, 0, 0, 0, 233.08, 0, 0, 0,
      196.0, 0, 0, 0, 0, 0, 0, 0,
      220.0, 0, 0, 0, 233.08, 0, 0, 0,
      220.0, 0, 0, 0, 174.61, 0, 0, 0,
    ],
    arpChords: [
      [146.83, 174.61, 220.0, 261.63], // Dm7 low
      [116.54, 146.83, 174.61, 220.0], // Bbmaj7 low
      [98.0, 116.54, 146.83, 174.61], // Gm7 low
      [110.0, 146.83, 164.81, 220.0], // A7sus4 low
    ],
  },

  // Knight: Iron Vigil — solemn, heavy D minor crypt dirge (228ms/step): Dm -> Bb -> Gm -> A
  char_knight: {
    stepMs: 228,
    drumStyle: 'heroic',
    bassVol: 0.135,
    bassSawVol: 0.044,
    leadVol: 0.04,
    leadType: 'triangle',
    arpVol: 0.022,
    arpType: 'triangle',
    arpEveryStep: false,
    bass: [
      73.42, 0, 0, 0, 73.42, 0, 87.31, 0,
      73.42, 0, 0, 0, 110.0, 0, 98.0, 0,
      58.27, 0, 0, 0, 58.27, 0, 73.42, 0,
      58.27, 0, 0, 0, 87.31, 0, 82.41, 0,
      49.0, 0, 0, 0, 49.0, 0, 58.27, 0,
      49.0, 0, 0, 0, 73.42, 0, 65.41, 0,
      55.0, 0, 0, 0, 69.3, 0, 82.41, 0,
      55.0, 0, 0, 0, 73.42, 0, 65.41, 0,
    ],
    lead: [
      293.66, 0, 0, 0, 0, 0, 261.63, 0,
      293.66, 0, 0, 0, 349.23, 0, 0, 0,
      233.08, 0, 0, 0, 0, 0, 220.0, 0,
      233.08, 0, 0, 0, 293.66, 0, 0, 0,
      196.0, 0, 0, 0, 233.08, 0, 261.63, 0,
      293.66, 0, 0, 0, 220.0, 0, 0, 0,
      277.18, 0, 0, 0, 220.0, 0, 261.63, 0,
      293.66, 0, 0, 0, 0, 0, 0, 0,
    ],
    arpChords: [
      [146.83, 174.61, 220.0, 293.66], // Dm low
      [116.54, 146.83, 174.61, 233.08], // Bb low
      [98.0, 116.54, 146.83, 196.0], // Gm low
      [110.0, 138.59, 164.81, 220.0], // A low
    ],
  },

  // Rogue: Nightstalker — tense, brooding E Phrygian shadow pulse (202ms/step): Em -> F -> Dm -> Em
  char_rogue: {
    stepMs: 202,
    drumStyle: 'groove',
    bassVol: 0.13,
    bassSawVol: 0.042,
    leadVol: 0.036,
    leadType: 'sawtooth',
    arpVol: 0.02,
    arpType: 'triangle',
    arpEveryStep: false,
    bass: [
      82.41, 0, 0, 82.41, 0, 0, 87.31, 0,
      82.41, 0, 0, 0, 123.47, 0, 98.0, 0,
      87.31, 0, 0, 87.31, 0, 0, 98.0, 0,
      87.31, 0, 0, 0, 82.41, 0, 73.42, 0,
      73.42, 0, 0, 73.42, 0, 0, 82.41, 0,
      73.42, 0, 0, 0, 110.0, 0, 87.31, 0,
      82.41, 0, 87.31, 0, 82.41, 0, 0, 0,
      61.74, 0, 73.42, 0, 82.41, 0, 0, 0,
    ],
    lead: [
      246.94, 0, 0, 0, 261.63, 0, 246.94, 0,
      0, 0, 0, 0, 196.0, 0, 0, 0,
      261.63, 0, 0, 0, 293.66, 0, 261.63, 0,
      0, 0, 246.94, 0, 220.0, 0, 0, 0,
      293.66, 0, 0, 0, 329.63, 0, 261.63, 0,
      246.94, 0, 0, 0, 0, 0, 0, 0,
      246.94, 0, 261.63, 0, 329.63, 0, 246.94, 0,
      220.0, 0, 196.0, 0, 246.94, 0, 0, 0,
    ],
    arpChords: [
      [164.81, 196.0, 246.94, 329.63], // Em low
      [174.61, 220.0, 261.63, 349.23], // F low
      [146.83, 174.61, 220.0, 293.66], // Dm low
      [164.81, 196.0, 246.94, 311.13], // Em / dim tension
    ],
  },

  // Mage: Astral Abyss — cavernous C harmonic minor gothic organ (238ms/step): Cm -> Ab -> Fm -> G
  char_mage: {
    stepMs: 238,
    drumStyle: 'shimmer',
    bassVol: 0.13,
    bassSawVol: 0.04,
    leadVol: 0.038,
    leadType: 'triangle',
    arpVol: 0.024,
    arpType: 'triangle',
    arpEveryStep: false,
    bass: [
      65.41, 0, 0, 0, 0, 0, 98.0, 0,
      65.41, 0, 0, 0, 77.78, 0, 0, 0,
      51.91, 0, 0, 0, 0, 0, 77.78, 0,
      51.91, 0, 0, 0, 65.41, 0, 0, 0,
      87.31, 0, 0, 0, 0, 0, 65.41, 0,
      87.31, 0, 0, 0, 77.78, 0, 0, 0,
      49.0, 0, 0, 0, 61.74, 0, 73.42, 0,
      49.0, 0, 0, 0, 65.41, 0, 0, 0,
    ],
    lead: [
      311.13, 0, 0, 0, 261.63, 0, 0, 0,
      392.0, 0, 0, 0, 311.13, 0, 0, 0,
      311.13, 0, 0, 0, 246.94, 0, 0, 0,
      261.63, 0, 0, 0, 0, 0, 0, 0,
      349.23, 0, 0, 0, 311.13, 0, 261.63, 0,
      349.23, 0, 0, 0, 261.63, 0, 0, 0,
      246.94, 0, 0, 0, 293.66, 0, 311.13, 0,
      246.94, 0, 0, 0, 261.63, 0, 0, 0,
    ],
    arpChords: [
      [130.81, 155.56, 196.0, 261.63], // Cm low
      [103.83, 130.81, 155.56, 207.65], // Ab low
      [174.61, 207.65, 261.63, 349.23], // Fm low
      [98.0, 123.47, 146.83, 196.0], // G low
    ],
  },

  // Archer: Ashwood Dusk — somber mist-forest B minor pulse (216ms/step): Bm -> G -> Em -> F#
  char_archer: {
    stepMs: 216,
    drumStyle: 'jig',
    bassVol: 0.128,
    bassSawVol: 0.038,
    leadVol: 0.038,
    leadType: 'triangle',
    arpVol: 0.021,
    arpType: 'triangle',
    arpEveryStep: false,
    bass: [
      61.74, 0, 0, 0, 92.5, 0, 61.74, 0,
      61.74, 0, 0, 0, 73.42, 0, 0, 0,
      49.0, 0, 0, 0, 73.42, 0, 49.0, 0,
      49.0, 0, 0, 0, 61.74, 0, 0, 0,
      82.41, 0, 0, 0, 61.74, 0, 82.41, 0,
      82.41, 0, 0, 0, 73.42, 0, 0, 0,
      46.25, 0, 0, 0, 55.0, 0, 69.3, 0,
      46.25, 0, 0, 0, 61.74, 0, 0, 0,
    ],
    lead: [
      246.94, 0, 0, 0, 293.66, 0, 0, 0,
      277.18, 0, 0, 0, 246.94, 0, 0, 0,
      196.0, 0, 0, 0, 246.94, 0, 293.66, 0,
      220.0, 0, 0, 0, 0, 0, 0, 0,
      246.94, 0, 0, 0, 329.63, 0, 293.66, 0,
      246.94, 0, 0, 0, 196.0, 0, 0, 0,
      233.08, 0, 0, 0, 277.18, 0, 246.94, 0,
      185.0, 0, 0, 0, 246.94, 0, 0, 0,
    ],
    arpChords: [
      [123.47, 146.83, 185.0, 246.94], // Bm low
      [98.0, 123.47, 146.83, 196.0], // G low
      [164.81, 196.0, 246.94, 329.63], // Em low
      [92.5, 116.54, 138.59, 185.0], // F# low
    ],
  },

  // Crypt Knight: Regal Iron March (D minor, urgent 148ms/step): Dm -> Bb -> Gm -> A
  boss_crypt_knight: {
    stepMs: 148,
    drumStyle: 'march',
    bassVol: 0.115,
    bassSawVol: 0.044,
    leadVol: 0.056,
    leadType: 'square',
    arpVol: 0.03,
    arpType: 'triangle',
    arpEveryStep: false,
    bass: [
      146.83, 146.83, 0, 146.83, 174.61, 0, 146.83, 130.81,
      146.83, 146.83, 0, 220.0, 196.0, 0, 174.61, 146.83,
      116.54, 116.54, 0, 116.54, 146.83, 0, 116.54, 130.81,
      116.54, 116.54, 0, 174.61, 164.81, 0, 146.83, 116.54,
      98.0, 98.0, 0, 98.0, 116.54, 0, 146.83, 130.81,
      98.0, 98.0, 0, 146.83, 174.61, 0, 146.83, 116.54,
      110.0, 110.0, 0, 110.0, 138.59, 0, 164.81, 138.59,
      110.0, 138.59, 164.81, 0, 220.0, 196.0, 164.81, 138.59,
    ],
    lead: [
      587.33, 0, 587.33, 698.46, 880.0, 0, 698.46, 659.25,
      587.33, 0, 554.37, 587.33, 659.25, 0, 440.0, 0,
      466.16, 0, 587.33, 698.46, 932.33, 0, 880.0, 698.46,
      587.33, 0, 523.25, 587.33, 698.46, 0, 466.16, 0,
      783.99, 0, 698.46, 587.33, 466.16, 0, 587.33, 698.46,
      783.99, 0, 932.33, 880.0, 783.99, 0, 698.46, 587.33,
      659.25, 0, 880.0, 0, 830.61, 0, 659.25, 554.37,
      440.0, 554.37, 659.25, 0, 880.0, 0, 659.25, 554.37,
    ],
    arpChords: [
      [293.66, 349.23, 440.0, 587.33], // Dm
      [233.08, 293.66, 349.23, 466.16], // Bb
      [196.0, 233.08, 293.66, 392.0], // Gm
      [220.0, 277.18, 329.63, 440.0], // A
    ],
  },

  // Magma Golem: Molten Forge Stomp (E Phrygian, heavy 205ms/step): Em -> F -> Dm -> E
  boss_magma_golem: {
    stepMs: 205,
    drumStyle: 'stomp',
    bassVol: 0.125,
    bassSawVol: 0.048,
    leadVol: 0.052,
    leadType: 'sawtooth',
    arpVol: 0.028,
    arpType: 'triangle',
    arpEveryStep: false,
    bass: [
      82.41, 0, 0, 82.41, 87.31, 0, 82.41, 0,
      82.41, 0, 98.0, 0, 87.31, 0, 73.42, 0,
      87.31, 0, 0, 87.31, 98.0, 0, 87.31, 0,
      87.31, 0, 110.0, 0, 98.0, 0, 87.31, 0,
      73.42, 0, 0, 73.42, 82.41, 0, 87.31, 0,
      73.42, 0, 98.0, 0, 87.31, 0, 82.41, 0,
      82.41, 0, 87.31, 0, 82.41, 0, 123.47, 0,
      110.0, 0, 98.0, 0, 87.31, 0, 82.41, 0,
    ],
    lead: [
      329.63, 0, 349.23, 329.63, 0, 293.66, 329.63, 0,
      392.0, 0, 349.23, 0, 329.63, 0, 246.94, 0,
      349.23, 0, 440.0, 392.0, 0, 349.23, 329.63, 0,
      440.0, 0, 493.88, 0, 392.0, 0, 349.23, 0,
      293.66, 0, 329.63, 349.23, 0, 392.0, 349.23, 0,
      493.88, 0, 440.0, 0, 349.23, 0, 329.63, 0,
      493.88, 0, 523.25, 493.88, 0, 349.23, 329.63, 0,
      392.0, 0, 349.23, 329.63, 293.66, 0, 246.94, 0,
    ],
    arpChords: [
      [164.81, 196.0, 246.94, 329.63], // Em
      [174.61, 220.0, 261.63, 349.23], // F
      [146.83, 174.61, 220.0, 293.66], // Dm
      [164.81, 174.61, 246.94, 329.63], // E Phrygian cluster
    ],
  },

  // Bone Lich: Haunted Crypt Toccata (C# harmonic minor, brisk 155ms/step): C#m -> A -> F#m -> G#
  boss_bone_lich: {
    stepMs: 155,
    drumStyle: 'toccata',
    bassVol: 0.1,
    bassSawVol: 0.036,
    leadVol: 0.052,
    leadType: 'square',
    arpVol: 0.036,
    arpType: 'triangle',
    arpEveryStep: true,
    bass: [
      138.59, 0, 138.59, 0, 164.81, 0, 138.59, 0,
      138.59, 0, 207.65, 0, 185.0, 0, 164.81, 0,
      110.0, 0, 110.0, 0, 138.59, 0, 110.0, 0,
      110.0, 0, 164.81, 0, 146.83, 0, 138.59, 0,
      92.5, 0, 92.5, 0, 110.0, 0, 138.59, 0,
      92.5, 0, 146.83, 0, 138.59, 0, 110.0, 0,
      103.83, 0, 103.83, 0, 130.81, 0, 155.56, 0,
      103.83, 0, 130.81, 0, 207.65, 0, 155.56, 0,
    ],
    lead: [
      554.37, 0, 830.61, 0, 739.99, 659.25, 622.25, 554.37,
      523.25, 0, 622.25, 0, 554.37, 0, 415.3, 0,
      440.0, 0, 659.25, 0, 554.37, 0, 659.25, 739.99,
      830.61, 0, 739.99, 659.25, 554.37, 0, 440.0, 0,
      739.99, 0, 659.25, 554.37, 440.0, 0, 554.37, 739.99,
      880.0, 0, 739.99, 659.25, 622.25, 0, 554.37, 0,
      622.25, 0, 830.61, 0, 1046.5, 0, 830.61, 739.99,
      622.25, 523.25, 415.3, 523.25, 622.25, 0, 415.3, 0,
    ],
    arpChords: [
      [277.18, 329.63, 415.3, 554.37], // C#m
      [220.0, 277.18, 329.63, 440.0], // A
      [185.0, 220.0, 277.18, 369.99], // F#m
      [207.65, 261.63, 311.13, 415.3], // G#
    ],
  },

  // Frost Warden: Glacial Citadel (F# minor crystalline arps, 162ms/step): F#m -> D -> Bm -> C#7
  boss_frost_warden: {
    stepMs: 162,
    drumStyle: 'glacial',
    bassVol: 0.11,
    bassSawVol: 0.032,
    leadVol: 0.052,
    leadType: 'triangle',
    arpVol: 0.032,
    arpType: 'sine',
    arpEveryStep: true,
    bass: [
      92.5, 0, 92.5, 0, 110.0, 0, 92.5, 0,
      92.5, 0, 138.59, 0, 123.47, 0, 110.0, 0,
      73.42, 0, 73.42, 0, 92.5, 0, 73.42, 0,
      73.42, 0, 110.0, 0, 98.0, 0, 92.5, 0,
      61.74, 0, 61.74, 0, 73.42, 0, 92.5, 0,
      61.74, 0, 92.5, 0, 82.41, 0, 73.42, 0,
      69.3, 0, 69.3, 0, 92.5, 0, 103.83, 0,
      69.3, 0, 103.83, 0, 138.59, 0, 103.83, 0,
    ],
    lead: [
      739.99, 0, 659.25, 0, 554.37, 0, 739.99, 880.0,
      987.77, 0, 880.0, 0, 739.99, 0, 554.37, 0,
      587.33, 0, 739.99, 0, 880.0, 0, 739.99, 659.25,
      587.33, 0, 440.0, 0, 587.33, 0, 0, 0,
      493.88, 0, 587.33, 0, 739.99, 0, 880.0, 0,
      987.77, 0, 739.99, 0, 587.33, 0, 493.88, 0,
      554.37, 0, 659.25, 0, 830.61, 0, 1108.73, 0,
      987.77, 0, 830.61, 0, 659.25, 0, 554.37, 0,
    ],
    arpChords: [
      [369.99, 440.0, 554.37, 739.99], // F#m
      [293.66, 369.99, 440.0, 587.33], // D
      [246.94, 293.66, 369.99, 493.88], // Bm
      [277.18, 349.23, 415.3, 493.88], // C#7
    ],
  },

  // Briar Sovereign: Thorncrown Ritual (G Dorian pulsing groove, 174ms/step): Gm -> C -> F -> Dm
  boss_briar_sovereign: {
    stepMs: 174,
    drumStyle: 'ritual',
    bassVol: 0.125,
    bassSawVol: 0.04,
    leadVol: 0.044,
    leadType: 'sawtooth',
    arpVol: 0.026,
    arpType: 'triangle',
    arpEveryStep: false,
    bass: [
      98.0, 0, 0, 98.0, 116.54, 0, 98.0, 0,
      98.0, 0, 146.83, 0, 130.81, 0, 116.54, 0,
      65.41, 0, 0, 65.41, 82.41, 0, 98.0, 0,
      65.41, 0, 130.81, 0, 98.0, 0, 82.41, 0,
      87.31, 0, 0, 87.31, 110.0, 0, 87.31, 0,
      87.31, 0, 130.81, 0, 110.0, 0, 98.0, 0,
      73.42, 0, 0, 73.42, 87.31, 0, 110.0, 0,
      73.42, 0, 110.0, 0, 98.0, 0, 87.31, 0,
    ],
    lead: [
      392.0, 0, 466.16, 0, 523.25, 0, 466.16, 392.0,
      349.23, 0, 392.0, 0, 587.33, 0, 0, 0,
      523.25, 0, 659.25, 0, 587.33, 0, 523.25, 440.0,
      392.0, 0, 329.63, 0, 392.0, 0, 0, 0,
      349.23, 0, 440.0, 0, 523.25, 0, 698.46, 0,
      659.25, 0, 523.25, 0, 440.0, 0, 392.0, 0,
      440.0, 0, 523.25, 0, 587.33, 0, 440.0, 0,
      392.0, 0, 349.23, 0, 293.66, 0, 349.23, 0,
    ],
    arpChords: [
      [196.0, 233.08, 293.66, 392.0], // Gm
      [130.81, 164.81, 196.0, 261.63], // C
      [174.61, 220.0, 261.63, 349.23], // F
      [146.83, 174.61, 220.0, 293.66], // Dm
    ],
  },

  // Ember Tyrant: The Last Throne (E Phrygian war march, 138ms/step): Em -> F -> C -> B7
  boss_ember_tyrant: {
    stepMs: 138,
    drumStyle: 'stomp',
    bassVol: 0.13,
    bassSawVol: 0.046,
    leadVol: 0.05,
    leadType: 'sawtooth',
    arpVol: 0.028,
    arpType: 'square',
    arpEveryStep: true,
    bass: [
      82.41, 0, 82.41, 82.41, 0, 82.41, 98.0, 0,
      82.41, 0, 82.41, 82.41, 0, 87.31, 82.41, 0,
      87.31, 0, 87.31, 87.31, 0, 87.31, 110.0, 0,
      87.31, 0, 87.31, 87.31, 0, 98.0, 87.31, 0,
      65.41, 0, 65.41, 65.41, 0, 65.41, 82.41, 0,
      65.41, 0, 65.41, 65.41, 0, 73.42, 65.41, 0,
      61.74, 0, 61.74, 61.74, 0, 61.74, 77.78, 0,
      92.5, 0, 77.78, 0, 73.42, 0, 61.74, 0,
    ],
    lead: [
      659.25, 0, 0, 698.46, 659.25, 0, 493.88, 0,
      587.33, 0, 523.25, 0, 493.88, 0, 0, 0,
      698.46, 0, 0, 783.99, 698.46, 0, 523.25, 0,
      659.25, 0, 587.33, 0, 523.25, 0, 0, 0,
      783.99, 0, 0, 659.25, 783.99, 0, 1046.5, 0,
      987.77, 0, 783.99, 0, 659.25, 0, 0, 0,
      987.77, 0, 0, 880.0, 739.99, 0, 622.25, 0,
      739.99, 0, 622.25, 0, 587.33, 0, 493.88, 0,
    ],
    arpChords: [
      [329.63, 392.0, 493.88, 659.25], // Em
      [349.23, 440.0, 523.25, 698.46], // F
      [261.63, 329.63, 392.0, 523.25], // C
      [246.94, 311.13, 369.99, 440.0], // B7
    ],
  },

  // Victory: Dawn Over the Crypt (D major fanfare, 198ms/step): D -> G -> A -> D
  victory: {
    stepMs: 198,
    drumStyle: 'fanfare',
    bassVol: 0.115,
    bassSawVol: 0.028,
    leadVol: 0.056,
    leadType: 'square',
    arpVol: 0.028,
    arpType: 'triangle',
    arpEveryStep: false,
    bass: [
      146.83, 0, 0, 0, 146.83, 0, 185.0, 0,
      220.0, 0, 0, 0, 185.0, 0, 146.83, 0,
      98.0, 0, 0, 0, 98.0, 0, 123.47, 0,
      146.83, 0, 0, 0, 123.47, 0, 98.0, 0,
      110.0, 0, 0, 0, 110.0, 0, 138.59, 0,
      164.81, 0, 0, 0, 138.59, 0, 110.0, 0,
      146.83, 0, 185.0, 0, 220.0, 0, 146.83, 0,
      146.83, 0, 0, 0, 146.83, 0, 0, 0,
    ],
    lead: [
      587.33, 0, 587.33, 659.25, 739.99, 0, 880.0, 0,
      1174.66, 0, 0, 0, 880.0, 0, 739.99, 0,
      783.99, 0, 739.99, 659.25, 587.33, 0, 493.88, 0,
      587.33, 0, 783.99, 0, 987.77, 0, 0, 0,
      880.0, 0, 739.99, 0, 659.25, 0, 880.0, 0,
      987.77, 0, 880.0, 0, 659.25, 0, 0, 0,
      739.99, 0, 880.0, 0, 1174.66, 0, 987.77, 0,
      880.0, 0, 0, 0, 1174.66, 0, 0, 0,
    ],
    arpChords: [
      [293.66, 369.99, 440.0, 587.33], // D
      [196.0, 246.94, 293.66, 392.0], // G
      [220.0, 277.18, 329.63, 440.0], // A
      [293.66, 369.99, 440.0, 587.33], // D
    ],
  },
};

export class RetroAudio {
  private ctx: AudioContext | null = null;
  private musicGain: GainNode | null = null;
  private musicFilter: BiquadFilterNode | null = null;
  private sfxGain: GainNode | null = null;
  private muted = false;
  private musicMuted = false;
  private sfxVolume = 1;
  private musicVolume = 1;
  private musicTimer: number | null = null;
  private musicTimerStepMs = 0;
  private musicStep = 0;
  private musicActive = false;
  private musicDucked = false;
  private musicTrack: MusicTrack = 'menu';
  private musicIntensityLevel = 1;

  constructor(
    initialMuted = false,
    initialMusicMuted = false,
    initialSfxVolume = 1,
    initialMusicVolume = 1
  ) {
    this.muted = initialMuted;
    this.musicMuted = initialMusicMuted;
    this.sfxVolume = Math.max(0, Math.min(1, initialSfxVolume));
    this.musicVolume = Math.max(0, Math.min(1, initialMusicVolume));
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(m: boolean): void {
    this.muted = m;
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public isMusicMuted(): boolean {
    return this.musicMuted;
  }

  public setMusicMuted(m: boolean): void {
    this.musicMuted = m;
    if (m) {
      this.stopMusic();
    } else if (this.musicActive) {
      this.applyDucking(true);
      this.startMusicLoop();
    }
  }

  public toggleMusicMute(): boolean {
    this.setMusicMuted(!this.musicMuted);
    return this.musicMuted;
  }

  public getSfxVolume(): number {
    return this.sfxVolume;
  }

  public setSfxVolume(vol: number): void {
    const clamped = Math.max(0, Math.min(1, Number.isFinite(vol) ? vol : 1));
    this.sfxVolume = clamped;
    if (this.ctx && this.sfxGain) {
      const now = this.ctx.currentTime;
      this.sfxGain.gain.cancelScheduledValues(now);
      this.sfxGain.gain.setTargetAtTime(clamped, now, 0.015);
    }
  }

  public getMusicVolume(): number {
    return this.musicVolume;
  }

  public setMusicVolume(vol: number): void {
    const clamped = Math.max(0, Math.min(1, Number.isFinite(vol) ? vol : 1));
    this.musicVolume = clamped;
    this.applyDucking(false);
  }

  private getEffectiveStepMs(track: MusicTrack = this.musicTrack): number {
    const baseMs = TRACKS[track].stepMs;
    const stepsAboveOne = Math.max(0, Math.floor(this.musicIntensityLevel) - 1);
    const tempoMult = Math.min(1.42, 1 + stepsAboveOne * 0.035);
    return Math.max(92, Math.round(baseMs / tempoMult));
  }

  public isRunning(): boolean {
    return Boolean(this.ctx && this.ctx.state === 'running');
  }

  public unlock(): void {
    try {
      const ua =
        typeof navigator !== 'undefined'
          ? (navigator as unknown as { userActivation?: { hasBeenActive?: boolean } }).userActivation
          : undefined;
      if (ua && !ua.hasBeenActive) {
        return;
      }
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
        this.musicFilter = this.ctx.createBiquadFilter();
        this.musicFilter.type = 'lowpass';
        this.musicFilter.frequency.value = this.musicDucked ? DUCKED_FILTER_HZ : OPEN_FILTER_HZ;
        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value =
          (this.musicDucked ? DUCKED_MUSIC_GAIN : OPEN_MUSIC_GAIN) * this.musicVolume;
        this.musicFilter.connect(this.musicGain);
        this.musicGain.connect(this.ctx.destination);
        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = this.sfxVolume;
        this.sfxGain.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx
          .resume()
          .then(() => {
            if (this.musicActive && !this.musicMuted) {
              this.applyDucking(true);
              if (this.musicTimer === null) {
                this.startMusicLoop();
              }
            }
          })
          .catch(() => {
            // Ignore blocked resume errors
          });
      }
      this.applyDucking(true);
    } catch {
      // Ignore blocked audio contexts
    }
  }

  private applyDucking(immediate = false): void {
    if (!this.ctx || !this.musicGain || !this.musicFilter) return;
    const targetGain =
      (this.musicDucked ? DUCKED_MUSIC_GAIN : OPEN_MUSIC_GAIN) * this.musicVolume;
    const targetCutoff = this.musicDucked ? DUCKED_FILTER_HZ : OPEN_FILTER_HZ;
    const now = this.ctx.currentTime;
    if (immediate) {
      this.musicGain.gain.cancelScheduledValues(now);
      this.musicFilter.frequency.cancelScheduledValues(now);
      this.musicGain.gain.setValueAtTime(targetGain, now);
      this.musicFilter.frequency.setValueAtTime(targetCutoff, now);
    } else {
      // Smooth ~150ms sweep (3 * timeConstant) for click-free pause ducking
      this.musicGain.gain.setTargetAtTime(targetGain, now, 0.05);
      this.musicFilter.frequency.setTargetAtTime(targetCutoff, now, 0.05);
    }
  }

  public setMusicPlaying(active: boolean): void {
    this.setMusicState(active, this.musicTrack, this.musicDucked);
  }

  public setMusicTrack(track: MusicTrack): void {
    this.setMusicState(this.musicActive, track, this.musicDucked);
  }

  public setMusicDucked(ducked: boolean): void {
    this.setMusicState(this.musicActive, this.musicTrack, ducked);
  }

  public setMusicState(
    active: boolean,
    track: MusicTrack,
    ducked: boolean,
    intensityLevel = this.musicIntensityLevel
  ): void {
    const trackChanged = track !== this.musicTrack;
    const duckChanged = ducked !== this.musicDucked;
    const nextLevel = Math.max(1, Math.floor(intensityLevel));

    this.musicActive = active;
    this.musicTrack = track;
    this.musicDucked = ducked;
    this.musicIntensityLevel = nextLevel;

    if (duckChanged) {
      this.applyDucking(false);
    }

    if (!active || this.musicMuted) {
      this.stopMusic();
      if (trackChanged || !active) {
        this.musicStep = 0;
      }
      return;
    }

    const desiredStepMs = this.getEffectiveStepMs(track);
    if (trackChanged) {
      this.musicStep = 0;
      this.stopMusic();
      this.startMusicLoop();
    } else if (this.musicTimer === null) {
      this.startMusicLoop();
    } else if (desiredStepMs !== this.musicTimerStepMs) {
      // Seamlessly speed up/slow down without resetting phrase position
      this.stopMusic();
      this.startMusicLoop();
    }
  }

  private startMusicLoop(): void {
    if (this.musicTimer !== null) return;
    const stepMs = this.getEffectiveStepMs(this.musicTrack);
    this.musicTimerStepMs = stepMs;
    const tick = () => {
      if (!this.musicActive || this.musicMuted || !this.ctx || this.ctx.state !== 'running') return;
      const trackDef = TRACKS[this.musicTrack];
      const step = this.musicStep % trackDef.bass.length;
      const bar = Math.floor(step / 16);
      const stepInBar = step % 16;
      const beatSec = this.getEffectiveStepMs(this.musicTrack) / 1000;
      this.musicStep += 1;

      // Bass: deep sub triangle + filtered octave sawtooth sustained across rests
      const bassFreq = trackDef.bass[step];
      if (bassFreq > 0) {
        let holdSteps = 1;
        while (
          holdSteps < 4 &&
          trackDef.bass[(step + holdSteps) % trackDef.bass.length] === 0
        ) {
          holdSteps += 1;
        }
        const bassDur = beatSec * Math.min(2.6, 0.95 + holdSteps * 0.48);
        this.playMusicTone(bassFreq, 'triangle', bassDur, trackDef.bassVol, bassFreq * 0.99);
        this.playMusicTone(
          bassFreq * 2,
          'sawtooth',
          bassDur * 0.72,
          trackDef.bassSawVol,
          bassFreq * 1.98
        );
      }

      // Lead melody with moody sustained hold across rests
      const leadFreq = trackDef.lead[step];
      if (leadFreq > 0) {
        let holdSteps = 1;
        while (
          holdSteps < 4 &&
          trackDef.lead[(step + holdSteps) % trackDef.lead.length] === 0
        ) {
          holdSteps += 1;
        }
        const leadDur = beatSec * Math.min(2.8, 0.88 + holdSteps * 0.52);
        this.playMusicTone(leadFreq, trackDef.leadType, leadDur, trackDef.leadVol);
      }

      // Low-register ambient arpeggio pulse
      const chord = trackDef.arpChords[bar];
      const arpFreq = chord[stepInBar % chord.length];
      if (trackDef.arpEveryStep || stepInBar % 2 === 1) {
        this.playMusicTone(arpFreq, trackDef.arpType, beatSec * 0.9, trackDef.arpVol);
      }

      // Track-specific chiptune drum groove
      this.playMusicDrums(trackDef.drumStyle, stepInBar, bar);
    };
    if (this.ctx && this.ctx.state === 'running' && this.musicActive && !this.musicMuted) {
      tick();
    }
    this.musicTimer = window.setInterval(tick, stepMs);
  }

  private playMusicDrums(style: DrumStyle, stepInBar: number, bar: number): void {
    if (style === 'ambient') {
      // Sparse distant crypt boom and faint torch-draft hush
      if (stepInBar === 0) {
        this.playMusicTone(76, 'triangle', 0.24, 0.075, 28);
      } else if (bar % 2 === 1 && stepInBar === 8) {
        this.playMusicNoise(0.11, 0.012, 480);
      }
      return;
    }

    if (style === 'lament') {
      // Ultra-sparse mournful low toll on bar starts only
      if (stepInBar === 0) {
        this.playMusicTone(66, 'triangle', 0.42, 0.075, 28);
      } else if (stepInBar === 12 && bar === 3) {
        this.playMusicNoise(0.18, 0.009, 360);
      }
      return;
    }

    if (style === 'heroic') {
      // Heavy war-drum crypt march
      if (stepInBar === 0 || stepInBar === 8) {
        this.playMusicTone(96, 'triangle', 0.14, 0.13, 32);
        this.playMusicNoise(0.05, 0.022, 650);
      } else if (stepInBar === 12) {
        this.playMusicTone(112, 'triangle', 0.11, 0.095, 38);
      } else if (stepInBar === 4) {
        this.playMusicNoise(0.075, 0.036, 950);
      }
      return;
    }

    if (style === 'groove') {
      // Tense stalking heartbeat + muted rim ticks
      if (stepInBar === 0 || stepInBar === 6 || stepInBar === 10) {
        this.playMusicTone(104, 'triangle', 0.11, 0.115, 35);
      } else if (stepInBar === 4 || stepInBar === 12 || (bar === 3 && stepInBar === 14)) {
        this.playMusicNoise(0.05, 0.032, 1100);
      } else if (stepInBar === 2 || stepInBar === 14) {
        this.playMusicNoise(0.025, 0.014, 1800);
      }
      return;
    }

    if (style === 'shimmer') {
      // Cavernous cathedral timpani booms
      if (stepInBar === 0 || stepInBar === 10) {
        this.playMusicTone(84, 'triangle', 0.18, 0.125, 28);
      } else if (stepInBar === 8) {
        this.playMusicNoise(0.08, 0.024, 780);
      }
      return;
    }

    if (style === 'jig') {
      // Somber forest ritual tom/kick pulse
      if (stepInBar === 0 || stepInBar === 8) {
        this.playMusicTone(108, 'triangle', 0.13, 0.115, 36);
      } else if (stepInBar === 6 || stepInBar === 14) {
        this.playMusicTone(124, 'triangle', 0.09, 0.075, 48);
      } else if (stepInBar === 4 || stepInBar === 12) {
        this.playMusicNoise(0.06, 0.028, 980);
      }
      return;
    }

    if (style === 'march') {
      // Regal double-kick march with snare fill on bar 4 turnaround
      if (stepInBar === 0 || stepInBar === 2 || stepInBar === 8 || stepInBar === 10) {
        this.playMusicTone(150, 'triangle', 0.085, 0.115, 46);
      } else if (stepInBar === 4 || stepInBar === 12 || (bar === 3 && stepInBar >= 13)) {
        this.playMusicNoise(0.06, 0.052, 1800);
      } else if (stepInBar % 2 === 1) {
        this.playMusicNoise(0.02, 0.02, 3600);
      }
      return;
    }

    if (style === 'stomp') {
      // Heavy volcanic downbeat stomp + forge anvil clang on backbeats
      if (stepInBar === 0 || stepInBar === 8 || stepInBar === 11) {
        this.playMusicTone(115, 'triangle', 0.14, 0.14, 34);
        this.playMusicNoise(0.06, 0.032, 700);
      } else if (stepInBar === 4 || stepInBar === 12) {
        this.playMusicTone(420, 'square', 0.05, 0.024, 210);
        this.playMusicNoise(0.09, 0.052, 1300);
      } else if (stepInBar % 4 === 2) {
        this.playMusicNoise(0.04, 0.022, 3200);
      }
      return;
    }

    if (style === 'glacial') {
      // Crystalline ice chimes + sparse crisp snare pulse
      if (stepInBar === 0 || stepInBar === 8) {
        this.playMusicTone(124, 'triangle', 0.13, 0.105, 42);
      } else if (stepInBar === 4 || stepInBar === 12) {
        this.playMusicNoise(0.05, 0.036, 3400);
      } else if (stepInBar % 4 === 2) {
        this.playMusicTone(1396.91, 'sine', 0.04, 0.015, 1174.66);
      }
      return;
    }

    if (style === 'ritual') {
      // Hypnotic forest tom groove with shaker ticks
      if (stepInBar === 0 || stepInBar === 6 || stepInBar === 10) {
        this.playMusicTone(112, 'triangle', 0.13, 0.125, 36);
      } else if (stepInBar === 3 || stepInBar === 14) {
        this.playMusicTone(148, 'triangle', 0.09, 0.08, 62);
      } else if (stepInBar === 4 || stepInBar === 12) {
        this.playMusicNoise(0.06, 0.034, 1300);
      } else if (stepInBar % 2 === 1) {
        this.playMusicNoise(0.02, 0.016, 2800);
      }
      return;
    }

    if (style === 'fanfare') {
      // Triumphant snare march & warm timpani cadence
      if (stepInBar === 0 || stepInBar === 8) {
        this.playMusicTone(138, 'triangle', 0.16, 0.12, 48);
      } else if (stepInBar === 4 || stepInBar === 12 || (bar === 3 && stepInBar === 10)) {
        this.playMusicNoise(0.055, 0.038, 2200);
      } else if (bar === 3 && stepInBar >= 13) {
        this.playMusicNoise(0.03, 0.028, 2600);
      }
      return;
    }

    // toccata: crisp dry bone-rattle ticks & light rimshots
    if (stepInBar === 0 || stepInBar === 6 || stepInBar === 8) {
      this.playMusicTone(145, 'triangle', 0.07, 0.095, 50);
    } else if (stepInBar === 4 || stepInBar === 12) {
      this.playMusicNoise(0.035, 0.042, 2600);
    } else {
      this.playMusicNoise(0.018, 0.02, 4600);
    }
  }

  private stopMusic(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  public dispose(): void {
    this.musicActive = false;
    this.stopMusic();
    if (this.ctx) {
      void this.ctx.close().catch(() => undefined);
      this.ctx = null;
      this.musicGain = null;
      this.musicFilter = null;
      this.sfxGain = null;
    }
  }

  private playMusicTone(
    freq: number,
    type: OscillatorType,
    duration: number,
    volume: number,
    endFreq?: number
  ): void {
    if (this.musicMuted || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    const attack = Math.min(0.012, duration * 0.15);
    const holdEnd = Math.max(attack, duration * 0.65);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + attack);
    gain.gain.linearRampToValueAtTime(volume * 0.72, now + holdEnd);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.musicFilter ?? this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playMusicNoise(duration: number, volume: number, cutoff: number): void {
    if (this.musicMuted || !this.ctx || this.ctx.state !== 'running') return;
    const sampleCount = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
    const buffer = this.ctx.createBuffer(1, sampleCount, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = cutoff;

    const gain = this.ctx.createGain();
    const now = this.ctx.currentTime;
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicFilter ?? this.ctx.destination);
    source.start(now);
    source.stop(now + duration + 0.01);
  }

  private playTone(
    freq: number,
    type: OscillatorType,
    duration: number,
    volume: number,
    endFreq?: number,
    delay = 0
  ): void {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.sfxGain ?? this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playNoise(duration: number, volume: number, cutoff = 1800, delay = 0): void {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const sampleCount = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
    const buffer = this.ctx.createBuffer(1, sampleCount, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = cutoff;

    const gain = this.ctx.createGain();
    const now = this.ctx.currentTime + delay;
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain ?? this.ctx.destination);
    source.start(now);
    source.stop(now + duration + 0.01);
  }

  public sfxSwing(): void {
    const pitch = 0.92 + Math.random() * 0.16;
    this.playNoise(0.09, 0.09, 1400 * pitch);
    this.playTone(420 * pitch, 'sawtooth', 0.08, 0.04, 150 * pitch);
  }

  public sfxHit(): void {
    const pitch = 0.92 + Math.random() * 0.16;
    this.playTone(210 * pitch, 'square', 0.06, 0.075, 78 * pitch);
    this.playNoise(0.045, 0.07, 900);
  }

  public sfxEnemyPop(): void {
    const pitch = 0.92 + Math.random() * 0.16;
    this.playTone(260 * pitch, 'square', 0.05, 0.08, 520 * pitch);
    this.playTone(540 * pitch, 'triangle', 0.09, 0.065, 110 * pitch, 0.035);
    this.playNoise(0.07, 0.06, 1100, 0.01);
  }

  public sfxCrateBreak(): void {
    this.playNoise(0.11, 0.09, 850);
    this.playTone(170, 'square', 0.06, 0.055, 70);
  }

  public sfxCoin(): void {
    this.playTone(987.77, 'square', 0.06, 0.055);
    this.playTone(1318.51, 'square', 0.13, 0.06, undefined, 0.055);
  }

  public sfxXp(): void {
    const pitch = 0.94 + Math.random() * 0.14;
    this.playTone(660 * pitch, 'triangle', 0.065, 0.045, 880 * pitch);
  }

  public sfxHeart(): void {
    this.playTone(523.25, 'triangle', 0.08, 0.06);
    this.playTone(659.25, 'triangle', 0.08, 0.06, undefined, 0.06);
    this.playTone(783.99, 'triangle', 0.14, 0.065, undefined, 0.12);
  }

  public sfxDash(): void {
    this.playNoise(0.12, 0.08, 2200);
    this.playTone(310, 'triangle', 0.1, 0.045, 120);
  }

  public sfxHurt(): void {
    this.playTone(165, 'sawtooth', 0.16, 0.1, 62);
    this.playTone(115, 'square', 0.14, 0.08, 52, 0.02);
    this.playNoise(0.1, 0.08, 600);
  }

  public sfxArrow(): void {
    this.playTone(680, 'square', 0.06, 0.04, 240);
  }

  public sfxBoneThrow(): void {
    const pitch = 0.92 + Math.random() * 0.16;
    // Crisp hollow clatter + spinning air whoosh
    this.playTone(480 * pitch, 'triangle', 0.055, 0.05, 860 * pitch);
    this.playTone(320 * pitch, 'square', 0.045, 0.03, 180 * pitch, 0.03);
    this.playNoise(0.065, 0.045, 1900 * pitch);
  }

  public sfxBoneCatch(): void {
    const pitch = 0.94 + Math.random() * 0.12;
    this.playTone(540 * pitch, 'triangle', 0.035, 0.025, 290 * pitch);
  }

  public sfxBowShot(): void {
    const pitch = 0.94 + Math.random() * 0.12;
    this.playTone(760 * pitch, 'triangle', 0.07, 0.055, 290 * pitch);
    this.playNoise(0.05, 0.05, 2400);
  }

  public sfxCastBolt(): void {
    const pitch = 0.92 + Math.random() * 0.16;
    this.playTone(520 * pitch, 'sine', 0.11, 0.06, 980 * pitch);
    this.playTone(780 * pitch, 'triangle', 0.08, 0.035, 360 * pitch, 0.02);
  }

  public sfxFireball(): void {
    this.playNoise(0.16, 0.09, 780);
    this.playTone(185, 'sawtooth', 0.18, 0.07, 68);
  }

  public sfxSummon(): void {
    this.playTone(220, 'triangle', 0.14, 0.06, 330);
    this.playTone(330, 'square', 0.18, 0.045, 520, 0.06);
  }

  public sfxLightning(): void {
    this.playTone(1100, 'sawtooth', 0.07, 0.045, 220);
    this.playNoise(0.06, 0.06, 3200);
  }

  public sfxBossSlam(): void {
    this.playTone(110, 'sawtooth', 0.28, 0.11, 36);
    this.playNoise(0.24, 0.12, 480);
  }

  public sfxLavaCrack(): void {
    this.playTone(95, 'sawtooth', 0.16, 0.055, 52);
    this.playNoise(0.11, 0.05, 620);
  }

  public sfxLavaErupt(): void {
    this.playTone(135, 'triangle', 0.22, 0.075, 42);
    this.playNoise(0.22, 0.085, 1150);
  }

  public sfxLavaSizzle(): void {
    this.playNoise(0.1, 0.055, 2900);
  }

  public sfxLevelUp(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 'square', 0.11, 0.06, undefined, idx * 0.065);
    });
  }

  public sfxWaveStart(): void {
    this.playTone(293.66, 'square', 0.09, 0.045);
    this.playTone(440, 'square', 0.14, 0.055, undefined, 0.08);
  }

  public sfxGameOver(): void {
    const notes = [392, 349.23, 311.13, 261.63];
    notes.forEach((n, idx) => {
      this.playTone(n, 'sawtooth', 0.18, 0.07, n * 0.9, idx * 0.14);
    });
  }

  public sfxMenuClick(): void {
    this.playTone(587.33, 'square', 0.05, 0.04);
  }

  public sfxDoorOpen(): void {
    this.playTone(130.81, 'triangle', 0.28, 0.09, 98);
    this.playTone(261.63, 'square', 0.12, 0.045, 329.63, 0.12);
    this.playTone(392.0, 'square', 0.16, 0.05, undefined, 0.22);
  }

  public sfxWallShift(locking = false): void {
    if (locking) {
      this.playTone(110, 'sawtooth', 0.16, 0.08, 65);
      this.playNoise(0.11, 0.05, 220);
    } else {
      this.playTone(146.83, 'triangle', 0.24, 0.06, 110);
      this.playNoise(0.18, 0.03, 180);
    }
  }

  public sfxChamberWipe(): void {
    this.playTone(220, 'triangle', 0.14, 0.055, 329.63);
    this.playTone(329.63, 'triangle', 0.16, 0.05, 440, 0.09);
  }

  public sfxPowerUp(): void {
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((n, idx) => {
      this.playTone(n, 'triangle', 0.11, 0.065, n * 1.04, idx * 0.045);
    });
    this.playTone(1174.66, 'square', 0.1, 0.035, 1318.51, 0.15);
  }

  public sfxPowerUpExpire(): void {
    this.playTone(440, 'triangle', 0.12, 0.045, 293.66);
    this.playTone(293.66, 'sine', 0.16, 0.035, 196, 0.08);
  }

  public sfxCrit(): void {
    this.playTone(220, 'sawtooth', 0.09, 0.085, 64);
    this.playTone(987.77, 'square', 0.07, 0.05, 523.25, 0.01);
    this.playNoise(0.06, 0.07, 2600);
  }

  public sfxFrost(): void {
    this.playTone(1318.51, 'sine', 0.07, 0.035, 1760);
    this.playNoise(0.04, 0.03, 4200);
  }

  public sfxComboTier(tierIndex: number): void {
    const base = [440, 523.25, 659.25, 783.99, 987.77][Math.max(0, Math.min(4, tierIndex))];
    this.playTone(base, 'triangle', 0.1, 0.055, base * 1.12);
    this.playTone(base * 1.25, 'square', 0.12, 0.04, base * 1.5, 0.055);
  }

  public sfxComboBreak(): void {
    this.playTone(320, 'sawtooth', 0.11, 0.07, 140);
    this.playTone(210, 'triangle', 0.16, 0.06, 95, 0.05);
    this.playNoise(0.11, 0.065, 900);
  }

  public sfxFinisher(kind: 'knight' | 'rogue' | 'archer' | 'mage'): void {
    if (kind === 'mage') {
      this.playTone(260, 'triangle', 0.14, 0.07, 620);
      this.playTone(780, 'square', 0.1, 0.04, 340, 0.04);
      this.playNoise(0.09, 0.055, 2200);
    } else if (kind === 'archer') {
      this.playTone(540, 'triangle', 0.08, 0.06, 1280);
      this.playNoise(0.07, 0.06, 3000);
    } else if (kind === 'rogue') {
      this.playTone(760, 'square', 0.05, 0.045, 360);
      this.playTone(920, 'square', 0.06, 0.045, 420, 0.045);
      this.playNoise(0.05, 0.045, 3200);
    } else {
      this.playTone(185, 'sawtooth', 0.12, 0.08, 72);
      this.playTone(520, 'square', 0.07, 0.045, 240, 0.02);
      this.playNoise(0.08, 0.07, 1600);
    }
  }

  public sfxPurchase(): void {
    this.playTone(587.33, 'triangle', 0.07, 0.065, 880);
    this.playTone(880, 'square', 0.09, 0.045, 1174.66, 0.055);
    this.playTone(1318.51, 'sine', 0.11, 0.04, 1567.98, 0.11);
  }

  public sfxDenied(): void {
    this.playTone(165, 'square', 0.09, 0.05, 120);
    this.playTone(120, 'square', 0.09, 0.04, 98, 0.06);
  }

  public sfxShrineAccept(): void {
    this.playTone(110, 'sawtooth', 0.24, 0.085, 65);
    this.playTone(233.08, 'triangle', 0.22, 0.06, 155.56, 0.03);
    this.playNoise(0.18, 0.075, 1200);
  }

  public sfxShatter(): void {
    this.playTone(1567.98, 'triangle', 0.09, 0.06, 2349.32);
    this.playTone(1046.5, 'square', 0.08, 0.045, 523.25, 0.02);
    this.playNoise(0.09, 0.065, 4200);
  }

  public sfxThermalShock(): void {
    this.playTone(280, 'sawtooth', 0.12, 0.075, 92);
    this.playTone(987.77, 'sine', 0.1, 0.045, 440, 0.02);
    this.playNoise(0.12, 0.075, 2200);
  }

  public sfxWildfire(): void {
    this.playTone(190, 'sawtooth', 0.14, 0.075, 480);
    this.playNoise(0.14, 0.07, 1400);
  }

  public sfxFrostNova(): void {
    this.playTone(880, 'triangle', 0.11, 0.055, 1760);
    this.playTone(1318.51, 'sine', 0.14, 0.045, 659.25, 0.04);
    this.playNoise(0.08, 0.05, 3800);
  }

  public sfxComboGuard(): void {
    this.playTone(523.25, 'triangle', 0.09, 0.065, 783.99);
    this.playTone(1046.5, 'sine', 0.16, 0.05, 1318.51, 0.035);
  }

  public sfxTypeBlip(
    voice: 'narrator' | 'hero' | 'boss' | 'merchant' | 'shrine' | 'biome' = 'narrator'
  ): void {
    const jitter = 0.94 + Math.random() * 0.12;
    switch (voice) {
      case 'boss':
        this.playTone(155 * jitter, 'sawtooth', 0.042, 0.032, 118 * jitter);
        break;
      case 'merchant':
        this.playTone(390 * jitter, 'square', 0.028, 0.024, 440 * jitter);
        break;
      case 'hero':
        this.playTone(520 * jitter, 'triangle', 0.026, 0.028, 560 * jitter);
        break;
      case 'shrine':
        this.playTone(215 * jitter, 'triangle', 0.045, 0.024, 175 * jitter);
        break;
      case 'biome':
        this.playTone(280 * jitter, 'sine', 0.036, 0.022, 240 * jitter);
        break;
      default:
        this.playTone(330 * jitter, 'triangle', 0.03, 0.024, 305 * jitter);
        break;
    }
  }
}

