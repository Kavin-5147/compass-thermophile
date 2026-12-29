// Subtle procedural Web Audio synthesizer (no external assets needed)
export class SoundFX {
  constructor() {
    this.ctx = null;
  }

  ensureContext() {
    if (!this.ctx && (window.AudioContext || window.webkitAudioContext)) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  tone(freqStart, freqEnd, duration = 0.14, type = 'sine', gainPeak = 0.08) {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    gain.gain.setValueAtTime(gainPeak, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  collectEmber() {
    this.tone(520, 880, 0.14, 'triangle', 0.08);
  }

  activateThermopile() {
    this.tone(240, 620, 0.3, 'sawtooth', 0.07);
  }

  stormHit() {
    this.tone(180, 75, 0.18, 'square', 0.06);
  }

  levelComplete() {
    this.tone(440, 660, 0.25, 'triangle', 0.09);
    setTimeout(() => this.tone(660, 990, 0.32, 'triangle', 0.09), 110);
  }
}
