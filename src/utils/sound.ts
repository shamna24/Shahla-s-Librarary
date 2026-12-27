// Synthesized paper-turn acoustics via Web Audio API — zero external audio files needed.
let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playPageTurnSound(soft = false): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const duration = soft ? 0.24 : 0.34;
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    // Build crisp pink-ish paper rustle noise envelope
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < length; i++) {
      const t = i / length;
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      const noise = (b0 + b1 + b2 + white * 0.18) * 0.55;

      // Smooth swoosh: quick lift, crisp mid-fold whisper, soft settle
      const attack = Math.min(1, t / 0.16);
      const decay = Math.pow(1 - t, 1.55);
      const flutter = 0.85 + 0.15 * Math.sin(t * Math.PI * 3.2);
      data[i] = noise * attack * decay * flutter;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(1400, ctx.currentTime);
    bandpass.frequency.exponentialRampToValueAtTime(3100, ctx.currentTime + duration * 0.4);
    bandpass.frequency.exponentialRampToValueAtTime(950, ctx.currentTime + duration);
    bandpass.Q.value = 1.15;

    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.value = 380;

    const gain = ctx.createGain();
    const peak = soft ? 0.08 : 0.14;
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(peak, ctx.currentTime + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    source.connect(highpass);
    highpass.connect(bandpass);
    bandpass.connect(gain);
    gain.connect(ctx.destination);

    source.start(ctx.currentTime);
    source.stop(ctx.currentTime + duration + 0.02);
  } catch {
    // Gracefully ignore blocked autoplay contexts
  }
}

export function playSoftCoverSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const duration = 0.22;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(110, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(52, ctx.currentTime + duration);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + duration + 0.02);
  } catch {
    // Ignore
  }
}
