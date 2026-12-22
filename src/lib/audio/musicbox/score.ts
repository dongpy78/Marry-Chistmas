/**
 * "Silent Night" (Stille Nacht) — giai điệu của Franz Xaver Gruber, 1818. Phạm vi công cộng.
 * Bản phối hộp nhạc dưới đây do dự án tự viết (Sol trưởng, nhịp 3/4).
 *
 * Đơn vị thời gian: móc đơn (1 ô nhịp 3/4 = 6 móc đơn).
 * Giai điệu được ghi ở Đô trưởng rồi dịch lên quãng 5 (+7 nửa cung) sang Sol trưởng.
 */

const TRANSPOSE = 7;

/** [midi (Đô trưởng), độ dài theo móc đơn] cho từng ô nhịp. */
const MELODY_C: [number, number][][] = [
  [[67, 3], [69, 1], [67, 2]], // 1  Si-lent night
  [[64, 6]],
  [[67, 3], [69, 1], [67, 2]], // 3  ho-ly night
  [[64, 6]],
  [[74, 4], [74, 2]], // 5  All is calm
  [[71, 6]],
  [[72, 4], [72, 2]], // 7  all is bright
  [[67, 6]],
  [[69, 4], [69, 2]], // 9  Round yon vir-
  [[72, 3], [71, 1], [69, 2]],
  [[67, 3], [69, 1], [67, 2]], // 11
  [[64, 6]],
  [[69, 4], [69, 2]], // 13 Ho-ly in-
  [[72, 3], [71, 1], [69, 2]],
  [[67, 3], [69, 1], [67, 2]], // 15
  [[64, 6]],
  [[74, 4], [74, 2]], // 17 Sleep in hea-
  [[77, 3], [74, 1], [71, 2]],
  [[72, 6]], // 19 peace
  [[76, 6]],
  [[72, 2], [67, 2], [64, 2]], // 21 Sleep in hea-
  [[67, 3], [65, 1], [62, 2]],
  [[60, 6]], // 23 peace
  [], // 24 nghỉ, để nốt cuối ngân
];

/** Hợp âm từng ô nhịp (bậc trong Sol trưởng): I = G, IV = C, V = D */
type Degree = "I" | "IV" | "V";
const HARMONY: Degree[] = [
  "I", "I", "I", "I",
  "V", "V", "I", "I",
  "IV", "IV", "I", "I",
  "IV", "IV", "I", "I",
  "V", "V", "I", "I",
  "I", "V", "I", "I",
];

/** Bass (nốt gốc) và hai nốt hợp âm rải nhẹ ở phách 2–3, đã ở Sol trưởng. */
const CHORD: Record<Degree, { bass: number; tones: [number, number]; pad: number[] }> = {
  I: { bass: 55, tones: [67, 71], pad: [55, 62, 67, 71] },
  IV: { bass: 48, tones: [64, 67], pad: [48, 55, 64, 67] },
  V: { bass: 50, tones: [66, 69], pad: [50, 57, 62, 66] },
};

export type Part = "melody" | "echo" | "bass" | "chord" | "pad";

export type ScoreEvent = {
  /** thời điểm tính bằng móc đơn kể từ đầu vòng */
  at: number;
  midi: number;
  /** độ dài theo móc đơn */
  len: number;
  part: Part;
  vel: number;
  bar: number;
};

export const BARS = 24;
export const EIGHTHS_PER_BAR = 6;

/**
 * Sinh các nốt của một vòng.
 * variation 0: giai điệu gốc; ≥1: thêm tiếng vọng quãng tám thật nhỏ trên các nốt dài.
 */
export function buildLoop(variation: number): ScoreEvent[] {
  const events: ScoreEvent[] = [];
  MELODY_C.forEach((bar, b) => {
    let pos = b * EIGHTHS_PER_BAR;
    bar.forEach(([midi, len], i) => {
      const accent = i === 0 ? 1 : 0.82;
      events.push({ at: pos, midi: midi + TRANSPOSE, len, part: "melody", vel: 0.9 * accent, bar: b });
      if (variation >= 1 && len === 6 && b < 22) {
        events.push({ at: pos + 3, midi: midi + TRANSPOSE + 12, len: 3, part: "echo", vel: 0.32, bar: b });
      }
      pos += len;
    });

    const chord = CHORD[HARMONY[b] ?? "I"];
    const start = b * EIGHTHS_PER_BAR;
    if (b < 23) {
      events.push({ at: start, midi: chord.bass, len: 6, part: "bass", vel: 0.62, bar: b });
      events.push({ at: start + 2, midi: chord.tones[0], len: 2, part: "chord", vel: 0.34, bar: b });
      events.push({ at: start + 4, midi: chord.tones[1], len: 2, part: "chord", vel: 0.3, bar: b });
    } else {
      events.push({ at: start, midi: chord.bass, len: 12, part: "bass", vel: 0.5, bar: b });
    }
    if (b % 2 === 0) {
      chord.pad.forEach((m) => events.push({ at: start, midi: m, len: 12, part: "pad", vel: 0.5, bar: b }));
    }
  });
  return events.sort((a, b) => a.at - b.at);
}

/** Lớp nhạc → phần được phát. */
export function partEnabled(part: Part, layer: number): boolean {
  if (layer < 0) return false;
  switch (part) {
    case "melody":
    case "echo":
      return true;
    case "bass":
      return layer >= 1;
    case "chord":
      return layer >= 2;
    case "pad":
      return layer >= 3;
  }
}

/** Gam Sol ngũ cung để tiếng chuông luôn hòa với nhạc nền. */
export const PENTATONIC_G = [79, 81, 83, 86, 88, 91] as const;
