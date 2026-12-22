"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { useMotionTier } from "@/lib/device/motionTier";
import { ease } from "@/lib/motion/tokens";

const TAGS = { p: motion.p, span: motion.span, div: motion.div } as const;

/** "Soft fade" cho câu dẫn và caption: opacity + y 10 → 0 (0.9s). */
export function SoftFade({
  children,
  delay = 0,
  instant = false,
  show = true,
  as = "p",
  className = "",
  lang,
  duration = 0.9,
}: {
  children: ReactNode;
  delay?: number;
  instant?: boolean;
  show?: boolean;
  as?: "p" | "span" | "div";
  className?: string;
  lang?: string;
  duration?: number;
}) {
  const tier = useMotionTier();
  const Comp = TAGS[as];
  return (
    <Comp
      lang={lang}
      className={className}
      initial={{ opacity: 0, y: tier === "reduced" ? 0 : 10 }}
      animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y: tier === "reduced" ? 0 : 10 }}
      transition={
        instant
          ? { duration: 0.25 }
          : { delay: show ? delay : 0, duration, ease: ease.cinema }
      }
    >
      {children}
    </Comp>
  );
}
