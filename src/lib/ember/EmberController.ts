"use client";

import { animate, motionValue } from "motion/react";
import { clamp, cubicBezierPoint } from "@/lib/math";
import { ease, spring } from "@/lib/motion/tokens";

/**
 * Đốm Sáng (ANIMATION_SPEC.md §4).
 * Một phần tử duy nhất sống suốt trải nghiệm. Các cảnh khai báo "mỏ neo" (anchor)
 * bằng useEmberAnchor(); controller cho Đốm Sáng bám theo hoặc bay giữa các mỏ neo
 * theo đường cong. Vị trí được cập nhật mỗi frame bởi component <Ember />.
 */

type Point = { x: number; y: number };
type AnchorOptions = { offsetX?: number; offsetY?: number };
type Anchor = { el: HTMLElement; opts: AnchorOptions };
type Target = string | Point;

type Flight = {
  from: Point;
  target: Target;
  startTarget: Point;
  c1: Point;
  c2Offset: Point;
  start: number;
  duration: number;
  resolve: () => void;
};

const anchors = new Map<string, Anchor>();

export const emberVisual = {
  opacity: motionValue(0),
  scale: motionValue(1),
  /** Độ sáng quầng (0..1.5) */
  glow: motionValue(1),
};

const state: {
  pos: Point;
  placed: boolean;
  attachedTo: Target | null;
  flight: Flight | null;
} = {
  pos: { x: -100, y: -100 },
  placed: false,
  attachedTo: null,
  flight: null,
};

export function registerAnchor(name: string, el: HTMLElement, opts: AnchorOptions = {}) {
  anchors.set(name, { el, opts });
}

export function unregisterAnchor(name: string, el: HTMLElement) {
  if (anchors.get(name)?.el === el) anchors.delete(name);
}

export function anchorPoint(target: Target): Point | null {
  if (typeof target !== "string") return target;
  const anchor = anchors.get(target);
  if (!anchor || !anchor.el.isConnected) return null;
  const r = anchor.el.getBoundingClientRect();
  return {
    x: r.left + r.width / 2 + (anchor.opts.offsetX ?? 0),
    y: r.top + r.height / 2 + (anchor.opts.offsetY ?? 0),
  };
}

function easeInOut(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export const ember = {
  get position(): Point {
    return state.pos;
  },
  get isFlying() {
    return state.flight !== null;
  },
  isPlaced() {
    return state.placed;
  },

  /** Đặt ngay tại mỏ neo và bám theo nó. */
  place(target: Target) {
    const p = anchorPoint(target);
    if (p) state.pos = { ...p };
    state.attachedTo = target;
    state.placed = true;
    if (state.flight) {
      state.flight.resolve();
      state.flight = null;
    }
  },

  /** Bay theo đường cong tới mỏ neo (mỏ neo có thể đang di chuyển). */
  flyTo(target: Target, opts: { duration?: number; bend?: number } = {}): Promise<void> {
    const to = anchorPoint(target);
    if (!to) {
      // Mỏ neo chưa có trong DOM: thử lại ở frame sau.
      return new Promise((resolve) => {
        requestAnimationFrame(() => ember.flyTo(target, opts).then(resolve));
      });
    }
    if (state.flight) state.flight.resolve();
    if (!state.placed) {
      ember.place(target);
      return Promise.resolve();
    }
    const from = { ...state.pos };
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const dist = Math.hypot(dx, dy) || 1;
    const bend = (opts.bend ?? 0.28) * dist;
    // Pháp tuyến: luôn cong sang một phía cố định theo hướng bay (không bay thẳng)
    const nx = -dy / dist;
    const ny = dx / dist;
    const side = dx >= 0 ? 1 : -1;
    const duration = opts.duration ?? clamp(dist / 650, 0.6, 1.4);

    return new Promise((resolve) => {
      state.attachedTo = null;
      state.flight = {
        from,
        target,
        startTarget: to,
        c1: { x: from.x + dx * 0.25 + nx * bend * side, y: from.y + dy * 0.25 + ny * bend * side },
        c2Offset: { x: -dx * 0.25 + nx * bend * side * 0.6, y: -dy * 0.25 + ny * bend * side * 0.6 },
        start: performance.now(),
        duration: duration * 1000,
        resolve,
      };
    });
  },

  /** "Gật" khi được chạm: 1 → 1.3 → 0.9 → 1 */
  nod() {
    animate(emberVisual.scale, [1, 1.3, 0.9, 1], { duration: 0.6, ease: "easeOut" });
  },

  setVisual(
    v: { opacity?: number; scale?: number; glow?: number },
    opts: { duration?: number; instant?: boolean } = {},
  ) {
    const d = opts.duration ?? 0.6;
    (Object.keys(v) as (keyof typeof v)[]).forEach((k) => {
      const value = v[k];
      if (value === undefined) return;
      if (opts.instant) emberVisual[k].jump(value);
      else animate(emberVisual[k], value, { duration: d, ease: ease.cinema });
    });
  },

  springScale(value: number) {
    animate(emberVisual.scale, value, spring.ember);
  },

  /** Gọi mỗi frame bởi <Ember />. */
  tick(now: number) {
    const f = state.flight;
    if (f) {
      const live = anchorPoint(f.target) ?? f.startTarget;
      const t = clamp((now - f.start) / f.duration);
      const e = easeInOut(t);
      const c2 = { x: live.x + f.c2Offset.x, y: live.y + f.c2Offset.y };
      state.pos = {
        x: cubicBezierPoint(f.from.x, f.c1.x, c2.x, live.x, e),
        y: cubicBezierPoint(f.from.y, f.c1.y, c2.y, live.y, e),
      };
      if (t >= 1) {
        state.flight = null;
        state.attachedTo = f.target;
        f.resolve();
      }
      return;
    }
    if (state.attachedTo) {
      const p = anchorPoint(state.attachedTo);
      if (p) state.pos = p;
    }
  },

  reset() {
    if (state.flight) state.flight.resolve();
    state.flight = null;
    state.attachedTo = null;
    state.placed = false;
    emberVisual.opacity.jump(0);
    emberVisual.scale.jump(1);
    emberVisual.glow.jump(1);
  },
};
