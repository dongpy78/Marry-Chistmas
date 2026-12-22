"use client";

import { motion } from "motion/react";

/**
 * Sao băng bằng DOM (ANIMATION_SPEC.md §6.5): đầu sao nhỏ sáng + đuôi gradient mảnh.
 * Chỉ animate transform/opacity. `angle` tính bằng độ (0 = sang phải, 90 = xuống dưới).
 */
export function ShootingStar({
  x,
  y,
  angle,
  length,
  distance,
  duration,
  delay = 0,
  thickness = 1.6,
  head = 5,
  onDone,
}: {
  x: number;
  y: number;
  angle: number;
  length: number;
  distance: number;
  duration: number;
  delay?: number;
  thickness?: number;
  head?: number;
  onDone?: () => void;
}) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute"
      style={{ left: x, top: y, width: 0, height: 0, transform: `rotate(${angle}deg)`, transformOrigin: "0 0" }}
    >
      <motion.div
        className="absolute left-0 top-0"
        initial={{ x: 0, opacity: 0 }}
        animate={{ x: distance, opacity: [0, 1, 1, 0] }}
        transition={{
          x: { duration, delay, ease: [0.3, 0.1, 0.5, 1] },
          opacity: { duration, delay, times: [0, 0.08, 0.7, 1], ease: "linear" },
        }}
        onAnimationComplete={onDone}
      >
        <motion.span
          className="absolute block rounded-full"
          style={{
            right: 0,
            top: -thickness / 2,
            width: length,
            height: thickness,
            transformOrigin: "100% 50%",
            background: "linear-gradient(90deg, rgba(255,236,200,0) 0%, rgba(255,236,200,0.35) 55%, rgba(255,248,232,0.95) 100%)",
          }}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: [0, 1, 1, 0.4] }}
          transition={{ duration, delay, times: [0, 0.35, 0.75, 1], ease: "easeOut" }}
        />
        <span
          className="absolute block rounded-full"
          style={{
            left: -head * 2,
            top: -head * 2,
            width: head * 4,
            height: head * 4,
            background:
              "radial-gradient(closest-side, rgba(255,252,244,1) 0%, rgba(255,240,205,0.85) 22%, rgba(255,214,150,0.25) 50%, rgba(255,214,150,0) 100%)",
          }}
        />
      </motion.div>
    </div>
  );
}
