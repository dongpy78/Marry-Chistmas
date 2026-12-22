"use client";

import { getMotionTier } from "@/lib/device/motionTier";
import { randRange } from "@/lib/math";
import { RGB, softDot, sparkStar } from "./sprites";

/**
 * FX canvas dùng chung (ANIMATION_SPEC.md §5.4): lấp lánh, bụi sáng, kim tuyến.
 * Object pool cố định 300 hạt. rAF chỉ chạy khi còn hạt sống.
 */

const MAX = 300;
const enum Kind {
  Spark = 0,
  Dot = 1,
  Confetti = 2,
}

type Particle = {
  alive: boolean;
  kind: Kind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
  rgb: string;
  rot: number;
  vr: number;
  g: number;
  drag: number;
  tw: number;
  a: number;
};

const pool: Particle[] = Array.from({ length: MAX }, () => ({
  alive: false,
  kind: Kind.Dot,
  x: 0,
  y: 0,
  vx: 0,
  vy: 0,
  life: 0,
  max: 1,
  size: 4,
  rgb: RGB.gold,
  rot: 0,
  vr: 0,
  g: 0,
  drag: 1,
  tw: 0,
  a: 1,
}));

let canvas: HTMLCanvasElement | null = null;
let ctx: CanvasRenderingContext2D | null = null;
let dpr = 1;
let raf = 0;
let running = false;
let last = 0;
let alive = 0;

function tierScale() {
  const t = getMotionTier();
  return t === "full" ? 1 : t === "lite" ? 0.5 : 0;
}

function emit(p: Partial<Particle> & { x: number; y: number }) {
  const slot = pool.find((q) => !q.alive);
  if (!slot) return;
  Object.assign(slot, {
    alive: true,
    kind: Kind.Dot,
    vx: 0,
    vy: 0,
    life: 0,
    max: 1,
    size: 4,
    rgb: RGB.gold,
    rot: 0,
    vr: 0,
    g: 0,
    drag: 0.98,
    tw: 0,
    a: 1,
    ...p,
  });
  alive += 1;
}

