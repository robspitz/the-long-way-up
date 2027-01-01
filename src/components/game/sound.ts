/**
 * Optional match sounds, made in the browser rather than loaded from files.
 * Off until the player turns it on, and nothing plays before that tap.
 */
let ctx: AudioContext | null = null;
let enabled = false;
let crowdNodes: { src: AudioBufferSourceNode; gain: GainNode } | null = null;

function noise(c: AudioContext, seconds: number): AudioBuffer {
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * seconds), c.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < data.length; i++) {
    last = (last + 0.04 * (Math.random() * 2 - 1)) / 1.04;
    data[i] = last * 6;
  }
  return buf;
}

export function setSound(on: boolean): void {
  enabled = on;
  if (on) {
    ctx ??= new AudioContext();
    void ctx.resume();
  } else crowd(false);
}
export const soundOn = () => enabled;

export function crowd(on: boolean): void {
  if (!on || !enabled || !ctx) {
    if (crowdNodes && ctx) {
      const { src, gain } = crowdNodes;
      gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.4);
      src.stop(ctx.currentTime + 0.5);
    }
    crowdNodes = null;
    return;
  }
  if (crowdNodes) return;
  const src = ctx.createBufferSource();
  src.buffer = noise(ctx, 3);
  src.loop = true;
  const band = ctx.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.value = 650;
  band.Q.value = 0.5;
  const gain = ctx.createGain();
  gain.gain.value = 0;
  gain.gain.linearRampToValueAtTime(0.16, ctx.currentTime + 0.8);
  src.connect(band).connect(gain).connect(ctx.destination);
  src.start();
  crowdNodes = { src, gain };
}

function burst(freq: number, peak: number, seconds: number): void {
  if (!ctx) return;
  const t = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = noise(ctx, seconds);
  const band = ctx.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.setValueAtTime(freq, t);
  band.frequency.linearRampToValueAtTime(freq * 1.8, t + seconds * 0.4);
  band.Q.value = 0.6;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(peak, t + 0.25);
  gain.gain.exponentialRampToValueAtTime(0.001, t + seconds);
  src.connect(band).connect(gain).connect(ctx.destination);
  src.start(t);
  src.stop(t + seconds);
}

function tone(freq: number, at: number, seconds: number, type: OscillatorType, peak: number): void {
  if (!ctx) return;
  const t = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(peak, t + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, t + seconds);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + seconds + 0.05);
}

/** A seal giving way and a sheet of paper coming out: short, soft, and only with sound on. */
function letter(): void {
  if (!ctx) return;
  const t = ctx.currentTime;
  const part = (at: number, seconds: number, freq: number, q: number, peak: number) => {
    if (!ctx) return;
    const src = ctx.createBufferSource();
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    src.buffer = buf;
    const band = ctx.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = freq;
    band.Q.value = q;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, t + at);
    gain.gain.linearRampToValueAtTime(peak, t + at + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, t + at + seconds);
    src.connect(band).connect(gain).connect(ctx.destination);
    src.start(t + at);
    src.stop(t + at + seconds);
  };
  // The crack of the wax, then the rustle.
  part(0.03, 0.05, 3200, 2.5, 0.09);
  part(0.14, 0.32, 5200, 0.7, 0.035);
  part(0.26, 0.26, 2600, 0.8, 0.025);
}

export function play(kind: "whistle" | "cheer" | "groan" | "trophy" | "letter"): void {
  if (!enabled || !ctx) return;
  if (kind === "letter") return letter();
  if (kind === "whistle") {
    tone(2700, 0, 0.32, "square", 0.05);
    tone(2850, 0.02, 0.3, "sine", 0.06);
  } else if (kind === "cheer") burst(900, 0.5, 1.8);
  else if (kind === "groan") {
    burst(300, 0.3, 1.1);
    tone(180, 0, 0.7, "sine", 0.06);
  } else {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.16, 0.5, "triangle", 0.12));
    burst(1000, 0.5, 2.4);
  }
}
