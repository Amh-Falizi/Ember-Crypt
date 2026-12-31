/**
 * Procedural Web Audio 8-bit synthesizer for Ember Crypt.
 * Zero external audio files. The songs are in songs.ts and played by musicPlayer.ts.
 */

import { MusicPlayer, Score, writeScore } from './musicPlayer';
import { SONGS } from './songs';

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

const OPEN_MUSIC_GAIN = 0.52;
const DUCKED_MUSIC_GAIN = 0.22;
const OPEN_FILTER_HZ = 14000;
const DUCKED_FILTER_HZ = 700;

/** Length of a sixteenth note at the start of a run; later waves play faster. */
const STEP_MS: Record<MusicTrack, number> = {
  menu: 200,
  gameover: 214,
  char_knight: 140,
  char_rogue: 125,
  char_mage: 150,
  char_archer: 132,
  boss_crypt_knight: 125,
  boss_magma_golem: 160,
  boss_bone_lich: 130,
  boss_frost_warden: 136,
  boss_briar_sovereign: 142,
  boss_ember_tyrant: 117,
  victory: 167,
};

export class RetroAudio {
  private ctx: AudioContext | null = null;
  private musicGain: GainNode | null = null;
  private musicFilter: BiquadFilterNode | null = null;
  private sfxGain: GainNode | null = null;
  private output: DynamicsCompressorNode | null = null;
  private sfxClean: AudioNode | null = null;
  private sfxDrive: AudioNode | null = null;
  private noise: AudioBuffer | null = null;
  private lastPlayed = new Map<string, number>();
  private muted = false;
  private musicMuted = false;
  private sfxVolume = 1;
  private musicVolume = 1;
  private player: MusicPlayer | null = null;
  private scores = new Map<MusicTrack, Score>();
  private musicPlaying = false;
  private musicStepMs = 0;
  private musicFromStart = true;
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
    const baseMs = STEP_MS[track];
    const stepsAboveOne = Math.max(0, Math.floor(this.musicIntensityLevel) - 1);
    const tempoMult = Math.min(1.12, 1 + stepsAboveOne * 0.01);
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
        this.musicGain.connect(this.connectOutput(this.ctx));
        this.player = new MusicPlayer(this.ctx, this.musicFilter);
        void this.warmUpMusic();
        this.connectSfx(this.ctx);
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx
          .resume()
          .then(() => {
            if (this.musicActive && !this.musicMuted) {
              this.applyDucking(true);
              this.startMusicLoop();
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
        this.musicFromStart = true;
      }
      return;
    }

    if (trackChanged) {
      this.stopMusic();
      this.musicFromStart = true;
    }
    if (!this.musicPlaying) {
      this.startMusicLoop();
      return;
    }
    const stepMs = this.getEffectiveStepMs();
    if (stepMs !== this.musicStepMs) {
      // Speeds up or slows down without losing its place
      this.musicStepMs = stepMs;
      this.player?.setStepSeconds(stepMs / 1000);
    }
  }

  private getScore(track: MusicTrack): Score {
    let score = this.scores.get(track);
    if (!score) {
      score = writeScore(SONGS[track]);
      this.scores.set(track, score);
    }
    return score;
  }

  private startMusicLoop(): void {
    if (this.musicPlaying || !this.player) return;
    this.musicPlaying = true;
    this.musicStepMs = this.getEffectiveStepMs();
    this.player.play(this.getScore(this.musicTrack), this.musicStepMs / 1000, this.musicFromStart);
    this.musicFromStart = false;
  }

  private stopMusic(): void {
    this.musicPlaying = false;
    this.player?.stop();
  }

  /** Gets the other songs ready in the background, so a boss never waits for music. */
  private async warmUpMusic(): Promise<void> {
    const { player } = this;
    try {
      await player?.prepare(this.getScore(this.musicTrack));
      for (const track of Object.keys(SONGS) as MusicTrack[]) {
        if (this.player !== player) return;
        await player?.prepare(this.getScore(track));
      }
    } catch {
      // Songs that could not be prepared are tried again when they play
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
      this.player = null;
      this.sfxGain = null;
      this.output = null;
      this.sfxClean = null;
      this.sfxDrive = null;
      this.noise = null;
      this.lastPlayed.clear();
    }
  }

