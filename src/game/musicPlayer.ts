import { Bar, DrumId, LeadId, readSong, Song } from './songs';

// ============================================================
// MUSIC PLAYER
// Every instrument is built once from plain oscillators into a short recording.
// A note is then one cheap playback of it, light enough for phones.
// ============================================================

const SAMPLE_RATE = 32000;
/** Enough for sounds without high tones, at half the memory. */
const DARK_SAMPLE_RATE = 16000;
/** Recordings are made this many semitones apart; notes between are sped up or slowed down. */
const SAMPLE_SPACING = 3;
const LOOKAHEAD_SECONDS = 0.25;
const TIMER_MS = 60;

type Wave = OscillatorType | 'pulse';

interface Layer {
  wave: Wave;
  gain: number;
  /** Multiple of the note's pitch. */
  ratio?: number;
  detune?: readonly number[];
  cut: number;
  /** The filter opens to here at the start of the note, then closes again. */
  peak?: number;
  attack: number;
  sustain?: number;
  /** Fades to nothing over this many seconds, like something struck. */
  decay?: number;
  /** Tones that bend this one very fast, the way 16-bit sound chips made their bite. */
  mods?: readonly Mod[];
  /** Resonance: makes the filter whistle as it closes. */
  q?: number;
}

interface Mod {
  ratio: number;
  /** Strength at the start of the note, and where it settles. */
  from: number;
  to: number;
  seconds: number;
  wave?: OscillatorType;
}

interface Instrument {
  seconds: number;
  release: number;
  dark?: boolean;
  /** Overdrive, like a guitar amplifier. */
  drive?: number;
  layers: readonly Layer[];
  vibrato?: number;
}

const LEADS: Record<LeadId, Instrument> = {
  /** A wide wall of slightly mistuned saws. */
  saw: {
    seconds: 3.4, release: 0.18, vibrato: 13, drive: 1.8,
    layers: [
      { wave: 'sawtooth', gain: 0.15, detune: [-19, -8, 0, 9, 18], cut: 2300, peak: 6000, attack: 0.012, sustain: 0.9 },
      { wave: 'square', gain: 0.13, ratio: 0.5, detune: [-6], cut: 1200, attack: 0.012, sustain: 0.9 },
    ],
  },
  /** Hollow and metallic, like something ringing far away. */
  cold: {
    seconds: 3.6, release: 0.3, vibrato: 14, drive: 1.2,
    layers: [
      { wave: 'sine', gain: 0.31, detune: [-6, 6], cut: 4200, attack: 0.01, sustain: 0.8, mods: [{ ratio: 2, from: 2.4, to: 0.7, seconds: 0.2 }] },
      { wave: 'sawtooth', gain: 0.07, detune: [-10, 10], cut: 1500, peak: 3400, attack: 0.02, sustain: 0.8 },
    ],
  },
  /** A rough church organ. */
  grave: {
    seconds: 3.4, release: 0.2, vibrato: 6, drive: 2,
    layers: [
      { wave: 'square', gain: 0.13, detune: [-7, 7], cut: 2400, attack: 0.015, sustain: 0.95 },
      { wave: 'sawtooth', gain: 0.1, ratio: 0.5, detune: [-5, 5], cut: 1500, attack: 0.02, sustain: 0.95 },
      { wave: 'sine', gain: 0.09, ratio: 3, cut: 6000, attack: 0.02, sustain: 0.9 },
    ],
  },
};

