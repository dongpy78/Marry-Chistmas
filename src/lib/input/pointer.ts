"use client";

/**
 * Các "xung lực" từ ngón tay để tuyết dạt ra (ANIMATION_SPEC §5.1).
 * Listener passive trên window, không chặn tương tác của nội dung.
 */
export type Impulse = { x: number; y: number; vx: number; vy: number; age: number };

const MAX = 6;
export const impulses: Impulse[] = [];
let installed = 0;
let last: { x: number; y: number; t: number } | null = null;

function push(x: number, y: number, vx: number, vy: number) {
  impulses.push({ x, y, vx, vy, age: 0 });
  if (impulses.length > MAX) impulses.shift();
}

function onDown(e: PointerEvent) {
  last = { x: e.clientX, y: e.clientY, t: performance.now() };
  push(e.clientX, e.clientY, 0, 0);
}

function onMove(e: PointerEvent) {
  if (e.pointerType === "mouse" && e.buttons === 0) {
    last = null;
    return;
  }
  const now = performance.now();
  if (last && now - last.t > 30) {
    const dt = (now - last.t) / 1000;
    push(e.clientX, e.clientY, (e.clientX - last.x) / dt, (e.clientY - last.y) / dt);
    last = { x: e.clientX, y: e.clientY, t: now };
  }
}

function onUp() {
  last = null;
}

export function installPointerImpulses() {
  installed += 1;
  if (installed === 1) {
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
  }
  return () => {
    installed -= 1;
    if (installed === 0) {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    }
  };
}

/** Gọi một lần mỗi frame (bởi lớp tuyết xa) để làm già các xung lực. */
export function ageImpulses(dt: number) {
  for (let i = impulses.length - 1; i >= 0; i--) {
    const imp = impulses[i];
    if (!imp) continue;
    imp.age += dt;
    if (imp.age > 0.6) impulses.splice(i, 1);
  }
}
