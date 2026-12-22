"use client";

import { motion, useTransform } from "motion/react";
import { atmosphere } from "@/lib/scene/SceneDirector";

/** Hai dải đen kiểu màn ảnh rộng, mỗi dải 7svh (DESIGN_SYSTEM.md §6). */
export function Letterbox() {
  const top = useTransform(atmosphere.letterbox, (v) => `${(v - 1) * 100}%`);
  const bottom = useTransform(atmosphere.letterbox, (v) => `${(1 - v) * 100}%`);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[55] h-canvas">
      <motion.div className="absolute inset-x-0 top-0 h-[7svh] bg-night-deep" style={{ y: top }} />
      <motion.div className="absolute inset-x-0 bottom-0 h-[7svh] bg-night-deep" style={{ y: bottom }} />
    </div>
  );
}