function frame(now: number) {
  if (!ctx || !canvas) {
    running = false;
    return;
  }
  const dt = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60;
  last = now;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  alive = 0;
  for (const p of pool) {
    if (!p.alive) continue;
    p.life += dt;
    if (p.life >= p.max) {
      p.alive = false;
      continue;
    }
    alive += 1;
    const dragK = Math.pow(p.drag, dt * 60);
    p.vx *= dragK;
    p.vy = p.vy * dragK + p.g * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.rot += p.vr * dt;

    const k = p.life / p.max;
    const fadeIn = Math.min(1, k / 0.12);
    const fadeOut = k > 0.6 ? 1 - (k - 0.6) / 0.4 : 1;
    const alpha = p.a * fadeIn * fadeOut;
    if (alpha <= 0.01) continue;

    if (p.kind === Kind.Confetti) {
      ctx.globalCompositeOperation = "source-over";
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(1, Math.cos(p.rot * 2.3));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = `rgb(${p.rgb})`;
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      ctx.restore();
      continue;
    }

    ctx.globalCompositeOperation = "lighter";
    const twinkle = p.tw > 0 ? 0.65 + 0.35 * Math.sin(p.life * p.tw) : 1;
    const s = p.size * twinkle;
    ctx.globalAlpha = alpha;
    if (p.kind === Kind.Spark) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.drawImage(sparkStar(p.rgb), -s, -s, s * 2, s * 2);
      ctx.restore();
    } else {
      ctx.drawImage(softDot(p.rgb, 0.2, 32), p.x - s, p.y - s, s * 2, s * 2);
    }
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";

  if (alive > 0 && !document.hidden) {
    raf = requestAnimationFrame(frame);
  } else {
    running = false;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
}

function kick() {
  if (running || !ctx || document.hidden) return;
  running = true;
  last = 0;
  raf = requestAnimationFrame(frame);
}

function onVisibility() {
  if (document.hidden) {
    cancelAnimationFrame(raf);
    running = false;
  } else if (alive > 0) {
    kick();
  }
}

export const fx = {
  attach(el: HTMLCanvasElement, pixelRatio: number) {
    canvas = el;
    ctx = el.getContext("2d");
    dpr = pixelRatio;
    document.addEventListener("visibilitychange", onVisibility);
  },
  setPixelRatio(pixelRatio: number) {
    dpr = pixelRatio;
  },
  detach() {
    cancelAnimationFrame(raf);
    running = false;
    canvas = null;
    ctx = null;
    document.removeEventListener("visibilitychange", onVisibility);
  },

  /** Hạt sáng bay lên chậm như tàn lửa (mở quà). */
  rise(o: { x: number; y: number; count: number; spread?: number; speed?: number; life?: number }) {
    const n = Math.round(o.count * tierScale());
    const spread = o.spread ?? 60;
    const speed = o.speed ?? 90;
    const palette = [RGB.gold, RGB.goldGlow, RGB.cream, RGB.gold];
    for (let i = 0; i < n; i++) {
      emit({
        kind: i % 3 === 0 ? Kind.Spark : Kind.Dot,
        x: o.x + randRange(-spread, spread),
        y: o.y + randRange(-8, 8),
        vx: randRange(-18, 18),
        vy: -randRange(speed * 0.4, speed),
        g: -6,
        drag: 0.985,
        max: randRange(1.4, (o.life ?? 2.6)),
        size: i % 3 === 0 ? randRange(5, 9) : randRange(1.6, 3.6),
        rgb: palette[i % palette.length]!,
        rot: Math.random() * Math.PI,
        vr: randRange(-1, 1),
        tw: randRange(6, 12),
        a: randRange(0.6, 1),
      });
    }
    kick();
  },

  /** Lấp lánh nhỏ khi chạm nút. */
  tapSparkle(x: number, y: number) {
    const n = Math.round(7 * tierScale());
    for (let i = 0; i < n; i++) {
      const a = (i / Math.max(1, n)) * Math.PI * 2 + Math.random() * 0.6;
      const v = randRange(50, 110);
      emit({
        kind: i % 2 ? Kind.Spark : Kind.Dot,
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - 20,
        g: 40,
        drag: 0.93,
        max: randRange(0.5, 0.9),
        size: i % 2 ? randRange(4, 6) : randRange(1.4, 2.4),
        rgb: i % 3 === 0 ? RGB.cream : RGB.gold,
        tw: 10,
      });
    }
    kick();
  },

  /** Vụn tuyết rơi khỏi cành khi cây rung (S03). */
  snowFall(o: { x: number; y: number; count: number; spreadX: number; spreadY: number }) {
    const n = Math.round(o.count * tierScale());
    for (let i = 0; i < n; i++) {
      emit({
        kind: Kind.Dot,
        x: o.x + randRange(-o.spreadX, o.spreadX),
        y: o.y + randRange(-o.spreadY, o.spreadY),
        vx: randRange(-10, 10),
        vy: randRange(10, 40),
        g: 60,
        drag: 0.97,
        max: randRange(0.9, 1.6),
        size: randRange(1.2, 2.6),
        rgb: RGB.snowCool,
        a: randRange(0.5, 0.9),
      });
    }
    kick();
  },

  /**
   * Kim tuyến giấy (S04 hộp #1): bung lên rồi rơi, xoay lách tách, chỉ trong phạm vi
   * khoảng `range` px quanh điểm phát (không tràn khắp màn hình).
   */
  confetti(o: { x: number; y: number; count: number; range?: number }) {
    const n = Math.round(o.count * tierScale());
    const range = o.range ?? 80;
    const palette = [RGB.gold, RGB.berry, RGB.cream, RGB.gold, RGB.berry];
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + randRange(-1.05, 1.05);
      const v = randRange(range * 1.6, range * 2.9);
      emit({
        kind: Kind.Confetti,
        x: o.x + randRange(-6, 6),
        y: o.y,
        vx: Math.cos(a) * v * 0.7,
        vy: Math.sin(a) * v,
        g: range * 5,
        drag: 0.93,
        max: randRange(1.1, 1.7),
        size: randRange(4, 7),
        rgb: palette[i % palette.length]!,
        rot: Math.random() * Math.PI,
        vr: randRange(-9, 9),
        a: randRange(0.75, 1),
      });
    }
    kick();
  },

  /** Bụi sáng rơi nhẹ / vệt đuôi của Đốm Sáng. */
  dust(o: { x: number; y: number; count?: number; spread?: number }) {
    const n = Math.max(o.count ?? 1, 1);
    const scale = tierScale();
    if (scale === 0) return;
    for (let i = 0; i < n; i++) {
      emit({
        kind: Kind.Dot,
        x: o.x + randRange(-(o.spread ?? 3), o.spread ?? 3),
        y: o.y + randRange(-(o.spread ?? 3), o.spread ?? 3),
        vx: randRange(-8, 8),
        vy: randRange(4, 18),
        g: 6,
        drag: 0.97,
        max: randRange(0.6, 1.2),
        size: randRange(1.2, 2.4),
        rgb: Math.random() < 0.5 ? RGB.goldGlow : RGB.cream,
        a: randRange(0.4, 0.8),
      });
    }
    kick();
  },
};
