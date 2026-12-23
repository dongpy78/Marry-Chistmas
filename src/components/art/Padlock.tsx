"use client";

import { motion, useTransform, type MotionValue } from "motion/react";
import { useId } from "react";

/**
 * Ổ khóa vàng nhỏ treo trên ruy băng của hộp quà bí mật (Scene 00). viewBox 40×52.
 * - `open` 0 → 1: càng khóa nhấc lên (0 → 0.5) rồi xoay mở quanh chân trái (0.5 → 1).
 * - `glow` 0 → 1: quầng sáng ấm quanh ổ khóa (không đổi màu thân, chỉ thêm lớp sáng).
 * Mọi chuyển động là transform/opacity trên các nhóm SVG.
 */
export function Padlock({ open, glow }: { open: MotionValue<number>; glow: MotionValue<number> }) {
  const id = useId().replace(/:/g, "");
  const shackleY = useTransform(open, [0, 0.5, 1], [0, -7, -7]);
  const shackleRot = useTransform(open, [0, 0.5, 1], [0, 0, -40]);
  const keyGlow = useTransform(glow, [0, 1], [0, 0.9]);
  return (
    <svg viewBox="0 0 40 52" className="absolute inset-0 h-full w-full" style={{ overflow: "visible" }} aria-hidden>
      <defs>
        <radialGradient id={`pl-halo-${id}`}>
          <stop offset="0" stopColor="#FFE2A6" stopOpacity="0.85" />
          <stop offset="0.35" stopColor="#F2C677" stopOpacity="0.3" />
          <stop offset="1" stopColor="#F2C677" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`pl-body-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FBEBC4" />
          <stop offset="0.38" stopColor="#E3C17F" />
          <stop offset="0.75" stopColor="#B8935A" />
          <stop offset="1" stopColor="#7E5D2E" />
        </linearGradient>
        <linearGradient id={`pl-shackle-${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#9C7741" />
          <stop offset="0.4" stopColor="#F2DDAA" />
          <stop offset="0.7" stopColor="#D9B677" />
          <stop offset="1" stopColor="#8C6A39" />
        </linearGradient>
      </defs>

      {/* quầng sáng */}
      <motion.circle cx="20" cy="32" r="30" fill={`url(#pl-halo-${id})`} style={{ opacity: glow }} />

      {/* càng khóa (vẽ trước thân để chân càng "chui" vào thân) */}
      <motion.g style={{ y: shackleY, rotate: shackleRot, transformBox: "view-box", transformOrigin: "11px 24px" }}>
        <path d="M11,25 V14.5 A9,9 0 0 1 29,14.5 V25" fill="none" stroke="#5A4120" strokeOpacity="0.55" strokeWidth="5.6" strokeLinecap="round" />
        <path d="M11,25 V14.5 A9,9 0 0 1 29,14.5 V25" fill="none" stroke={`url(#pl-shackle-${id})`} strokeWidth="4.2" strokeLinecap="round" />
        <path d="M12.6,13 A7.4,7.4 0 0 1 22,7.6" fill="none" stroke="#FFF6DC" strokeOpacity="0.7" strokeWidth="1" strokeLinecap="round" />
      </motion.g>

      {/* bóng thân trên ruy băng */}
      <rect x="5.5" y="22.5" width="32" height="28" rx="5.5" fill="#2A1206" opacity="0.35" />
      {/* thân */}
      <rect x="4" y="20" width="32" height="28" rx="5.5" fill={`url(#pl-body-${id})`} />
      <rect x="4.6" y="20.6" width="30.8" height="26.8" rx="5" fill="none" stroke="#FFF4D6" strokeOpacity="0.55" strokeWidth="0.8" />
      <path d="M6,43 H34" stroke="#6C4F28" strokeOpacity="0.35" strokeWidth="0.8" />
      {/* lỗ khóa */}
      <circle cx="20" cy="31" r="3.4" fill="#4A3216" />
      <path d="M18.4,32.5 L17.6,40 H22.4 L21.6,32.5 Z" fill="#4A3216" />
      <motion.circle cx="20" cy="33" r="2.2" fill="#FFE7B0" style={{ opacity: keyGlow }} />
      {/* vệt bóng */}
      <path d="M8,24 Q9,22 12,22 H18" fill="none" stroke="#FFFBEE" strokeOpacity="0.8" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}
