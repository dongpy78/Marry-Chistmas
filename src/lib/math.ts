export const clamp = (v: number, min = 0, max = 1) => (v < min ? min : v > max ? max : v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const invLerp = (a: number, b: number, v: number) => clamp((v - a) / (b - a));
export const smoothstep = (a: number, b: number, v: number) => {
  const t = invLerp(a, b, v);
  return t * t * (3 - 2 * t);
};

/** Điểm trên đường bezier bậc 3. */
export function cubicBezierPoint(
  p0: number,
  p1: number,
  p2: number,
  p3: number,
  t: number,
): number {
  const u = 1 - t;
  return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3;
}

/** RNG có seed (mulberry32): cùng seed ⇒ cùng kết quả ở server và client. */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Value noise 1D mượt, giá trị trong [-1, 1]. Dùng cho lung linh và gió. */
const NOISE_SIZE = 256;
const noiseTable = (() => {
  const rand = mulberry32(1818);
  return Array.from({ length: NOISE_SIZE }, () => rand() * 2 - 1);
})();

export function noise1(x: number): number {
  const i = Math.floor(x);
  const f = x - i;
  const a = noiseTable[((i % NOISE_SIZE) + NOISE_SIZE) % NOISE_SIZE] ?? 0;
  const b = noiseTable[(((i + 1) % NOISE_SIZE) + NOISE_SIZE) % NOISE_SIZE] ?? 0;
  const s = f * f * (3 - 2 * f);
  return a + (b - a) * s;
}

export const randRange = (min: number, max: number) => min + Math.random() * (max - min);