const PARTS = {
  growl: {
    seconds: 1.3, release: 0.025, drive: 4.5,
    layers: [
      { wave: 'sawtooth', gain: 0.24, detune: [-11, 10], cut: 950, peak: 4200, q: 3, attack: 0.002, sustain: 0.8 },
      { wave: 'square', gain: 0.2, cut: 380, attack: 0.002, sustain: 0.95 },
    ],
  },
  stab: {
    seconds: 1.6, release: 0.12, drive: 2,
    layers: [{ wave: 'sawtooth', gain: 0.2, detune: [-14, 0, 13], cut: 900, peak: 4200, attack: 0.003, sustain: 0.7 }],
  },
  acid: {
    seconds: 0.4, release: 0.04, drive: 1.8,
    layers: [{ wave: 'sawtooth', gain: 0.26, detune: [-7, 7], cut: 700, peak: 3400, q: 6, attack: 0.002, decay: 0.32 }],
  },
  choir: {
    seconds: 3.7, release: 0.9, dark: true,
    layers: [
      { wave: 'sawtooth', gain: 0.013, detune: [-9, 8], cut: 850, attack: 0.45, sustain: 0.9 },
      { wave: 'triangle', gain: 0.013, detune: [-6, 5], cut: 900, attack: 0.45, sustain: 0.9 },
    ],
  },
} satisfies Record<string, Instrument>;

type PartId = keyof typeof PARTS;
type InstrumentId = LeadId | PartId;
const INSTRUMENTS: Record<InstrumentId, Instrument> = { ...LEADS, ...PARTS };

interface Drum {
  seconds: number;
  dark?: boolean;
  /** A pitch falling from one frequency to another. */
  tone?: { from: number; to: number; gain: number; seconds: number; wave?: OscillatorType };
  noise?: { filter: BiquadFilterType; hz: number; q?: number; gain: number; seconds: number };
  drive?: number;
  /** Stays loud, then stops dead, like the huge drums of the eighties. */
  gated?: boolean;
  /** Metal ring made of steady tones. */
  ring?: { hz: readonly number[]; gain: number; seconds: number };
}

const DRUMS: Record<DrumId, Drum> = {
  boom: { seconds: 0.34, drive: 4, tone: { from: 260, to: 43, gain: 1, seconds: 0.33 }, noise: { filter: 'bandpass', hz: 3200, gain: 0.6, seconds: 0.014 } },
  crack: { seconds: 0.36, drive: 3, gated: true, tone: { from: 260, to: 150, gain: 0.55, seconds: 0.2, wave: 'triangle' }, noise: { filter: 'bandpass', hz: 1900, q: 0.3, gain: 0.55, seconds: 0.34 } },
  tick: { seconds: 0.06, noise: { filter: 'highpass', hz: 7000, gain: 0.3, seconds: 0.045 } },
  open: { seconds: 0.24, noise: { filter: 'highpass', hz: 6500, gain: 0.26, seconds: 0.22 } },
  crash: { seconds: 1.6, noise: { filter: 'highpass', hz: 3800, gain: 0.42, seconds: 1.5 }, ring: { hz: [3170, 4210, 5630, 7440], gain: 0.02, seconds: 1.1 } },
  hiTom: { seconds: 0.26, drive: 2.4, tone: { from: 420, to: 165, gain: 0.75, seconds: 0.25 }, noise: { filter: 'bandpass', hz: 1800, gain: 0.25, seconds: 0.02 } },
  midTom: { seconds: 0.3, drive: 2.4, tone: { from: 300, to: 112, gain: 0.8, seconds: 0.29 }, noise: { filter: 'bandpass', hz: 1500, gain: 0.25, seconds: 0.02 } },
  floorTom: { seconds: 0.36, drive: 2.4, tone: { from: 215, to: 74, gain: 0.9, seconds: 0.35 }, noise: { filter: 'bandpass', hz: 1200, gain: 0.25, seconds: 0.02 } },
  anvil: { seconds: 0.6, noise: { filter: 'bandpass', hz: 3200, q: 1, gain: 0.12, seconds: 0.05 }, ring: { hz: [523, 1187, 1893, 2741], gain: 0.03, seconds: 0.55 } },
};

