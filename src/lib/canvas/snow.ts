"use client";

import { clamp, noise1, randRange } from "@/lib/math";
import type { MotionTier } from "@/lib/device/motionTier";
import { impulses } from "@/lib/input/pointer";
import { bokehDisc, crystal, RGB, softDot } from "./sprites";

/**
 * Tuyết nhiều lớp (ANIMATION_SPEC.md §5.1).
 * - Lớp "far" vẽ tuyết xa + tuyết giữa + bokeh (nằm sau nội dung).
 * - Lớp "near" vẽ tuyết gần, to và nhòe (nằm trước nội dung).
 * Dữ liệu nằm trong Float32Array, không tạo object mới mỗi frame.
 */

export type SnowEnv = {
  w: number;
  h: number;
  t: number;
  dt: number;
  tier: MotionTier;
  density: number;
  timeScale: number;
  warmth: number;
  bokeh: number;
  /** Độ dịch camera trong frame này, tính bằng px (dương = thế giới trôi xuống) */
  camShift: number;
  key: { x: number; y: number; r: number; intensity: number; warmth: number };
};

type DepthSpec = {
  share: number;
  r: [number, number];
  vy: [number, number];
  a: [number, number];
  wind: number;
  parallax: number;
  sway: [number, number];
};

const DEPTHS: DepthSpec[] = [
  { share: 0.55, r: [0.6, 1.4], vy: [16, 32], a: [0.3, 0.55], wind: 0.5, parallax: 0.35, sway: [4, 10] },
  { share: 0.35, r: [1.4, 2.6], vy: [32, 58], a: [0.55, 0.85], wind: 0.8, parallax: 0.6, sway: [8, 16] },
  { share: 0.1, r: [5, 11], vy: [70, 120], a: [0.2, 0.4], wind: 1.3, parallax: 1.1, sway: [10, 22] },
];

const BASE_COUNT: Record<MotionTier, { mobile: number; desktop: number }> = {
  full: { mobile: 150, desktop: 260 },
  lite: { mobile: 80, desktop: 130 },
  reduced: { mobile: 30, desktop: 40 },
};

const BOKEH_COUNT: Record<MotionTier, number> = { full: 14, lite: 7, reduced: 5 };
const MAX_DENSITY = 1.5;

export class SnowField {
  private readonly layer: "far" | "near";
  private cap = 0;
  private x = new Float32Array(0);
  private y = new Float32Array(0);
  private r = new Float32Array(0);
  private vy = new Float32Array(0);
  private a = new Float32Array(0);
  private sway = new Float32Array(0);
  private freq = new Float32Array(0);
  private phase = new Float32Array(0);
  private depth = new Uint8Array(0);
  private hero = new Uint8Array(0);
  private rot = new Float32Array(0);
  private pvx = new Float32Array(0);
  private pvy = new Float32Array(0);
  private baseCount = 0;

  private bokeh: { x: number; y: number; r: number; vx: number; vy: number; a: number; c: string; ph: number }[] = [];

  private nextGust = randRange(8, 14);
  private gustStart = -100;
  private gustAmp = 0;

  private w = 0;
  private h = 0;
  private tier: MotionTier = "lite";

  constructor(layer: "far" | "near") {
    this.layer = layer;
  }

