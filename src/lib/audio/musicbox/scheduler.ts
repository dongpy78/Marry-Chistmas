import { BARS, buildLoop, EIGHTHS_PER_BAR, partEnabled, type ScoreEvent } from "./score";
import { playPad, playTine } from "./voice";

/**
 * Bộ lập lịch lookahead (ANIMATION_SPEC.md §8.1):
 * setTimeout 25ms lên lịch trước 120ms theo audioContext.currentTime,
 * nên nhạc không lệch nhịp khi main thread bận.
 */

const LOOKAHEAD = 0.12;
const TICK_MS = 25;
const QUARTER_BPM = 62;
const EIGHTH = 60 / QUARTER_BPM / 2;

/** Thời điểm (giây) của một vị trí móc đơn, có ritardando ở 3 ô nhịp cuối. */
function timeOf(eighths: number): number {
  const ritStart = 21 * EIGHTHS_PER_BAR;
  if (eighths <= ritStart) return eighths * EIGHTH;
  let t = ritStart * EIGHTH;
  // giãn dần tối đa ~18% ở cuối vòng
  const span = eighths - ritStart;
  const total = (BARS - 21) * EIGHTHS_PER_BAR;
  for (let i = 0; i < span; i++) t += EIGHTH * (1 + 0.18 * ((i + 0.5) / total));
  return t;
}

const LOOP_SECONDS = timeOf(BARS * EIGHTHS_PER_BAR);

export class MusicBox {
  private readonly ctx: AudioContext;
  private readonly out: AudioNode;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private loopIndex = 0;
  private loopStart = 0;
  private cursor = 0;
  private events: ScoreEvent[] = buildLoop(0);
  layer = 0;

  constructor(ctx: AudioContext, out: AudioNode) {
    this.ctx = ctx;
    this.out = out;
  }

  get running() {
    return this.timer !== null;
  }

  start() {
    if (this.timer) return;
    this.loopIndex = 0;
    this.events = buildLoop(0);
    this.cursor = 0;
    this.loopStart = this.ctx.currentTime + 0.15;
    this.tick();
  }

  stop() {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
  }

  /** Thời điểm của móc đơn kế tiếp (để lượng tử hóa tiếng chuông). */
  nextGridTime(): number | null {
    if (!this.timer) return null;
    const now = this.ctx.currentTime;
    const elapsed = now - this.loopStart;
    const n = Math.ceil(elapsed / EIGHTH);
    return this.loopStart + n * EIGHTH;
  }

  private tick = () => {
    const horizon = this.ctx.currentTime + LOOKAHEAD;
    for (;;) {
      const ev = this.events[this.cursor];
      if (!ev) {
        // Sang vòng mới
        this.loopIndex += 1;
        this.loopStart += LOOP_SECONDS;
        this.events = buildLoop(this.loopIndex % 3 === 0 ? 0 : 1);
        this.cursor = 0;
        continue;
      }
      const when = this.loopStart + timeOf(ev.at);
      if (when > horizon) break;
      this.cursor += 1;
      if (when < this.ctx.currentTime - 0.05) continue; // bỏ nốt đã trễ (ví dụ sau khi tab bị ẩn)
      if (!partEnabled(ev.part, this.layer)) continue;
      const human = (Math.random() * 2 - 1) * 0.008;
      const vel = ev.vel * (0.9 + Math.random() * 0.2);
      const t = Math.max(this.ctx.currentTime, when + (ev.part === "melody" ? human : human * 0.5));
      if (ev.part === "pad") {
        // Cả hợp âm pad nằm trong nhiều event cùng thời điểm; phát một lần cho nốt đầu
        continue;
      }
      playTine(this.ctx, this.out, t, ev.midi, vel);
    }
    this.schedulePads(horizon);
    this.timer = setTimeout(this.tick, TICK_MS);
  };

  private lastPadAt = -1;
  private schedulePads(horizon: number) {
    if (!partEnabled("pad", this.layer)) return;
    const elapsedEighths = Math.floor((horizon - this.loopStart) / EIGHTH);
    const barStart = Math.floor(elapsedEighths / (EIGHTHS_PER_BAR * 2)) * EIGHTHS_PER_BAR * 2;
    const when = this.loopStart + timeOf(barStart);
    const key = this.loopIndex * 1000 + barStart;
    if (key === this.lastPadAt || when < this.ctx.currentTime - 0.05 || when > horizon) return;
    this.lastPadAt = key;
    const pads = this.events.filter((e) => e.part === "pad" && e.at === barStart).map((e) => e.midi);
    if (pads.length) playPad(this.ctx, this.out, when, pads, timeOf(barStart + 12) - timeOf(barStart), 1);
  }
}