/** Where each sound sits: left to right, and how much hall and echo it gets. */
const MIX: Record<string, { pan: number; hall: number; echo: number }> = {
  choirL: { pan: -0.45, hall: 0.7, echo: 0 },
  choir: { pan: 0, hall: 0.7, echo: 0 },
  choirR: { pan: 0.45, hall: 0.7, echo: 0 },
  hits: { pan: 0, hall: 0, echo: 0 },
  snap: { pan: 0, hall: 0.3, echo: 0 },
  cymbals: { pan: 0.22, hall: 0.03, echo: 0 },
  tomL: { pan: -0.4, hall: 0.08, echo: 0 },
  tomR: { pan: 0.4, hall: 0.08, echo: 0 },
  solo: { pan: 0, hall: 0.3, echo: 0.36 },
  growl: { pan: 0, hall: 0, echo: 0 },
  stabL: { pan: -0.4, hall: 0.2, echo: 0.22 },
  stabR: { pan: 0.4, hall: 0.2, echo: 0.22 },
  beepL: { pan: -0.7, hall: 0, echo: 0.12 },
  beepR: { pan: 0.7, hall: 0, echo: 0.12 },
};
const DRUM_CHANNEL: Record<DrumId, string> = {
  boom: 'hits', crack: 'snap', tick: 'cymbals', open: 'cymbals', crash: 'cymbals',
  hiTom: 'tomL', midTom: 'hits', floorTom: 'tomR', anvil: 'tomL',
};

/** These sink under every kick, which is what makes the beat feel heavy. */
const PUMPED = new Set(['growl', 'solo', 'stabL', 'stabR', 'beepL', 'beepR', 'choirL', 'choir', 'choirR']);

/** Volumes of the dark songs, set by measuring the finished mix. */
const LOUD = { solo: 0.2, bass: 0.155, stab: 0.1, acid: 0.23, pad: 2.6, drums: 0.33 };

// ------------------------------------------------------------
// From a song to a list of sounds for every step
// ------------------------------------------------------------

export interface Cue {
  sample: string;
  channel: string;
  /** Playback speed; 1 is the pitch it was recorded at. */
  rate: number;
  gain: number;
  /** Length in steps. 0 rings out by itself. */
  steps: number;
  release: number;
}

export interface Score {
  steps: readonly (readonly Cue[])[];
  samples: readonly string[];
}

function noteCue(id: InstrumentId, channel: string, midi: number, steps: number, gain = 1): Cue {
  const base = Math.round(midi / SAMPLE_SPACING) * SAMPLE_SPACING;
  return {
    sample: `${id}:${base}`,
    channel,
    rate: 2 ** ((midi - base) / 12),
    gain,
    steps,
    release: INSTRUMENTS[id].release,
  };
}

const upTo = (midi: number, lowest: number): number => {
  while (midi < lowest) midi += 12;
  return midi;
};