  /** Music and effects meet here, so that a big hit over a loud song does not crackle. */
  private connectOutput(ctx: BaseAudioContext): AudioNode {
    this.output = ctx.createDynamicsCompressor();
    this.output.threshold.value = -3;
    this.output.knee.value = 0;
    this.output.ratio.value = 20;
    this.output.attack.value = 0.001;
    this.output.release.value = 0.08;
    this.output.connect(ctx.destination);
    return this.output;
  }

  /** Effects go through a limiter, and the heavy ones through distortion before that. */
  private connectSfx(ctx: BaseAudioContext): void {
    this.sfxGain = ctx.createGain();
    this.sfxGain.gain.value = this.sfxVolume;
    this.sfxGain.connect(this.output ?? ctx.destination);

    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -9;
    limiter.knee.value = 6;
    limiter.ratio.value = 12;
    limiter.attack.value = 0.002;
    limiter.release.value = 0.12;
    // Loud enough to land over the music without drowning it
    const trim = ctx.createGain();
    trim.gain.value = 0.5;
    limiter.connect(trim);
    trim.connect(this.sfxGain);
    this.sfxClean = limiter;

    const shaper = ctx.createWaveShaper();
    shaper.curve = Float32Array.from({ length: 2049 }, (_, i) => Math.tanh((i / 1024 - 1) * 3.4));
    shaper.oversample = '2x';
    const dull = ctx.createBiquadFilter();
    dull.type = 'lowpass';
    dull.frequency.value = 5200;
    const level = ctx.createGain();
    level.gain.value = 0.42;
    shaper.connect(dull);
    dull.connect(level);
    level.connect(limiter);
    this.sfxDrive = shaper;

    this.noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = this.noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }

  /** A volume that rises fast and dies away, feeding the clean or the distorted path. */
  private envelope(at: number, seconds: number, volume: number, attack: number, drive: boolean): GainNode {
    const gain = this.ctx!.createGain();
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.linearRampToValueAtTime(volume, at + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + Math.max(attack + 0.01, seconds));
    gain.connect((drive ? this.sfxDrive : this.sfxClean) ?? this.ctx!.destination);
    return gain;
  }

  private canPlay(): boolean {
    return !this.muted && this.ctx?.state === 'running';
  }

  /** False when this sound started a moment ago: a blow that lands on ten foes is still one blow. */
  private once(name: string, seconds = 0.03): boolean {
    if (!this.canPlay()) return false;
    const now = this.ctx!.currentTime;
    if (now - (this.lastPlayed.get(name) ?? -1) < seconds) return false;
    this.lastPlayed.set(name, now);
    return true;
  }

