/** Impulse response stereo sinh bằng code: noise phân rã hàm mũ (không cần file). */
export function createReverb(ctx: BaseAudioContext, seconds = 2.4, decay = 3.2) {
  const rate = ctx.sampleRate;
  const len = Math.floor(rate * seconds);
  const pre = Math.floor(rate * 0.012);
  const ir = ctx.createBuffer(2, len, rate);
  for (let ch = 0; ch < 2; ch++) {
    const data = ir.getChannelData(ch);
    for (let i = pre; i < len; i++) {
      const t = (i - pre) / (len - pre);
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, decay);
    }
  }
  const convolver = ctx.createConvolver();
  convolver.buffer = ir;
  return convolver;
}
