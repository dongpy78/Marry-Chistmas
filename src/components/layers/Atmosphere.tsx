"use client";

import { motion, useMotionTemplate, useTransform } from "motion/react";
import { useEffect, useState } from "react";
import { useMotionTier } from "@/lib/device/motionTier";
import { atmosphere } from "@/lib/scene/SceneDirector";
import { flashColor, flashOpacity, flashX, flashY } from "@/lib/scene/flash";

/** Sinh texture grain một lần (128px) thay vì tải file. */
function makeGrain(): string {
  const size = 128;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  if (!ctx) return "";
  const img = ctx.createImageData(size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.random() * 255;
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL("image/png");
}

/** Vignette (độ đậm theo light rig), grain (tier full) và lớp sáng toàn màn hình (≤ 0.35). */
export function Atmosphere() {
  const tier = useMotionTier();
  const [grain, setGrain] = useState<string | null>(null);
  const vignetteOpacity = useTransform(atmosphere.vignette, (v) => v);
  const flashBg = useMotionTemplate`radial-gradient(circle at ${flashX}% ${flashY}%, ${flashColor} 0%, ${flashColor} 10%, transparent 75%)`;

  useEffect(() => {
    if (tier !== "full" || grain) return;
    const id = requestAnimationFrame(() => setGrain(makeGrain()));
    return () => cancelAnimationFrame(id);
  }, [tier, grain]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-50 h-canvas">
      <motion.div
        className="absolute inset-0"
        style={{
          opacity: vignetteOpacity,
          background: "radial-gradient(120% 90% at 50% 45%, transparent 52%, rgba(4,11,21,0.92) 100%)",
        }}
      />
      <motion.div className="absolute inset-0" style={{ opacity: flashOpacity, backgroundImage: flashBg }} />
      {tier === "full" && grain ? (
        <div
          // Không dùng mix-blend-mode trên lớp toàn màn hình (Safari rất chậm — ANIMATION_SPEC §10)
          className="absolute inset-0"
          style={{ backgroundImage: `url(${grain})`, backgroundSize: "128px 128px", opacity: 0.03 }}
        />
      ) : null}
    </div>
  );
}