/** Darksynth: a distorted pulsing bass, huge drums, cold arpeggios and wide leads. */
function addBar(bar: Bar, song: Song, out: Cue[][]): void {
  const { layers, chord, index } = bar;
  const low = chord[0] > 47 ? chord[0] - 12 : chord[0];
  const minor = chord[1] - chord[0] === 3;
  const voices = [0, minor ? 3 : 4, 7].map((v) => upTo(low + v, 53));
  const add = (step: number, cue: Cue) => out[step].push(cue);
  const pick = (lines?: readonly string[]) => lines?.[index % lines.length] ?? '';
  const hold = (line: string, step: number) => {
    let steps = 1;
    while (line[step + steps] === '-') steps++;
    return steps;
  };
  // Lines are written for minor chords; a third follows the chord
  const interval = (symbol: string) => {
    const value = parseInt(symbol, 16);
    return value % 12 === 3 && !minor ? value + 1 : value;
  };
  const bass = pick(layers.lines);
  const stabs = pick(layers.stabs);
  const acid = pick(layers.acid);

  for (const { step, steps, midi } of bar.melody) {
    add(step, noteCue(song.lead, 'solo', midi, steps * 0.95, LOUD.solo));
    if (layers.double) add(step, noteCue(song.lead, 'solo', midi - 12, steps * 0.95, LOUD.solo * 0.6));
  }
  if (layers.pad) {
    for (const half of [0, 8]) {
      voices.forEach((v, i) => add(half, noteCue('choir', ['choirL', 'choir', 'choirR'][i], v, 8.4, LOUD.pad)));
    }
  }
  const drums = bar.last && layers.fill ? layers.fill : layers.drums;
  for (let i = 0; i < 16; i++) {
    if (/[0-9a-f]/.test(bass[i] ?? '')) {
      add(i, noteCue('growl', 'growl', low + interval(bass[i]), hold(bass, i) * 0.82, LOUD.bass));
    }
    if (stabs[i] === 'x') {
      voices.forEach((v, n) => add(i, noteCue('stab', n % 2 ? 'stabR' : 'stabL', v, hold(stabs, i) * 0.9, LOUD.stab)));
    }
    if (/[0-9a-f]/.test(acid[i] ?? '')) {
      add(i, noteCue('acid', i % 4 < 2 ? 'beepL' : 'beepR', upTo(low, 48) + interval(acid[i]), 0, LOUD.acid));
    }
    for (const [drum, rhythm] of Object.entries(drums ?? {}) as [DrumId, string][]) {
      const gain = { X: 1, x: 0.72, o: 0.34 }[rhythm[i]];
      if (gain) add(i, { sample: `drum:${drum}`, channel: DRUM_CHANNEL[drum], rate: 1, gain: gain * LOUD.drums, steps: 0, release: 0 });
    }
  }
  if (bar.first && layers.drums) add(0, { sample: 'drum:crash', channel: 'cymbals', rate: 0.85, gain: LOUD.drums * 0.6, steps: 0, release: 0 });
}

export function writeScore(song: Song): Score {
  const steps = readSong(song).flatMap((bar) => {
    const out: Cue[][] = Array.from({ length: 16 }, () => []);
    addBar(bar, song, out);
    return out;
  });
  return { steps, samples: [...new Set(steps.flat().map((c) => c.sample))] };
}

// ------------------------------------------------------------
// Recording the instruments
// ------------------------------------------------------------

function fillNoise(data: Float32Array): void {
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
}

/** Overdrive: loud parts are squashed, which adds grit. */
function makeDrive(ctx: BaseAudioContext, amount: number): AudioNode {
  const shaper = ctx.createWaveShaper();
  shaper.curve = Float32Array.from({ length: 2049 }, (_, i) => Math.tanh((i / 1024 - 1) * amount));
  shaper.oversample = '2x';
  shaper.connect(ctx.destination);
  return shaper;
}

function recordNote(ctx: BaseAudioContext, inst: Instrument, midi: number): void {
  const target = inst.drive ? makeDrive(ctx, inst.drive) : ctx.destination;
  recordVoice(ctx, inst, midi, target);
}