  private playTone(
    freq: number,
    type: OscillatorType,
    duration: number,
    volume: number,
    endFreq?: number,
    delay = 0
  ): void {
    if (!this.canPlay()) return;
    const at = this.ctx!.currentTime + delay;
    const osc = this.ctx!.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, at);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), at + duration);
    }
    osc.connect(this.envelope(at, duration, volume, 0.008, false));
    osc.start(at);
    osc.stop(at + duration + 0.02);
  }

  /** A distorted drum hit: the pitch drops at once and the low end rings on. */
  private thump(from: number, to: number, seconds: number, volume: number, delay = 0): void {
    if (!this.canPlay()) return;
    const at = this.ctx!.currentTime + delay;
    const osc = this.ctx!.createOscillator();
    osc.frequency.setValueAtTime(from, at);
    osc.frequency.exponentialRampToValueAtTime(to, at + seconds * 0.4);
    osc.connect(this.envelope(at, seconds, volume, 0.002, true));
    osc.start(at);
    osc.stop(at + seconds + 0.02);
  }

  /** Two saws slightly out of tune, muffled and distorted: the snarl of the music's bass. */
  private growl(from: number, to: number, seconds: number, volume: number, cutoff = 900, delay = 0, attack = 0.006): void {
    if (!this.canPlay()) return;
    const ctx = this.ctx!;
    const at = ctx.currentTime + delay;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 4;
    filter.frequency.setValueAtTime(cutoff, at);
    filter.frequency.exponentialRampToValueAtTime(Math.max(90, cutoff * 0.25), at + seconds);
    filter.connect(this.envelope(at, seconds, volume, attack, true));
    for (const detune of [-14, 14]) {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.detune.value = detune;
      osc.frequency.setValueAtTime(from, at);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), at + seconds);
      osc.connect(filter);
      osc.start(at);
      osc.stop(at + seconds + 0.02);
    }
  }

  /** Filtered noise that sweeps from one pitch to another: air, grit, rubble or fire. */
  private air(
    type: BiquadFilterType,
    from: number,
    to: number,
    seconds: number,
    volume: number,
    delay = 0,
    attack = 0.003,
    drive = false
  ): void {
    if (!this.canPlay() || !this.noise) return;
    const ctx = this.ctx!;
    const at = ctx.currentTime + delay;
    const source = ctx.createBufferSource();
    source.buffer = this.noise;
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.Q.value = type === 'bandpass' ? 1.1 : 0.7;
    filter.frequency.setValueAtTime(from, at);
    filter.frequency.exponentialRampToValueAtTime(Math.max(40, to), at + seconds);
    source.connect(filter);
    filter.connect(this.envelope(at, seconds, volume, attack, drive));
    source.start(at, Math.random());
    source.stop(at + seconds + 0.02);
  }

  /** Struck metal: tones that do not belong to one chord. */
  private metal(hz: number, seconds: number, volume: number, delay = 0): void {
    for (const [ratio, level] of [[1, 1], [2.27, 0.7], [3.62, 0.5], [5.24, 0.3]]) {
      this.playTone(hz * ratio, 'sine', seconds / Math.sqrt(ratio), volume * level, undefined, delay);
    }
  }

  private vary(amount = 0.08): number {
    return 1 + (Math.random() * 2 - 1) * amount;
  }

  public sfxSwing(): void {
    const p = this.vary();
    this.air('bandpass', 700 * p, 2600 * p, 0.13, 0.34, 0, 0.03);
    this.growl(120 * p, 62 * p, 0.1, 0.1, 500);
  }

  public sfxHammer(): void {
    const p = this.vary();
    this.air('bandpass', 320 * p, 1100 * p, 0.17, 0.4, 0, 0.06);
    this.thump(170 * p, 34, 0.3, 0.7, 0.05);
    this.growl(82 * p, 41 * p, 0.2, 0.18, 420, 0.04);
  }

  public sfxSlice(): void {
    const p = this.vary();
    this.air('bandpass', 1300 * p, 5200 * p, 0.14, 0.4, 0, 0.018);
    this.metal(932 * p, 0.14, 0.035, 0.02);
  }

  public sfxFlameBurst(): void {
    if (!this.once('flame')) return;
    const p = this.vary();
    this.air('lowpass', 420 * p, 2300 * p, 0.3, 0.42, 0, 0.03, true);
    this.growl(73 * p, 110 * p, 0.2, 0.2, 800);
  }

  public sfxCrossbow(): void {
    if (!this.once('crossbow')) return;
    const p = this.vary();
    this.thump(260 * p, 52, 0.15, 0.7);
    this.air('bandpass', 2600 * p, 700, 0.12, 0.4, 0, 0.001, true);
    this.metal(233 * p, 0.12, 0.05, 0.03);
  }

  public sfxHit(): void {
    if (!this.once('hit')) return;
    const p = this.vary();
    this.thump(300 * p, 62 * p, 0.13, 0.5);
    this.air('bandpass', 1500 * p, 700, 0.06, 0.4, 0, 0.001, true);
  }

  public sfxEnemyPop(): void {
    if (!this.once('pop')) return;
    const p = this.vary();
    this.thump(240 * p, 46 * p, 0.22, 0.6);
    this.air('lowpass', 2600 * p, 260, 0.2, 0.34, 0.008, 0.002, true);
    this.growl(150 * p, 48 * p, 0.18, 0.2, 800, 0.02);
  }

  public sfxCrateBreak(): void {
    if (!this.once('crate')) return;
    const p = this.vary();
    this.thump(210 * p, 80, 0.1, 0.4);
    this.air('bandpass', 1100 * p, 500, 0.09, 0.42, 0, 0.001, true);
    this.air('bandpass', 1900 * p, 900, 0.07, 0.26, 0.05, 0.001);
    this.air('bandpass', 1400 * p, 700, 0.07, 0.18, 0.1, 0.001);
  }

  public sfxCoin(): void {
    if (!this.once('coin', 0.04)) return;
    const p = this.vary(0.03);
    this.metal(1175 * p, 0.17, 0.055);
    this.metal(1397 * p, 0.14, 0.035, 0.045);
  }

  public sfxXp(): void {
    if (!this.once('xp', 0.04)) return;
    const p = this.vary();
    this.playTone(440 * p, 'triangle', 0.09, 0.07, 587 * p);
  }

  public sfxHeart(): void {
    this.thump(95, 48, 0.16, 0.42);
    this.thump(95, 44, 0.22, 0.5, 0.15);
    this.playTone(293.66, 'triangle', 0.3, 0.09, undefined, 0.02);
    this.playTone(440, 'triangle', 0.34, 0.07, undefined, 0.15);
  }

  public sfxDash(): void {
    const p = this.vary();
    this.air('bandpass', 2600 * p, 420, 0.22, 0.44, 0, 0.012);
    this.thump(150 * p, 48, 0.13, 0.3);
  }

  public sfxHurt(): void {
    this.thump(190, 40, 0.28, 0.75);
    this.growl(140, 52, 0.26, 0.4, 1300);
    this.air('lowpass', 2200, 300, 0.12, 0.36, 0, 0.001, true);
  }

  public sfxArrow(): void {
    if (!this.once('arrow')) return;
    const p = this.vary();
    this.air('bandpass', 3000 * p, 900, 0.12, 0.26, 0, 0.004);
    this.thump(220 * p, 90, 0.06, 0.2);
  }

  public sfxBoneThrow(): void {
    if (!this.once('bone')) return;
    const p = this.vary();
    this.air('bandpass', 900 * p, 1900, 0.13, 0.22, 0, 0.02);
    this.playTone(310 * p, 'triangle', 0.05, 0.12, 190 * p);
    this.playTone(250 * p, 'triangle', 0.05, 0.09, 150 * p, 0.05);
  }

  public sfxBoneCatch(): void {
    this.playTone(260 * this.vary(), 'triangle', 0.045, 0.07, 150);
  }

  public sfxBowShot(): void {
    if (!this.once('bow')) return;
    const p = this.vary();
    this.thump(330 * p, 95 * p, 0.09, 0.4);
    this.air('bandpass', 3400 * p, 1100, 0.14, 0.32, 0.006, 0.002);
  }

  public sfxCastBolt(): void {
    if (!this.once('bolt')) return;
    const p = this.vary();
    this.growl(98 * p, 233 * p, 0.17, 0.24, 1700);
    this.air('bandpass', 700, 2400 * p, 0.15, 0.2, 0, 0.03);
  }

  public sfxFireball(): void {
    if (!this.once('fireball')) return;
    this.thump(160, 44, 0.26, 0.48);
    this.air('lowpass', 500, 1900, 0.34, 0.42, 0, 0.05, true);
  }

  public sfxSummon(): void {
    this.growl(55, 82.4, 0.5, 0.36, 900, 0, 0.16);
    this.growl(58.3, 87.3, 0.46, 0.24, 1200, 0.05, 0.16);
    this.air('bandpass', 400, 1500, 0.45, 0.2, 0, 0.2);
  }

  public sfxLightning(): void {
    if (!this.once('lightning')) return;
    this.air('highpass', 2600, 900, 0.09, 0.5, 0, 0.001, true);
    this.air('lowpass', 1600, 160, 0.4, 0.4, 0.03, 0.002, true);
    this.thump(210, 40, 0.24, 0.42, 0.02);
  }

  public sfxBossSlam(): void {
    if (!this.once('slam', 0.06)) return;
    this.thump(170, 29, 0.75, 1.1);
    this.growl(73.4, 30, 0.6, 0.5, 700);
    this.air('lowpass', 1900, 110, 0.6, 0.65, 0, 0.002, true);
    this.air('bandpass', 700, 260, 0.35, 0.22, 0.14, 0.02);
  }

  public sfxLavaCrack(): void {
    if (!this.once('crack', 0.05)) return;
    this.thump(120, 42, 0.18, 0.34);
    this.air('bandpass', 850, 260, 0.2, 0.3, 0, 0.002, true);
    this.air('bandpass', 1200, 500, 0.07, 0.2, 0.09, 0.001);
  }

  public sfxLavaErupt(): void {
    if (!this.once('erupt', 0.05)) return;
    this.thump(140, 32, 0.45, 0.7);
    this.air('lowpass', 420, 2200, 0.45, 0.5, 0, 0.05, true);
  }

  public sfxLavaSizzle(): void {
    if (!this.once('sizzle', 0.05)) return;
    this.air('highpass', 2400, 4200, 0.22, 0.16);
  }

  public sfxLevelUp(): void {
    // D minor, low and heavy, with the drum under the last note
    [146.83, 174.61, 220].forEach((n, i) => this.growl(n, n, 0.24, 0.3, 2200, i * 0.09));
    this.growl(293.66, 293.66, 0.75, 0.34, 2800, 0.27);
    this.growl(73.42, 73.42, 0.75, 0.3, 700, 0.27);
    this.thump(170, 40, 0.5, 0.75, 0.27);
  }

  public sfxWaveStart(): void {
    this.thump(150, 38, 0.4, 0.7);
    this.thump(150, 38, 0.5, 0.85, 0.2);
    this.growl(73.42, 73.42, 0.6, 0.34, 1100, 0.2);
    this.growl(77.78, 73.42, 0.6, 0.2, 1100, 0.2);
  }

  public sfxGameOver(): void {
    [146.83, 138.59, 116.54, 73.42].forEach((n, i) => {
      this.growl(n, n * 0.97, i === 3 ? 1.4 : 0.42, 0.4, 1300, i * 0.26);
      this.thump(130, 34, i === 3 ? 0.9 : 0.3, 0.6, i * 0.26);
    });
  }

  public sfxMenuClick(): void {
    this.thump(260, 95, 0.06, 0.3);
    this.metal(740, 0.06, 0.03);
  }

  public sfxDoorOpen(): void {
    // Stone dragging, then the bolt
    this.air('lowpass', 260, 520, 0.6, 0.55, 0, 0.1, true);
    this.growl(41.2, 55, 0.6, 0.3, 420, 0, 0.1);
    this.thump(170, 36, 0.5, 0.8, 0.5);
    this.metal(196, 0.5, 0.07, 0.5);
  }

  public sfxWallShift(locking = false): void {
    if (locking) {
      this.thump(150, 34, 0.35, 0.7);
      this.air('lowpass', 900, 140, 0.25, 0.4, 0, 0.002, true);
    } else {
      this.air('lowpass', 200, 380, 0.4, 0.42, 0, 0.08, true);
      this.growl(48, 41, 0.38, 0.2, 380, 0, 0.06);
    }
  }

  public sfxChamberWipe(): void {
    this.air('bandpass', 280, 1500, 0.4, 0.4, 0, 0.16);
    this.thump(90, 34, 0.4, 0.42, 0.06);
  }

  public sfxPowerUp(): void {
    this.growl(73.42, 146.83, 0.4, 0.4, 2600, 0, 0.05);
    this.growl(110, 220, 0.4, 0.26, 2600, 0.02, 0.05);
    this.thump(180, 40, 0.45, 0.7, 0.3);
    this.metal(587.33, 0.5, 0.06, 0.3);
  }

  public sfxPowerUpExpire(): void {
    this.growl(146.83, 65, 0.4, 0.26, 1400);
  }

  public sfxCrit(): void {
    if (!this.once('crit')) return;
    const p = this.vary(0.05);
    this.thump(380 * p, 44, 0.28, 0.9);
    this.air('bandpass', 2600 * p, 700, 0.1, 0.6, 0, 0.001, true);
    this.metal(466 * p, 0.32, 0.07);
  }

  public sfxFrost(): void {
    if (!this.once('frost')) return;
    this.air('highpass', 5200, 3000, 0.1, 0.13);
    this.metal(1108 * this.vary(), 0.12, 0.03);
  }

  public sfxComboTier(tierIndex: number): void {
    const tier = Math.max(0, Math.min(4, tierIndex));
    const base = [73.42, 87.31, 98, 110, 146.83][tier];
    this.growl(base, base, 0.4, 0.3 + tier * 0.04, 1500 + tier * 500);
    this.growl(base * 1.5, base * 1.5, 0.4, 0.2, 1500 + tier * 500);
    this.thump(170, 40, 0.35, 0.55 + tier * 0.07);
  }

  public sfxComboBreak(): void {
    this.growl(130, 38, 0.42, 0.38, 1500);
    this.air('bandpass', 2400, 420, 0.26, 0.36, 0, 0.002, true);
  }

  public sfxFinisher(kind: 'knight' | 'rogue' | 'archer' | 'mage'): void {
    const p = this.vary(0.05);
    if (kind === 'mage') {
      this.growl(65 * p, 196 * p, 0.3, 0.42, 2400);
      this.thump(200, 38, 0.36, 0.7, 0.05);
      this.air('bandpass', 600, 2600, 0.28, 0.34, 0, 0.05, true);
    } else if (kind === 'archer') {
      this.thump(420 * p, 70, 0.2, 0.7);
      this.air('bandpass', 3800, 700, 0.28, 0.5, 0.01, 0.002, true);
    } else if (kind === 'rogue') {
      for (const delay of [0, 0.06]) {
        this.air('bandpass', 1500 * p, 4200, 0.1, 0.44, delay, 0.012);
        this.thump(340 * p, 80, 0.12, 0.5, delay);
      }
      this.metal(784 * p, 0.2, 0.04, 0.06);
    } else {
      this.air('bandpass', 420, 1800 * p, 0.16, 0.5, 0, 0.05);
      this.thump(230 * p, 34, 0.42, 0.95, 0.05);
      this.metal(311 * p, 0.4, 0.07, 0.05);
    }
  }

  public sfxPurchase(): void {
    this.thump(200, 60, 0.16, 0.5);
    this.metal(587.33, 0.3, 0.07);
    this.metal(698.46, 0.4, 0.06, 0.09);
  }

  public sfxDenied(): void {
    this.growl(82, 73, 0.12, 0.36, 700);
    this.growl(65, 58, 0.18, 0.4, 700, 0.13);
  }

  public sfxShrineAccept(): void {
    this.growl(55, 41.2, 0.95, 0.5, 1100, 0, 0.05);
    this.growl(77.78, 58.27, 0.95, 0.34, 1300, 0, 0.05);
    this.thump(140, 30, 0.8, 0.8);
    this.air('bandpass', 1900, 240, 0.8, 0.26, 0.05, 0.1);
  }

  public sfxShatter(): void {
    if (!this.once('shatter')) return;
    this.thump(300, 52, 0.2, 0.55);
    this.air('highpass', 1900, 4500, 0.24, 0.36, 0, 0.001);
    this.metal(1244, 0.24, 0.05);
    this.metal(932, 0.2, 0.04, 0.05);
  }

  public sfxThermalShock(): void {
    if (!this.once('thermal')) return;
    this.thump(240, 36, 0.4, 0.8);
    this.air('highpass', 1700, 3800, 0.3, 0.34, 0, 0.002);
    this.growl(110, 46, 0.32, 0.32, 1700);
  }

  public sfxWildfire(): void {
    if (!this.once('wildfire')) return;
    this.air('lowpass', 420, 2600, 0.4, 0.5, 0, 0.07, true);
    this.growl(62, 104, 0.36, 0.26, 1200, 0, 0.05);
  }

  public sfxFrostNova(): void {
    if (!this.once('nova')) return;
    this.thump(200, 42, 0.32, 0.6);
    this.air('highpass', 4800, 1500, 0.42, 0.32, 0, 0.004);
    this.metal(659, 0.5, 0.05);
    this.metal(698, 0.5, 0.04, 0.02);
  }

  public sfxComboGuard(): void {
    this.metal(293.66, 0.5, 0.11);
    this.thump(210, 58, 0.2, 0.55);
  }

  /** The special move is charged. */
  public sfxSpecialReady(): void {
    this.growl(73.42, 146.83, 0.5, 0.36, 2400, 0, 0.2);
    this.growl(110, 220, 0.5, 0.24, 2400, 0, 0.2);
    this.thump(170, 36, 0.5, 0.8, 0.42);
    this.metal(440, 0.7, 0.07, 0.42);
  }

  public sfxSpecial(kind: 'knight' | 'rogue' | 'archer' | 'mage'): void {
    if (kind === 'knight') {
      this.sfxSlamDeep();
      this.metal(147, 0.9, 0.09);
    } else if (kind === 'mage') {
      this.thump(180, 32, 0.6, 0.95);
      this.growl(55, 110, 0.7, 0.42, 1900, 0, 0.06);
      this.air('lowpass', 360, 3200, 0.9, 0.62, 0, 0.09, true);
    } else if (kind === 'archer') {
      for (let i = 0; i < 6; i++) this.air('bandpass', 1200, 3600, 0.16, 0.3, i * 0.045, 0.02);
      this.thump(300, 50, 0.3, 0.75);
      this.growl(73.42, 146.83, 0.5, 0.3, 1800, 0, 0.05);
    } else {
      this.air('bandpass', 2800, 260, 0.5, 0.5, 0, 0.02);
      this.growl(98, 41, 0.55, 0.34, 1000, 0, 0.03);
      this.thump(120, 34, 0.35, 0.55);
    }
  }

  /** The Rogue coming out of the dark. */
  public sfxShadeStrike(): void {
    this.air('bandpass', 900, 4600, 0.12, 0.6, 0, 0.03);
    this.sfxSlamDeep(0.05, 0.75);
    this.metal(622, 0.45, 0.08, 0.05);
  }

  private sfxSlamDeep(delay = 0, level = 1): void {
    this.thump(210, 27, 0.95, 1.2 * level, delay);
    this.growl(65.4, 28, 0.8, 0.55 * level, 900, delay);
    this.air('lowpass', 2600, 90, 0.8, 0.75 * level, delay, 0.002, true);
    this.air('bandpass', 900, 260, 0.5, 0.26 * level, delay + 0.18, 0.03);
  }

  public sfxChestOpen(): void {
    this.growl(52, 74, 0.34, 0.26, 700, 0, 0.12);
    this.thump(190, 44, 0.35, 0.7, 0.3);
    this.metal(233, 0.8, 0.1, 0.3);
    this.metal(349, 0.6, 0.05, 0.38);
  }

  /** Something in the room wakes up. */
  public sfxAmbush(): void {
    for (const hz of [73.42, 77.78, 110, 116.54]) this.growl(hz, hz, 1.1, 0.28, 2200, 0, 0.02);
    this.thump(170, 28, 0.9, 1.1);
    this.air('lowpass', 2000, 120, 0.7, 0.45, 0, 0.002, true);
  }

  public sfxSoulFreed(): void {
    this.air('bandpass', 420, 2400, 1.2, 0.26, 0, 0.4);
    [293.66, 349.23, 440].forEach((n, i) => this.playTone(n, 'triangle', 1.3 - i * 0.15, 0.08, n * 1.01, i * 0.16));
    this.metal(587.33, 0.9, 0.04, 0.5);
  }

  public sfxSoulTaken(): void {
    this.growl(174.61, 36.7, 1, 0.5, 2200, 0, 0.02);
    this.growl(185, 38.9, 1, 0.36, 2200, 0, 0.02);
    this.air('bandpass', 2600, 200, 0.9, 0.4, 0, 0.05, true);
    this.thump(130, 28, 0.8, 0.85, 0.5);
  }

  /** The Martyr's Bell: one low, cracked toll. */
  public sfxBell(): void {
    this.metal(146.83, 1.1, 0.12);
    this.metal(155.56, 0.9, 0.06);
    this.thump(110, 40, 0.3, 0.5);
  }

  public sfxMirrorBreak(): void {
    this.air('highpass', 5200, 2600, 0.5, 0.5, 0, 0.002);
    for (let i = 0; i < 5; i++) this.metal(620 + i * 233, 0.5 - i * 0.05, 0.05, 0.03 + i * 0.05);
    this.thump(200, 34, 0.5, 0.9);
    this.growl(98, 49, 0.8, 0.3, 1600, 0.05, 0.03);
  }

  public sfxDice(): void {
    for (let i = 0; i < 7; i++) {
      const at = i * 0.11 + Math.random() * 0.03;
      this.thump(420 - i * 24, 180, 0.05, 0.4, at);
      this.air('bandpass', 2600, 1700, 0.04, 0.28, at, 0.001);
    }
  }

  public sfxDiceWon(): void {
    this.thump(160, 40, 0.35, 0.7);
    this.metal(293.66, 0.7, 0.08);
    this.metal(440, 0.6, 0.06, 0.09);
  }

  public sfxDiceLost(): void {
    this.growl(110, 51.9, 0.7, 0.4, 1200, 0, 0.02);
    this.thump(110, 30, 0.5, 0.8);
  }

  /** The last seconds of a room that has to be survived. */
  public sfxCountdown(): void {
    this.thump(120, 44, 0.2, 0.6);
    this.metal(294, 0.16, 0.05);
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

