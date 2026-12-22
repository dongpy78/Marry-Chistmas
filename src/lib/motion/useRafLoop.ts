"use client";

import { useEffect, useRef } from "react";

/**
 * Vòng lặp requestAnimationFrame tự dọn dẹp.
 * - Dừng khi `active` = false, khi unmount, và khi tab bị ẩn (document.hidden).
 * - `cb(dt, t)`: dt (giây, đã giới hạn ≤ 0.05), t (giây kể từ khi bắt đầu).
 */
export function useRafLoop(cb: (dt: number, t: number) => void, active = true) {
  const cbRef = useRef(cb);
  useEffect(() => {
    cbRef.current = cb;
  }, [cb]);

  useEffect(() => {
    if (!active) return;
    let raf = 0;
    let last = 0;
    let elapsed = 0;
    let running = false;

    const frame = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60;
      last = now;
      elapsed += dt;
      cbRef.current(dt, elapsed);
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (running || document.hidden) return;
      running = true;
      last = 0;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };
    const onVisibility = () => (document.hidden ? stop() : start());

    start();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [active]);
}