function recordVoice(ctx: BaseAudioContext, inst: Instrument, midi: number, target: AudioNode): void {
  const hz = 440 * 2 ** ((midi - 69) / 12);
  let vibrato: GainNode | null = null;
  if (inst.vibrato) {
    const lfo = ctx.createOscillator();
    vibrato = ctx.createGain();
    lfo.frequency.value = 5.1;
    vibrato.gain.setValueAtTime(0, 0);
    vibrato.gain.setValueAtTime(0, 0.35);
    vibrato.gain.linearRampToValueAtTime(inst.vibrato, 0.8);
    lfo.connect(vibrato);
    lfo.start();
  }
  for (const layer of inst.layers) {
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    filter.type = 'lowpass';
    filter.Q.value = layer.q ?? 1;
    filter.frequency.setValueAtTime(layer.cut, 0);
    if (layer.peak) {
      filter.frequency.linearRampToValueAtTime(layer.peak, layer.attack + 0.03);
      filter.frequency.setTargetAtTime(layer.cut, layer.attack + 0.03, 0.22);
    }
    gain.gain.setValueAtTime(0, 0);
    gain.gain.linearRampToValueAtTime(layer.gain, layer.attack);
    if (layer.decay) gain.gain.setTargetAtTime(0, layer.attack, layer.decay / 5);
    else gain.gain.setTargetAtTime(layer.gain * (layer.sustain ?? 0.75), layer.attack, 0.15);
    for (const detune of layer.detune ?? [0]) {
      const osc = ctx.createOscillator();
      if (layer.wave === 'pulse') {
        const real = new Float32Array(24);
        for (let k = 1; k < 24; k++) real[k] = (2 / (k * Math.PI)) * Math.sin(Math.PI * k * 0.25);
        osc.setPeriodicWave(ctx.createPeriodicWave(real, new Float32Array(24)));
      } else {
        osc.type = layer.wave;
      }
      osc.frequency.value = hz * (layer.ratio ?? 1);
      osc.detune.value = detune;
      vibrato?.connect(osc.detune);
      for (const mod of layer.mods ?? []) {
        const bend = ctx.createOscillator();
        const depth = ctx.createGain();
        const modHz = osc.frequency.value * mod.ratio;
        bend.type = mod.wave ?? 'sine';
        bend.frequency.value = modHz;
        bend.detune.value = detune;
        depth.gain.setValueAtTime(modHz * mod.from, 0);
        depth.gain.setTargetAtTime(modHz * mod.to, 0, mod.seconds);
        bend.connect(depth);
        depth.connect(osc.frequency);
        bend.start();
      }
      osc.connect(filter);
      osc.start();
    }
    filter.connect(gain);
    gain.connect(target);
  }
}

function recordDrum(ctx: BaseAudioContext, drum: Drum): void {
  const target = drum.drive ? makeDrive(ctx, drum.drive) : ctx.destination;
  const fade = (peak: number, seconds: number): GainNode => {
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, 0);
    gain.gain.linearRampToValueAtTime(peak, 0.002);
    if (drum.gated && seconds > 0.3) {
      gain.gain.exponentialRampToValueAtTime(peak * 0.3, 0.07);
      gain.gain.linearRampToValueAtTime(peak * 0.2, seconds * 0.8);
      gain.gain.linearRampToValueAtTime(0, seconds);
    } else {
      gain.gain.exponentialRampToValueAtTime(0.0004, seconds);
    }
    gain.connect(target);
    return gain;
  };
  if (drum.tone) {
    const osc = ctx.createOscillator();
    osc.type = drum.tone.wave ?? 'sine';
    osc.frequency.setValueAtTime(drum.tone.from, 0);
    osc.frequency.exponentialRampToValueAtTime(drum.tone.to, drum.tone.seconds * 0.45);
    osc.connect(fade(drum.tone.gain, drum.tone.seconds));
    osc.start();
    osc.stop(drum.tone.seconds);
  }
  if (drum.noise) {
    const buffer = ctx.createBuffer(1, Math.ceil(drum.noise.seconds * SAMPLE_RATE), SAMPLE_RATE);
    fillNoise(buffer.getChannelData(0));
    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    source.buffer = buffer;
    filter.type = drum.noise.filter;
    filter.frequency.value = drum.noise.hz;
    filter.Q.value = drum.noise.q ?? 0.8;
    source.connect(filter);
    filter.connect(fade(drum.noise.gain, drum.noise.seconds));
    source.start();
  }
  if (drum.ring) {
    const out = fade(drum.ring.gain, drum.ring.seconds);
    for (const hz of drum.ring.hz) {
      const osc = ctx.createOscillator();
      osc.frequency.value = hz;
      osc.connect(out);
      osc.start();
      osc.stop(drum.ring.seconds);
    }
  }
}

