/**
 * Procedural Web Audio 8-bit synthesizer for Ember Crypt.
 * Zero external audio files. All SFX + chiptune bassline loop generated on demand.
 */

const BASS_PATTERN_HZ = [
  110, 0, 110, 130.81, 146.83, 0, 130.81, 98,
  87.31, 0, 87.31, 110, 130.81, 0, 110, 82.41,
];

export class RetroAudio {
  private ctx: AudioContext | null = null;
  private muted = false;
  private musicTimer: number | null = null;
  private musicStep = 0;
  private musicActive = false;

  constructor(initialMuted = false) {
    this.muted = initialMuted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(m: boolean): void {
    this.muted = m;
    if (m) {
      this.stopMusic();
    } else if (this.musicActive) {
      this.startMusicLoop();
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public unlock(): void {
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
    } catch {
      // Ignore blocked audio contexts
    }
  }

  public setMusicPlaying(active: boolean): void {
    this.musicActive = active;
    if (active && !this.muted) {
      this.startMusicLoop();
    } else {
      this.stopMusic();
    }
  }

  private startMusicLoop(): void {
    if (this.musicTimer !== null) return;
    const tick = () => {
      if (!this.musicActive || this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const freq = BASS_PATTERN_HZ[this.musicStep % BASS_PATTERN_HZ.length];
      this.musicStep += 1;
      if (freq > 0) {
        this.playTone(freq, 'triangle', 0.14, 0.045, freq * 0.985);
        if (this.musicStep % 4 === 1) {
          this.playTone(freq * 2, 'square', 0.06, 0.015);
        }
      }
    };
    this.musicTimer = window.setInterval(tick, 195);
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
    gain.connect(this.ctx.destination);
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
    gain.connect(this.ctx.destination);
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
}
