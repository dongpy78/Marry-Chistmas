"use client";

import { motion, useMotionValue, type MotionValue } from "motion/react";
import type { CSSProperties, RefObject } from "react";
import { GlobeBackdrop, GlobeSnow, GlobeTree, OpenedGiftMini, type GlobeSnowHandle } from "@/components/art/SnowGlobe";
import { WishBoxDreamy, WishBoxGentle, WishBoxPlayful } from "@/components/art/WishBoxes";

/**
 * Bên trong quả cầu: cả hành trình thu nhỏ — gò tuyết, cây đã thắp, (S07) hộp quà lớn đã mở
 * cùng ba hộp quà nhỏ, tuyết riêng, và mỏ neo cho Đốm Sáng.
 * Tọa độ theo % của khung vuông ngoại tiếp hình cầu (WORLD_BOX).
 */

const TREE_FRAME: CSSProperties = { left: "26%", top: "11.7%", width: "48%", height: "67.2%" };

/** Mặt tuyết tại x (0..1), khớp đường cong trong GlobeBackdrop. */
const ground = (x: number) => 0.76 - 0.2 * x * (1 - x);

/** Đặt vật có đáy ở `base` (tỷ lệ chiều cao viewBox) lên mặt tuyết tại tâm x. */
function onSnow(x: number, w: number, aspect: number, base: number, sink = 0.012): CSSProperties {
  const h = w * aspect;
  const bottom = ground(x) + sink;
  return {
    left: `${(x - w / 2) * 100}%`,
    width: `${w * 100}%`,
    height: `${h * 100}%`,
    top: `${(bottom - h * base) * 100}%`,
  };
}

const BOX_ASPECT = 140 / 120;
const BOX_BASE = 128 / 140;

export function GlobeWorld({
  variant,
  snowHandle,
  emberRef,
  breathe,
  bulbsOpacity,
  innerGlow,
  snowCount,
}: {
  variant: "wish" | "finale";
  snowHandle: RefObject<GlobeSnowHandle | null>;
  emberRef: RefObject<HTMLSpanElement | null>;
  breathe: boolean;
  bulbsOpacity?: MotionValue<number> | number;
  innerGlow?: MotionValue<number>;
  snowCount: number;
}) {
  const boxGlow = useMotionValue(0.7);
  return (
    <div className="absolute inset-0">
      <GlobeBackdrop warm={variant === "finale" ? 1 : 0.8} />
      {/* bóng mềm dưới gốc cây */}
      <div
        className="absolute"
        style={{
          left: "30%",
          width: "40%",
          top: "68%",
          height: "6%",
          background: "radial-gradient(closest-side, rgba(3,10,20,0.45), rgba(3,10,20,0))",
        }}
      />
      <div className="absolute" style={TREE_FRAME}>
        <GlobeTree breathe={breathe} bulbsOpacity={bulbsOpacity} />
      </div>

      {variant === "finale" && (
        <>
          <div className="absolute" style={onSnow(0.17, 0.2, 100 / 120, 0.9, 0.02)}>
            <OpenedGiftMini />
          </div>
          <div className="absolute" style={onSnow(0.36, 0.13, BOX_ASPECT, BOX_BASE, 0.03)}>
            <WishBoxPlayful open reduced glow={boxGlow} />
          </div>
          <div className="absolute" style={onSnow(0.555, 0.15, BOX_ASPECT, BOX_BASE, 0.035)}>
            <WishBoxDreamy open reduced glow={boxGlow} />
          </div>
          <div className="absolute" style={onSnow(0.76, 0.13, BOX_ASPECT, BOX_BASE, 0.02)}>
            <WishBoxGentle open reduced glow={boxGlow} />
          </div>
        </>
      )}

      {innerGlow && (
        <motion.div
          className="pointer-events-none absolute inset-0"
          style={{
            opacity: innerGlow,
            background: "radial-gradient(circle at 50% 58%, rgba(255,214,150,0.5), rgba(255,214,150,0) 62%)",
          }}
        />
      )}

      <GlobeSnow count={snowCount} ref={snowHandle} />

      <span
        ref={emberRef}
        aria-hidden
        className="absolute block h-1 w-1"
        style={variant === "finale" ? { left: "68%", top: "50%" } : { left: "67%", top: "56%" }}
      />
    </div>
  );
}