function record(name: string): Promise<AudioBuffer> {
  const [id, detail] = name.split(':');
  const drum = id === 'drum' ? DRUMS[detail as DrumId] : null;
  const { seconds, dark = false } = drum ?? INSTRUMENTS[id as InstrumentId];
  const rate = dark ? DARK_SAMPLE_RATE : SAMPLE_RATE;
  const ctx = new OfflineAudioContext(1, Math.ceil(seconds * rate), rate);
  if (drum) recordDrum(ctx, drum);
  else recordNote(ctx, INSTRUMENTS[id as InstrumentId], Number(detail));
  return ctx.startRendering();
}

// ------------------------------------------------------------
// Playing
// ------------------------------------------------------------

export class MusicPlayer {
  private samples = new Map<string, AudioBuffer | Promise<AudioBuffer>>();
  private channels = new Map<string, GainNode>();
  private echoTime: DelayNode;
  private out: GainNode;
  private pump: GainNode;
  private score: Score | null = null;
  private step = 0;
  private nextTime = 0;
  private stepSeconds = 0.2;
  private timer: ReturnType<typeof setInterval> | null = null;
  private live = new Set<{ source: AudioBufferSourceNode; gain: GainNode }>();

  constructor(
    private ctx: BaseAudioContext,
    destination: AudioNode
  ) {
    this.out = ctx.createGain();
    this.pump = ctx.createGain();
    this.pump.connect(this.out);
    const comp = ctx.createDynamicsCompressor();
    const shelf = ctx.createBiquadFilter();
    comp.threshold.value = -16;
    comp.ratio.value = 3;
    comp.attack.value = 0.01;
    comp.release.value = 0.2;
    shelf.type = 'highshelf';
    shelf.frequency.value = 1800;
    shelf.gain.value = 5;
    this.out.connect(comp);
    comp.connect(shelf);
    shelf.connect(destination);

    const hall = ctx.createGain();
    const hallCut = ctx.createBiquadFilter();
    const reverb = ctx.createConvolver();
    const hallGain = ctx.createGain();
    hallCut.type = 'highpass';
    hallCut.frequency.value = 180;
    hallGain.gain.value = 0.75;
    // One channel in and out keeps this cheap; a late copy on one side makes it wide
    hall.channelCount = 1;
    hall.channelCountMode = 'explicit';
    reverb.buffer = this.makeHall(1.5);
    hall.connect(hallCut);
    hallCut.connect(reverb);
    reverb.connect(hallGain);
    for (const [side, delay] of [[-0.8, 0], [0.8, 0.023]]) {
      const pan = ctx.createStereoPanner();
      const late = ctx.createDelay(0.1);
      pan.pan.value = side;
      late.delayTime.value = delay;
      hallGain.connect(late);
      late.connect(pan);
      pan.connect(this.out);
    }

    this.echoTime = ctx.createDelay(2);
    const echoCut = ctx.createBiquadFilter();
    const again = ctx.createGain();
    const echoPan = ctx.createStereoPanner();
    echoCut.type = 'lowpass';
    echoCut.frequency.value = 2200;
    again.gain.value = 0.34;
    echoPan.pan.value = 0.35;
    this.echoTime.connect(echoCut);
    echoCut.connect(again);
    again.connect(this.echoTime);
    echoCut.connect(echoPan);
    echoPan.connect(this.out);

    for (const [name, mix] of Object.entries(MIX)) {
      const channel = ctx.createGain();
      const pan = ctx.createStereoPanner();
      pan.pan.value = mix.pan;
      channel.connect(pan);
      pan.connect(PUMPED.has(name) ? this.pump : this.out);
      for (const [amount, target] of [[mix.hall, hall], [mix.echo, this.echoTime]] as const) {
        if (!amount) continue;
        const send = ctx.createGain();
        send.gain.value = amount;
        pan.connect(send);
        send.connect(target);
      }
      this.channels.set(name, channel);
    }
  }

