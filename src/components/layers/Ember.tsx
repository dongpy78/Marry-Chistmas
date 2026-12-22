"use client";

import { motion } from "motion/react";
import { useRef } from "react";
import { fx } from "@/lib/canvas/fx";
import { useMotionTier } from "@/lib/device/motionTier";
import { ember, emberVisual } from "@/lib/ember/EmberController";
import { noise1 } from "@/lib/math";
import { useRafLoop } from "@/lib/motion/useRafLoop";

/**
 * Đốm Sáng (DESIGN_SYSTEM.md §1.1): lõi 5–6px, quầng trong 22px gold, quầng ngoài 90px.
 * Lung linh như nến; bay theo đường cong; khi bay để lại bụi sáng (tier full).
 */
export function Ember() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const tier = useMotionTier();
  const lastDust = useRef(0);

  useRafLoop((_, t) => {
    const el = wrapRef.current;
    if (!el) return;
    const now = performance.now();
    ember.tick(now);
    const { x, y } = ember.position;
    const still = tier === "reduced";
    // Trôi nhẹ khi đứng yên (Lissajous ±4px); không trôi khi đang bay
    const driftX = ember.isFlying || still ? 0 : Math.sin(t * 0.9) * 3 + Math.sin(t * 0.37) * 1.5;
    const driftY = ember.isFlying || still ? 0 : Math.sin(t * 0.7 + 1.3) * 3.5;
    const flicker = still ? 1 : 1 + 0.03 * noise1(t * 2);
    const glow = emberVisual.glow.get();
    const scale = emberVisual.scale.get() * flicker;
    el.style.transform = `translate3d(${x + driftX}px, ${y + driftY}px, 0) scale(${scale})`;
    const halo = el.firstElementChild as HTMLElement | null;
    if (halo) halo.style.opacity = String(Math.min(1, (0.85 + 0.15 * noise1(t * 3 + 10)) * glow));

    if (ember.isFlying && tier === "full" && emberVisual.opacity.get() > 0.3 && now - lastDust.current > 40) {
      lastDust.current = now;
      fx.dust({ x, y, count: 1, spread: 2 });
    }
  });

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[25]"
      style={{ opacity: emberVisual.opacity }}
    >
      <div ref={wrapRef} className="absolute left-0 top-0 will-change-transform">
        {/* Quầng ngoài 90px + quầng trong 22px */}
        <div className="absolute left-0 top-0">
          <span
            className="absolute block rounded-full"
            style={{
              width: 90,
              height: 90,
              left: -45,
              top: -45,
              background: "radial-gradient(circle, rgba(232,200,135,0.22) 0%, rgba(232,200,135,0.08) 40%, rgba(232,200,135,0) 70%)",
            }}
          />
          <span
            className="absolute block rounded-full"
            style={{
              width: 24,
              height: 24,
              left: -12,
              top: -12,
              background: "radial-gradient(circle, rgba(255,217,138,0.9) 0%, rgba(232,200,135,0.45) 40%, rgba(232,200,135,0) 72%)",
            }}
          />
        </div>
        {/* Lõi */}
        <span
          className="absolute block rounded-full"
          style={{
            width: 6,
            height: 6,
            left: -3,
            top: -3,
            background: "#FFF8EC",
            boxShadow: "0 0 4px 1px rgba(255,248,236,0.9)",
          }}
        />
      </div>
    </motion.div>
  );
}
