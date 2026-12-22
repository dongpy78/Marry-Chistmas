"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { audio } from "@/lib/audio/AudioEngine";
import { fx } from "@/lib/canvas/fx";
import { spring } from "@/lib/motion/tokens";

/**
 * Nút chính (DESIGN_SYSTEM.md §6): pill viền mảnh gold 60%, nền trong suốt,
 * sao 4 cánh nhỏ bên trái, hào quang "thở" phía sau.
 */
export function PrimaryButton({
  children,
  onPress,
  disabled,
  className = "",
}: {
  children: ReactNode;
  onPress: () => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <motion.button
      type="button"
      disabled={disabled}
      whileTap={{ scale: 0.96 }}
      transition={spring.press}
      onClick={(e) => {
        // Chỉ phát hạt tại điểm chạm thật (bàn phím: e.detail = 0)
        if (e.detail > 0) fx.tapSparkle(e.clientX, e.clientY);
        onPress();
        audio.chime("tap");
      }}
      className={`group no-callout relative inline-flex h-[52px] items-center justify-center gap-3 rounded-full px-[30px] text-[15px] font-medium tracking-[0.02em] text-cream transition-[border-color] duration-300 disabled:pointer-events-none ${className}`}
    >
      <span
        aria-hidden
        className="btn-breathe pointer-events-none absolute -inset-3 rounded-full"
        style={{
          background: "radial-gradient(closest-side, rgba(232,200,135,0.28), rgba(232,200,135,0) 100%)",
        }}
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-full border border-gold/60 transition-colors duration-200 group-active:border-gold"
        style={{ background: "linear-gradient(180deg, rgba(232,200,135,0.07), rgba(232,200,135,0.015))" }}
      />
      <Sparkle />
      <span className="relative">{children}</span>
    </motion.button>
  );
}

function Sparkle() {
  return (
    <svg aria-hidden viewBox="0 0 20 20" className="sparkle-blink relative h-[11px] w-[11px] text-gold">
      <path
        fill="currentColor"
        d="M10 0 C10.6 6.2 13.8 9.4 20 10 C13.8 10.6 10.6 13.8 10 20 C9.4 13.8 6.2 10.6 0 10 C6.2 9.4 9.4 6.2 10 0 Z"
      />
    </svg>
  );
}
