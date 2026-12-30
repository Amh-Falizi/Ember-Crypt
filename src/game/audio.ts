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
        this.musicGain.connect(this.ctx.destination);
        this.player = new MusicPlayer(this.ctx, this.musicFilter);
        void this.warmUpMusic();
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
    }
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

