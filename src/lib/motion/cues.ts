/**
 * Các "cue" (âm thanh, hạt, Đốm Sáng) gắn vào đồng hồ của một chuỗi animation.
 * Khi tua nhanh, cue trang trí bị bỏ qua; cue thiết yếu (essential) vẫn chạy.
 */
export type Cue = { at: number; run: () => void; essential?: boolean };

export class CueRunner {
  private cues: Cue[] = [];
  private fired = new Set<number>();

  load(cues: Cue[]) {
    this.cues = [...cues].sort((a, b) => a.at - b.at);
    this.fired.clear();
  }

  /** Chạy mọi cue có mốc ≤ t chưa chạy. */
  tick(t: number) {
    this.cues.forEach((cue, i) => {
      if (!this.fired.has(i) && t >= cue.at) {
        this.fired.add(i);
        cue.run();
      }
    });
  }

  /** Tua nhanh tới `t`: đánh dấu bỏ qua cue trang trí trước mốc đó. */
  skipTo(t: number) {
    this.cues.forEach((cue, i) => {
      if (cue.at < t && !cue.essential) this.fired.add(i);
    });
  }

  /** Chạy nốt các cue thiết yếu còn lại (khi chuỗi kết thúc mà rAF đang tạm dừng). */
  flushEssential() {
    this.cues.forEach((cue, i) => {
      if (cue.essential && !this.fired.has(i)) {
        this.fired.add(i);
        cue.run();
      }
    });
  }
}
