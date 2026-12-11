// Velvety, Soothing Web Audio API Cotton-Paper Page-Turn Sound Synthesizer
// Warm pink/brown-weighted acoustics (eliminates harsh white-noise hiss -> genuinely pleasant & organic!)

class BookSoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  setEnabled(flag) {
    this.enabled = Boolean(flag);
  }

  isEnabled() {
    return this.enabled;
  }

  ensureContext() {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  // Smooth brown-pink blended noise: warm matte cotton paper texture, ZERO harsh static!
  createSilkyPaperBuffer(ctx, durationSec) {
    const length = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const out = buffer.getChannelData(0);
    let lastBrown = 0;
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      lastBrown = (lastBrown + 0.032 * white) / 1.032;
      b0 = 0.996 * b0 + white * 0.06;
      b1 = 0.985 * b1 + white * 0.08;
      b2 = 0.94 * b2 + white * 0.1;
      // Blend warm brown air body + gentle silky pink fiber rustle
      out[i] = (lastBrown * 2.1 + (b0 + b1 + b2) * 0.35) * 0.45;
    }
    return buffer;
  }

  // direction: 1 (next: right -> left) | -1 (prev: left -> right)
  playPageTurn(direction = 1) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const t = ctx.currentTime;
    const jitter = 0.94 + Math.random() * 0.12;
    const totalDur = 0.44 * jitter;

    // Gentle stereo sweep following the turning page
    const panner = typeof ctx.createStereoPanner === 'function' ? ctx.createStereoPanner() : null;
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.72, t);
    if (panner) {
      panner.pan.setValueAtTime(direction > 0 ? 0.32 : -0.32, t);
      panner.pan.linearRampToValueAtTime(direction > 0 ? -0.3 : 0.3, t + totalDur);
      masterGain.connect(panner);
      panner.connect(ctx.destination);
    } else {
      masterGain.connect(ctx.destination);
    }

    // 1. Soft fingertip paper lift (gentle breathy whisper, NOT harsh hiss)
    const liftDur = 0.11;
    const liftSrc = ctx.createBufferSource();
    liftSrc.buffer = this.createSilkyPaperBuffer(ctx, liftDur);
    const liftFilter = ctx.createBiquadFilter();
    liftFilter.type = 'bandpass';
    liftFilter.frequency.setValueAtTime(1450 * jitter, t);
    liftFilter.frequency.exponentialRampToValueAtTime(1850 * jitter, t + liftDur);
    liftFilter.Q.value = 1.1;
    const liftGain = ctx.createGain();
    liftGain.gain.setValueAtTime(0.0001, t);
    liftGain.gain.exponentialRampToValueAtTime(0.14, t + 0.032);
    liftGain.gain.exponentialRampToValueAtTime(0.0001, t + liftDur);
    liftSrc.connect(liftFilter);
    liftFilter.connect(liftGain);
    liftGain.connect(masterGain);
    liftSrc.start(t);
    liftSrc.stop(t + liftDur);

    // 2. Silky arching cotton-page air glide (smooth warm sweep matching 680ms flip)
    const glideStart = t + 0.045;
    const glideDur = 0.34 * jitter;
    const glideSrc = ctx.createBufferSource();
    glideSrc.buffer = this.createSilkyPaperBuffer(ctx, glideDur);

    const glideBP = ctx.createBiquadFilter();
    glideBP.type = 'bandpass';
    glideBP.frequency.setValueAtTime(520 * jitter, glideStart);
    glideBP.frequency.exponentialRampToValueAtTime(1180 * jitter, glideStart + glideDur * 0.44);
    glideBP.frequency.exponentialRampToValueAtTime(380 * jitter, glideStart + glideDur);
    glideBP.Q.value = 0.85;

    // Gentle warm lowpass ceiling so no harsh high-end sibilance leaks through
    const ceilingLP = ctx.createBiquadFilter();
    ceilingLP.type = 'lowpass';
    ceilingLP.frequency.setValueAtTime(2400, glideStart);

    const glideGain = ctx.createGain();
    glideGain.gain.setValueAtTime(0.0001, glideStart);
    glideGain.gain.exponentialRampToValueAtTime(0.32, glideStart + glideDur * 0.34);
    glideGain.gain.exponentialRampToValueAtTime(0.16, glideStart + glideDur * 0.72);
    glideGain.gain.exponentialRampToValueAtTime(0.0001, glideStart + glideDur);

    glideSrc.connect(glideBP);
    glideBP.connect(ceilingLP);
    ceilingLP.connect(glideGain);
    glideGain.connect(masterGain);
    glideSrc.start(glideStart);
    glideSrc.stop(glideStart + glideDur);

    // 3. Velvety page settle cushion (warm low air tap when page rests flat)
    const settleStart = t + totalDur * 0.74;
    const settleDur = 0.11;
    const settleSrc = ctx.createBufferSource();
    settleSrc.buffer = this.createSilkyPaperBuffer(ctx, settleDur);
    const settleLP = ctx.createBiquadFilter();
    settleLP.type = 'lowpass';
    settleLP.frequency.setValueAtTime(290, settleStart);
    settleLP.frequency.exponentialRampToValueAtTime(115, settleStart + settleDur);
    const settleGain = ctx.createGain();
    settleGain.gain.setValueAtTime(0.0001, settleStart);
    settleGain.gain.exponentialRampToValueAtTime(0.24, settleStart + 0.024);
    settleGain.gain.exponentialRampToValueAtTime(0.0001, settleStart + settleDur);

    settleSrc.connect(settleLP);
    settleLP.connect(settleGain);
    settleGain.connect(masterGain);
    settleSrc.start(settleStart);
    settleSrc.stop(settleStart + settleDur);
  }

  // Soft warm hardcover open/close acoustic
  playCoverMotion(isOpening = true) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const t = ctx.currentTime;
    const dur = 0.28;
    const src = ctx.createBufferSource();
    src.buffer = this.createSilkyPaperBuffer(ctx, dur);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(isOpening ? 420 : 300, t);
    filter.frequency.exponentialRampToValueAtTime(isOpening ? 820 : 110, t + dur);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.22, t + 0.055);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(t);
    src.stop(t + dur);
  }
}

export const bookSound = new BookSoundEngine();
