/**
 * Âm sắc tổng hợp (ANIMATION_SPEC.md §8.1):
 * - tine: lưỡi thép hộp nhạc, các partial không hòa âm [1, 2.76, 5.40, 8.93] + tiếng "tách" cơ học.
 * - bell: chuông nhỏ, partial gần hòa âm, ngân lâu hơn, có shimmer do lệch tần số.
 * - pad: lớp nền rất nhỏ (finale).
 * Mọi node tự ngắt kết nối khi nốt kết thúc.
 */

const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

let noiseBuffer: AudioBuffer | null = null;
function getNoise(ctx: BaseAudioContext) {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) return noiseBuffer;
  const len = Math.floor(ctx.sampleRate * 0.03);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  noiseBuffer = buf;
  return buf;
}

function partialStack(
  ctx: BaseAudioContext,
  out: AudioNode,
  time: number,
  freq: number,
  peak: number,
  partials: readonly (readonly [number, number, number])[], // [ratio, amp, tauScale]
  tau: number,
  detune = 0,
) {
  const nyquistSafe = ctx.sampleRate * 0.42;
  let end = time;
  for (const [ratio, amp, tauScale] of partials) {
    const f = freq * ratio;
    if (f > nyquistSafe || f > 12000) continue;
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = f;
    if (detune) osc.detune.value = detune;
    const g = ctx.createGain();
    const t = tau * tauScale;
    g.gain.setValueAtTime(0, time);
    g.gain.linearRampToValueAtTime(peak * amp, time + 0.002);
    g.gain.setTargetAtTime(0, time + 0.002, t);
    osc.connect(g).connect(out);
    const stopAt = time + t * 6 + 0.05;
    osc.start(time);
    osc.stop(stopAt);
    osc.onended = () => {
      osc.disconnect();
      g.disconnect();
    };
    end = Math.max(end, stopAt);
  }
  return end;
}

const TINE = [
  [1, 1, 1],
  [2.76, 0.35, 0.55],
  [5.4, 0.12, 0.32],
  [8.93, 0.05, 0.2],
] as const;

export function playTine(ctx: BaseAudioContext, out: AudioNode, time: number, midi: number, vel: number) {
  const freq = mtof(midi);
  // Nốt thấp ngân lâu hơn
  const tau = midi < 60 ? 0.75 : midi < 72 ? 0.55 : midi < 84 ? 0.42 : 0.3;
  const peak = 0.16 * vel;
  partialStack(ctx, out, time, freq, peak, TINE, tau);

  // Tiếng "tách" cơ học ở attack
  const src = ctx.createBufferSource();
  src.buffer = getNoise(ctx);
  const hp = ctx.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 3200;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.05 * vel, time);
  g.gain.exponentialRampToValueAtTime(0.0001, time + 0.012);
  src.connect(hp).connect(g).connect(out);
  src.start(time);
  src.stop(time + 0.03);
  src.onended = () => {
    src.disconnect();
    hp.disconnect();
    g.disconnect();
  };
}

const BELL = [
  [1, 1, 1],
  [2.0, 0.45, 0.7],
  [2.42, 0.22, 0.55],
  [3.0, 0.16, 0.45],
  [4.52, 0.08, 0.3],
] as const;

export function playBell(ctx: BaseAudioContext, out: AudioNode, time: number, midi: number, vel: number) {
  const freq = mtof(midi);
  const peak = 0.11 * vel;
  partialStack(ctx, out, time, freq, peak, BELL, 0.7);
  // lớp thứ hai lệch nhẹ tạo độ lung linh
  partialStack(ctx, out, time, freq, peak * 0.45, BELL.slice(0, 2), 0.7, 6);
}

export function playPad(
  ctx: BaseAudioContext,
  out: AudioNode,
  time: number,
  midis: readonly number[],
  duration: number,
  vel: number,
) {
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 900;
  filter.Q.value = 0.3;
  const g = ctx.createGain();
  const peak = 0.018 * vel;
  g.gain.setValueAtTime(0, time);
  g.gain.linearRampToValueAtTime(peak, time + Math.min(1.5, duration * 0.4));
  g.gain.setValueAtTime(peak, time + duration * 0.7);
  g.gain.linearRampToValueAtTime(0, time + duration + 0.6);
  filter.connect(g).connect(out);
  const oscs: OscillatorNode[] = [];
  for (const m of midis) {
    for (const det of [-5, 5]) {
      const o = ctx.createOscillator();
      o.type = "triangle";
      o.frequency.value = mtof(m);
      o.detune.value = det;
      o.connect(filter);
      o.start(time);
      o.stop(time + duration + 0.7);
      oscs.push(o);
    }
  }
  const last = oscs[oscs.length - 1];
  if (last) {
    last.onended = () => {
      oscs.forEach((o) => o.disconnect());
      filter.disconnect();
      g.disconnect();
    };
  }
}

/** "Tách" mềm của sáp (dùng ở S05). */
export function playPop(ctx: BaseAudioContext, out: AudioNode, time: number, vel = 1) {
  const src = ctx.createBufferSource();
  src.buffer = getNoise(ctx);
  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 1400;
  bp.Q.value = 1.2;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.18 * vel, time);
  g.gain.exponentialRampToValueAtTime(0.0001, time + 0.06);
  src.connect(bp).connect(g).connect(out);
  src.start(time);
  src.stop(time + 0.08);
  src.onended = () => {
    src.disconnect();
    bp.disconnect();
    g.disconnect();
  };
}

/** Tiếng giấy sột soạt rất khẽ (nắp phong bì lật, thư mở gấp — S05). */
export function playRustle(ctx: BaseAudioContext, out: AudioNode, time: number, dur = 0.35, vel = 1) {
  const src = ctx.createBufferSource();
  src.buffer = getNoise(ctx);
  src.loop = true;
  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.setValueAtTime(2600, time);
  bp.frequency.linearRampToValueAtTime(1700, time + dur);
  bp.Q.value = 0.7;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, time);
  g.gain.linearRampToValueAtTime(0.05 * vel, time + dur * 0.3);
  g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
  src.connect(bp).connect(g).connect(out);
  src.start(time);
  src.stop(time + dur + 0.05);
  src.onended = () => {
    src.disconnect();
    bp.disconnect();
    g.disconnect();
  };
}
