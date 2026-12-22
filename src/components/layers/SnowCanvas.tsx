"use client";

import { useEffect, useRef } from "react";
import { camera } from "@/lib/camera/CameraStore";
import { fitCanvas } from "@/lib/canvas/resize";
import { SnowField } from "@/lib/canvas/snow";
import { reportFrame } from "@/lib/device/frameBudget";
import { useMotionTier } from "@/lib/device/motionTier";
import { ageImpulses, installPointerImpulses } from "@/lib/input/pointer";
import { useRafLoop } from "@/lib/motion/useRafLoop";
import { atmosphere } from "@/lib/scene/SceneDirector";

/** Lớp tuyết: "far" (sau nội dung, kèm bokeh) hoặc "near" (trước nội dung, to và nhòe). */
export function SnowCanvas({ layer }: { layer: "far" | "near" }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tier = useMotionTier();
  const field = useRef<SnowField | null>(null);
  const size = useRef({ w: 0, h: 0, dpr: 1 });
  const lastCamY = useRef<number | null>(null);
  const lastNow = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    field.current ??= new SnowField(layer);
    const resize = () => {
      size.current = fitCanvas(canvas, tier === "full" ? 2 : 1.5);
      field.current?.configure(size.current.w, size.current.h, tier);
    };
    resize();
    let t: ReturnType<typeof setTimeout> | null = null;
    const ro = new ResizeObserver(() => {
      if (t) clearTimeout(t);
      t = setTimeout(resize, 120);
    });
    ro.observe(canvas);
    return () => {
      if (t) clearTimeout(t);
      ro.disconnect();
    };
  }, [layer, tier]);

  useEffect(() => {
    if (layer !== "far" || tier === "reduced") return;
    return installPointerImpulses();
  }, [layer, tier]);

  useRafLoop((dt, t) => {
    const canvas = canvasRef.current;
    const f = field.current;
    if (!canvas || !f) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (layer === "far") {
      const now = performance.now();
      if (lastNow.current) reportFrame((now - lastNow.current) / 1000);
      lastNow.current = now;
      ageImpulses(dt);
    }

    const { w, h, dpr } = size.current;
    const camY = camera.y.get();
    const camShift = lastCamY.current === null ? 0 : -(camY - lastCamY.current) * h;
    lastCamY.current = camY;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    f.step(ctx, {
      w,
      h,
      t,
      dt,
      tier,
      density: atmosphere.snowDensity.get(),
      timeScale: atmosphere.snowTimeScale.get(),
      warmth: atmosphere.snowWarmth.get(),
      bokeh: atmosphere.bokeh.get(),
      camShift,
      key: {
        x: atmosphere.keyX.get(),
        y: atmosphere.keyY.get(),
        r: atmosphere.keyRadius.get(),
        intensity: atmosphere.keyIntensity.get(),
        warmth: atmosphere.keyWarmth.get(),
      },
    });
  });

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={`pointer-events-none fixed inset-x-0 top-0 w-full h-canvas ${layer === "far" ? "z-10" : "z-30"}`}
    />
  );
}