  /** The sound of a stone hall: noise that fades and gets darker. */
  private makeHall(seconds: number): AudioBuffer {
    const { sampleRate } = this.ctx;
    const buffer = this.ctx.createBuffer(1, Math.floor(seconds * sampleRate), sampleRate);
    const data = buffer.getChannelData(0);
    fillNoise(data);
    let smooth = 0;
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length;
      smooth += (0.55 - 0.45 * t) * (data[i] - smooth);
      data[i] = smooth * (1 - t) ** 2.6 * Math.min(1, i / 600);
    }
    return buffer;
  }

  private async load(name: string): Promise<void> {
    let sample = this.samples.get(name);
    if (!sample) {
      sample = record(name);
      this.samples.set(name, sample);
    }
    this.samples.set(name, await sample);
  }

  /** Records what a song needs, a few sounds at a time. */
  public async prepare(score: Score): Promise<void> {
    const names = [...score.samples];
    const worker = async () => {
      for (let name = names.shift(); name; name = names.shift()) await this.load(name);
    };
    await Promise.all([worker(), worker(), worker()]);
  }

  public setStepSeconds(seconds: number): void {
    this.stepSeconds = seconds;
    // Echoes land three steps later, in time with the song
    this.echoTime.delayTime.setTargetAtTime(Math.min(1.9, seconds * 3), this.ctx.currentTime, 0.05);
  }

  /** Starts or continues a song; `fromStart` begins at the first bar. */
  public play(score: Score, stepSeconds: number, fromStart: boolean): void {
    this.stop();
    if (fromStart || score !== this.score) this.step = 0;
    this.score = score;
    this.setStepSeconds(stepSeconds);
    this.nextTime = 0;
    this.timer = setInterval(this.schedule, TIMER_MS);
    void this.prepare(score).catch(() => undefined).then(this.schedule);
  }

  private schedule = (): void => {
    const { score, ctx } = this;
    if (!score || this.timer === null || ctx.state !== 'running') return;
    if (!score.samples.every((s) => this.samples.get(s) instanceof AudioBuffer)) return;
    // After a pause (or a sleeping tab) carry on from now instead of catching up
    if (this.nextTime < ctx.currentTime) this.nextTime = ctx.currentTime + 0.06;
    while (this.nextTime < ctx.currentTime + LOOKAHEAD_SECONDS) {
      this.playStep(score, this.step, this.nextTime);
      this.step = (this.step + 1) % score.steps.length;
      this.nextTime += this.stepSeconds;
    }
  };

  private duck(time: number): void {
    const { gain } = this.pump;
    gain.setTargetAtTime(0.3, time, 0.006);
    gain.setTargetAtTime(1, time + 0.05, 0.07);
  }

  public playStep(score: Score, step: number, time: number): void {
    for (const cue of score.steps[step]) {
      if (cue.sample === 'drum:boom') this.duck(time);
      const buffer = this.samples.get(cue.sample);
      const channel = this.channels.get(cue.channel);
      if (!(buffer instanceof AudioBuffer) || !channel) continue;
      const source = this.ctx.createBufferSource();
      const gain = this.ctx.createGain();
      source.buffer = buffer;
      source.playbackRate.value = cue.rate;
      gain.gain.setValueAtTime(cue.gain, time);
      source.start(time);
      if (cue.steps > 0) {
        const end = time + cue.steps * this.stepSeconds;
        gain.gain.setTargetAtTime(0, end, cue.release / 3);
        source.stop(end + cue.release * 2);
      }
      source.connect(gain);
      gain.connect(channel);
      const voice = { source, gain };
      this.live.add(voice);
      source.onended = () => {
        gain.disconnect();
        this.live.delete(voice);
      };
    }
  }

  public stop(): void {
    if (this.timer !== null) clearInterval(this.timer);
    this.timer = null;
    const now = this.ctx.currentTime;
    for (const { source, gain } of this.live) {
      gain.gain.cancelScheduledValues(now);
      gain.gain.setTargetAtTime(0, now, 0.04);
      source.stop(now + 0.25);
    }
  }
}