  /** Khởi tạo lại khi kích thước hoặc tier thay đổi. */
  configure(w: number, h: number, tier: MotionTier) {
    const sizeChanged = Math.abs(w - this.w) > 40 || Math.abs(h - this.h) > 120;
    if (!sizeChanged && tier === this.tier && this.cap > 0) {
      this.w = w;
      this.h = h;
      return;
    }
    this.w = w;
    this.h = h;
    this.tier = tier;
    const total = w >= 900 ? BASE_COUNT[tier].desktop : BASE_COUNT[tier].mobile;
    const share = this.layer === "far" ? DEPTHS[0]!.share + DEPTHS[1]!.share : DEPTHS[2]!.share;
    this.baseCount = Math.round(total * share);
    this.cap = Math.ceil(this.baseCount * MAX_DENSITY);
    const n = this.cap;
    this.x = new Float32Array(n);
    this.y = new Float32Array(n);
    this.r = new Float32Array(n);
    this.vy = new Float32Array(n);
    this.a = new Float32Array(n);
    this.sway = new Float32Array(n);
    this.freq = new Float32Array(n);
    this.phase = new Float32Array(n);
    this.depth = new Uint8Array(n);
    this.hero = new Uint8Array(n);
    this.rot = new Float32Array(n);
    this.pvx = new Float32Array(n);
    this.pvy = new Float32Array(n);

    let heroes = 0;
    const maxHeroes = tier === "full" && this.layer === "far" ? 2 : 0;
    for (let i = 0; i < n; i++) {
      const d =
        this.layer === "near" ? 2 : Math.random() < DEPTHS[0]!.share / (DEPTHS[0]!.share + DEPTHS[1]!.share) ? 0 : 1;
      this.depth[i] = d;
      const isHero = d === 1 && heroes < maxHeroes && i % 37 === 5;
      if (isHero) heroes += 1;
      this.hero[i] = isHero ? 1 : 0;
      this.spawn(i, true);
    }

    this.bokeh = [];
    if (this.layer === "far") {
      // Chủ yếu kem/trắng: màu đỏ hay vàng đậm ở độ trong suốt thấp trên nền xanh đêm sẽ thành vệt nâu/xám đục.
      const palette = [RGB.cream, RGB.snowCool, RGB.cream, RGB.goldGlow, RGB.cream];
      for (let i = 0; i < BOKEH_COUNT[tier]; i++) {
        this.bokeh.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: randRange(10, 40) * (w >= 900 ? 1.3 : 1),
          vx: randRange(-3, 3),
          vy: randRange(-6, -2),
          a: randRange(0.05, 0.16),
          c: palette[i % palette.length]!,
          ph: Math.random() * Math.PI * 2,
        });
      }
    }
  }

  private spawn(i: number, anywhere: boolean) {
    const spec = DEPTHS[this.depth[i]!]!;
    const reduced = this.tier === "reduced";
    const hero = this.hero[i] === 1;
    this.r[i] = hero ? randRange(5, 7) : randRange(spec.r[0], spec.r[1]);
    this.vy[i] = randRange(spec.vy[0], spec.vy[1]) * (reduced ? 0.6 : 1) * (hero ? 0.75 : 1);
    this.a[i] = randRange(spec.a[0], spec.a[1]);
    this.sway[i] = reduced ? 0 : randRange(spec.sway[0], spec.sway[1]);
    this.freq[i] = randRange(0.4, 1.1);
    this.phase[i] = Math.random() * Math.PI * 2;
    this.rot[i] = Math.random() * Math.PI;
    this.pvx[i] = 0;
    this.pvy[i] = 0;
    this.x[i] = Math.random() * (this.w + 80) - 40;
    this.y[i] = anywhere ? Math.random() * this.h : -this.r[i]! * 2 - Math.random() * 40;
  }

  private wind(t: number, dt: number) {
    let base = Math.sin(t * 0.07) * 10 + noise1(t * 0.15) * 9 + 6;
    if (this.tier === "full") {
      if (t > this.nextGust) {
        this.gustStart = t;
        this.gustAmp = randRange(40, 70);
        this.nextGust = t + randRange(15, 25);
      }
      const g = (t - this.gustStart) / 2.5;
      if (g >= 0 && g <= 1) base += Math.sin(g * Math.PI) * this.gustAmp;
    }
    void dt;
    return base;
  }

  step(ctx: CanvasRenderingContext2D, env: SnowEnv) {
    const { w, h, dt, t, tier } = env;
    const reduced = tier === "reduced";
    const wind = reduced ? 4 : this.wind(t, dt);
    const ts = env.timeScale;
    const densityCount = this.baseCount * clamp(env.density, 0, MAX_DENSITY);
    const n = Math.min(this.cap, Math.ceil(densityCount));

    const coolSmall = softDot(RGB.snowCool, 0.45, 32);
    const warmSmall = softDot(RGB.snowWarm, 0.45, 32);
    const coolSoft = softDot(RGB.snowCool, 0.04, 64);
    const warmSoft = softDot(RGB.snowWarm, 0.04, 64);
    const crystalSprite = crystal(64);

    const kx = env.key.x * w;
    const ky = env.key.y * h;
    const kr = env.key.r * Math.max(w, h);
    const kr2 = kr * kr;
    const push = !reduced && impulses.length > 0;
    const drag = Math.exp(-dt * 4);

    // Bokeh (chỉ ở lớp xa)
    if (this.layer === "far" && env.bokeh > 0.01) {
      ctx.globalCompositeOperation = "lighter";
      for (const b of this.bokeh) {
        if (!reduced) {
          b.x += b.vx * dt;
          b.y += b.vy * dt + env.camShift * 0.8;
        } else {
          b.y += env.camShift * 0.8;
        }
        if (b.y < -b.r * 2) b.y += h + b.r * 4;
        if (b.y > h + b.r * 2) b.y -= h + b.r * 4;
        if (b.x < -b.r * 2) b.x += w + b.r * 4;
        if (b.x > w + b.r * 2) b.x -= w + b.r * 4;
        const breath = reduced ? 1 : 0.75 + 0.25 * Math.sin(t * 0.5 + b.ph);
        ctx.globalAlpha = b.a * breath * env.bokeh;
        const s = b.r * 2;
        ctx.drawImage(bokehDisc(b.c), b.x - b.r, b.y - b.r, s, s);
      }
      ctx.globalCompositeOperation = "source-over";
    }

    for (let i = 0; i < n; i++) {
      const d = this.depth[i]!;
      const spec = DEPTHS[d]!;

      // Chuyển động
      let px = this.pvx[i]!;
      let py = this.pvy[i]!;
      if (push) {
        for (const imp of impulses) {
          const dx = this.x[i]! - imp.x;
          const dy = this.y[i]! - imp.y;
          const dd = dx * dx + dy * dy;
          if (dd < 8100 && dd > 0.01) {
            const dist = Math.sqrt(dd);
            const k = (1 - dist / 90) * (1 - imp.age / 0.6) * (d === 2 ? 1.4 : d === 1 ? 1 : 0.6);
            px += (dx / dist) * 260 * k * dt * 6 + imp.vx * 0.02 * k;
            py += (dy / dist) * 260 * k * dt * 6 + imp.vy * 0.02 * k;
          }
        }
      }
      px *= drag;
      py *= drag;
      this.pvx[i] = px;
      this.pvy[i] = py;

      const swayV = this.sway[i]! * Math.sin(t * this.freq[i]! * ts + this.phase[i]!);
      this.x[i] = this.x[i]! + (wind * spec.wind + swayV + px) * dt * (0.4 + 0.6 * ts);
      this.y[i] = this.y[i]! + (this.vy[i]! * ts + py) * dt + env.camShift * spec.parallax;
      if (this.hero[i]) this.rot[i] = this.rot[i]! + dt * 0.35 * ts;

      const r = this.r[i]!;
      if (this.y[i]! > h + r * 2) this.spawn(i, false);
      else if (this.y[i]! < -r * 2 - 80) this.y[i] = this.y[i]! + h + r * 4 + 80;
      if (this.x[i]! > w + 40) this.x[i] = -30;
      else if (this.x[i]! < -40) this.x[i] = w + 30;

      // Vẽ
      const fade = clamp(densityCount - i);
      let alpha = this.a[i]! * fade;
      if (alpha < 0.005) continue;

      let warmMix = env.warmth * 0.5;
      const dx = this.x[i]! - kx;
      const dy = this.y[i]! - ky;
      const dd = dx * dx + dy * dy;
      if (dd < kr2) {
        let f = 1 - Math.sqrt(dd) / kr;
        f = f * f * (3 - 2 * f);
        alpha *= 1 + 0.6 * f * env.key.intensity;
        warmMix = clamp(warmMix + f * env.key.warmth * env.key.intensity);
      }
      alpha = Math.min(alpha, 1);

      const x = this.x[i]!;
      const y = this.y[i]!;
      if (this.hero[i]) {
        const s = r * 2.6;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(this.rot[i]!);
        ctx.globalAlpha = alpha * 0.9;
        ctx.drawImage(crystalSprite, -s / 2, -s / 2, s, s);
        ctx.restore();
        continue;
      }
      const soft = d === 2;
      const s = soft ? r * 2.4 : r * 2.2;
      const cool = soft ? coolSoft : coolSmall;
      const warm = soft ? warmSoft : warmSmall;
      if (warmMix > 0.03) {
        ctx.globalAlpha = alpha * warmMix;
        ctx.drawImage(warm, x - s / 2, y - s / 2, s, s);
        ctx.globalAlpha = alpha * (1 - warmMix);
      } else {
        ctx.globalAlpha = alpha;
      }
      ctx.drawImage(cool, x - s / 2, y - s / 2, s, s);
    }
    ctx.globalAlpha = 1;
  }
}
