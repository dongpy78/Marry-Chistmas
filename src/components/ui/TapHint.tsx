"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";

/**
 * Gợi ý chạm (DESIGN_SYSTEM.md §6): hai vòng gold mảnh lan ra, lệch pha 0.8s.
 * Xuất hiện sau `delay` giây nếu chưa có tương tác. Đặt trong phần tử cha `relative`.
 */
export function TapRipple({ show, delay = 2.5, size = 64 }: { show: boolean; delay?: number; size?: number }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!show) return;
    const id = setTimeout(() => setArmed(true), delay * 1000);
    return () => {
      clearTimeout(id);
      setArmed(false);
    };
  }, [show, delay]);

  return (
    <AnimatePresence>
      {show && armed ? (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 block"
          style={{ width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2 }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.25 } }}
        >
          {[0, 0.8].map((d) => (
            <span
              key={d}
              className="ripple-ring absolute inset-0 rounded-full border border-gold/70"
              style={{ animationDelay: `${d}s` }}
            />
          ))}
        </motion.span>
      ) : null}
    </AnimatePresence>
  );
}
