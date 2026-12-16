import type { CardSoundCategory, GameSettings } from './types';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private settings: GameSettings = { muted: false, volume: 0.55, reducedMotion: false };

  setSettings(settings: GameSettings) {
    this.settings = settings;
  }

  private getCtx(): AudioContext | null {
    if (this.settings.muted || this.settings.volume <= 0) return null;
    if (typeof window === 'undefined') return null;
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtor();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    gainScale = 0.2,
    delay = 0
  ) {
    const ctx = this.getCtx();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const vol = Math.max(0.001, this.settings.volume * gainScale);

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(25, freqEnd), now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private noiseBurst(duration: number, cutoffHz: number, gainScale = 0.16, delay = 0) {
    const ctx = this.getCtx();
    if (!ctx) return;

    const sampleCount = Math.max(256, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp((-i / sampleCount) * 3.5);
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = cutoffHz;
    filter.Q.value = 1.2;

    const gain = ctx.createGain();
    const now = ctx.currentTime + delay;
    const vol = Math.max(0.001, this.settings.volume * gainScale);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
  }

  playUiClick() {
    this.tone(420, 260, 0.06, 'triangle', 0.14);
  }

  playCardHover() {
    this.tone(320, 380, 0.04, 'sine', 0.06);
  }

  playCardDraw() {
    this.tone(240, 480, 0.08, 'sine', 0.1);
  }

  playSlash(heavy = false) {
    if (heavy) {
      this.noiseBurst(0.16, 1400, 0.2, 0.02);
      this.tone(190, 52, 0.24, 'sawtooth', 0.28);
      this.tone(540, 110, 0.16, 'triangle', 0.18, 0.03);
    } else {
      this.noiseBurst(0.1, 2100, 0.13, 0.01);
      this.tone(280, 75, 0.16, 'sawtooth', 0.22);
      this.tone(620, 140, 0.11, 'triangle', 0.15, 0.02);
    }
  }

  playBlock() {
    this.tone(180, 310, 0.14, 'triangle', 0.22);
    this.tone(540, 420, 0.12, 'sine', 0.14, 0.02);
  }

  playShieldImpact() {
    this.tone(480, 220, 0.14, 'triangle', 0.22);
    this.tone(920, 610, 0.11, 'sine', 0.14, 0.01);
  }

  playSpell() {
    this.tone(340, 620, 0.22, 'sine', 0.18);
    this.tone(510, 290, 0.24, 'triangle', 0.12, 0.05);
  }

  playFireBurst() {
    this.noiseBurst(0.22, 680, 0.2);
    this.tone(210, 82, 0.22, 'sawtooth', 0.16);
  }

  playPoison() {
    this.tone(360, 220, 0.12, 'sine', 0.14);
    this.tone(480, 310, 0.12, 'sine', 0.12, 0.05);
  }

  playCharge() {
    this.tone(110, 280, 0.28, 'sawtooth', 0.16);
    this.tone(220, 440, 0.26, 'triangle', 0.1, 0.04);
  }

  playSummon() {
    this.tone(140, 95, 0.3, 'triangle', 0.18);
    this.tone(280, 420, 0.24, 'sine', 0.14, 0.06);
  }

  playBossImpact() {
    this.noiseBurst(0.26, 480, 0.24, 0.02);
    this.tone(120, 38, 0.34, 'sawtooth', 0.3);
    this.tone(240, 75, 0.26, 'triangle', 0.2, 0.04);
  }

  playHeal() {
    this.tone(392, 523, 0.18, 'sine', 0.18);
    this.tone(523, 659, 0.22, 'sine', 0.18, 0.09);
  }

  playCoin() {
    this.tone(880, 1320, 0.12, 'sine', 0.16);
    this.tone(1320, 1760, 0.14, 'sine', 0.14, 0.06);
  }

  playVictory() {
    const notes = [293.66, 369.99, 440, 587.33];
    notes.forEach((n, idx) => {
      this.tone(n, n * 1.01, 0.28, 'triangle', 0.2, idx * 0.09);
    });
  }

  playCardCategory(category: CardSoundCategory) {
    switch (category) {
      case 'slash':
        this.playSlash(false);
        break;
      case 'heavy_slash':
        this.playSlash(true);
        break;
      case 'shield':
        this.playBlock();
        break;
      case 'brace':
        this.playBlock();
        this.tone(240, 390, 0.14, 'triangle', 0.14, 0.04);
        break;
      case 'fire':
        this.playFireBurst();
        break;
      case 'poison':
        this.playPoison();
        break;
      case 'curse':
      case 'ritual':
        this.playSpell();
        break;
      case 'energy':
        this.tone(420, 840, 0.16, 'sine', 0.18);
        this.tone(660, 1020, 0.14, 'triangle', 0.12, 0.04);
        break;
      case 'buff':
      default:
        this.tone(330, 520, 0.16, 'triangle', 0.16);
        break;
    }
  }

  playDefeat() {
    const notes = [220, 196, 164.81, 130.81];
    notes.forEach((n, idx) => {
      this.tone(n, n * 0.96, 0.34, 'sawtooth', 0.15, idx * 0.12);
    });
  }
}

export const soundEngine = new SoundEngine();
