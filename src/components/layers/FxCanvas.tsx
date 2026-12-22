"use client";

import { useEffect, useRef } from "react";
import { fx } from "@/lib/canvas/fx";
import { fitCanvas } from "@/lib/canvas/resize";
import { useMotionTier } from "@/lib/device/motionTier";

/** Canvas hiệu ứng nhất thời dùng chung (z 40). rAF chỉ chạy khi có hạt. */
export function FxCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  const tier = useMotionTier();

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const maxDpr = tier === "full" ? 2 : 1.5;
    const { dpr } = fitCanvas(canvas, maxDpr);
    fx.attach(canvas, dpr);
    const ro = new ResizeObserver(() => fx.setPixelRatio(fitCanvas(canvas, maxDpr).dpr));
    ro.observe(canvas);
    return () => {
      ro.disconnect();
      fx.detach();
    };
  }, [tier]);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-40 w-full h-canvas" />;
}
