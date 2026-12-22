"use client";

import { motion, useTransform } from "motion/react";
import { useEffect, useRef } from "react";
import { camera } from "@/lib/camera/CameraStore";
import { mulberry32 } from "@/lib/math";
import { atmosphere } from "@/lib/scene/SceneDirector";
import { fitCanvas } from "@/lib/canvas/resize";

/**
 * Bầu trời dùng chung, không bao giờ unmount (DESIGN_SYSTEM.md §2.3, ANIMATION_SPEC.md §5.3).
 * - Hai lớp gradient (lạnh / ấm) trộn theo atmosphere.skyWarm → color script.
 * - Sao, trăng, ánh chân trời dịch theo camera với hệ số parallax khác nhau.
 */

const STAR_SEED = 2412;

function drawStars(canvas: HTMLCanvasElement) {
  const { w, h, dpr } = fitCanvas(canvas, 1.5);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const rand = mulberry32(STAR_SEED);
  const count = Math.round((w * h) / 2600);
  for (let i = 0; i < count; i++) {
    const x = rand() * w;
    // dày hơn ở phía trên
    const y = Math.pow(rand(), 1.6) * h;
    const big = rand() < 0.06;
    const r = big ? 0.9 + rand() * 0.7 : 0.35 + rand() * 0.55;
    const a = (big ? 0.7 : 0.25 + rand() * 0.45) * (1 - (y / h) * 0.6);
    const warm = rand() < 0.15;
    ctx.fillStyle = warm ? `rgba(255,228,190,${a})` : `rgba(226,236,250,${a})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    if (big) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r * 6);
      g.addColorStop(0, `rgba(226,236,250,${a * 0.25})`);
      g.addColorStop(1, "rgba(226,236,250,0)");
      ctx.fillStyle = g;
      ctx.fillRect(x - r * 6, y - r * 6, r * 12, r * 12);
    }
  }
  // Dải ngân hà mờ chạy chéo
  ctx.save();
  ctx.translate(w * 0.5, h * 0.42);
  ctx.rotate(-0.5);
  const band = ctx.createLinearGradient(0, -h * 0.16, 0, h * 0.16);
  band.addColorStop(0, "rgba(170,190,220,0)");
  band.addColorStop(0.5, "rgba(170,190,220,0.06)");
  band.addColorStop(1, "rgba(170,190,220,0)");
  ctx.fillStyle = band;
  ctx.fillRect(-w * 1.2, -h * 0.16, w * 2.4, h * 0.32);
  for (let i = 0; i < count * 0.8; i++) {
    const x = (rand() * 2 - 1) * w * 1.1;
    const y = (rand() + rand() + rand() - 1.5) * h * 0.09;
    ctx.fillStyle = `rgba(230,236,250,${0.15 + rand() * 0.35})`;
    ctx.fillRect(x, y, 0.7, 0.7);
  }
  ctx.restore();
}

const TWINKLES = [
  { left: "12%", top: "9%", d: 3.4, s: 2.2 },
  { left: "78%", top: "6%", d: 4.6, s: 1.8 },
  { left: "63%", top: "22%", d: 5.2, s: 1.6 },
  { left: "28%", top: "27%", d: 3.9, s: 1.5 },
  { left: "89%", top: "31%", d: 6.1, s: 1.7 },
  { left: "44%", top: "4%", d: 4.2, s: 1.9 },
];

export function SkyBackdrop() {
  const starsRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = starsRef.current;
    if (!el) return;
    drawStars(el);
    let t: ReturnType<typeof setTimeout> | null = null;
    const ro = new ResizeObserver(() => {
      if (t) clearTimeout(t);
      t = setTimeout(() => drawStars(el), 150);
    });
    ro.observe(el);
    return () => {
      if (t) clearTimeout(t);
      ro.disconnect();
    };
  }, []);

  // Parallax: camera.y âm (ngước lên) ⇒ các lớp trôi xuống, xa thì trôi ít
  const starsY = useTransform(camera.y, (y) => `${-y * 14}vh`);
  const moonY = useTransform(camera.y, (y) => `${-y * 22}vh`);
  const horizonY = useTransform(camera.y, (y) => `${-y * 55}vh`);
  const zoom = useTransform(camera.zoom, (z) => 1 + (z - 1) * 0.08);
  const starsOpacity = useTransform(atmosphere.stars, (v) => v);
  const moonOpacity = useTransform(atmosphere.moon, (v) => v * 0.95);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden h-canvas">
      <motion.div className="absolute inset-0" style={{ scale: zoom }}>
        {/* Gradient lạnh (ánh trăng) */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(90% 60% at 50% -10%, #12294a 0%, transparent 70%), linear-gradient(180deg, #0b1b30 0%, #081525 48%, #040b15 100%)",
          }}
        />
        {/* Gradient ấm (ánh nến), trộn theo color script */}
        <motion.div
          className="absolute inset-0"
          style={{
            opacity: atmosphere.skyWarm,
            background:
              "radial-gradient(120% 70% at 50% 115%, rgba(120,62,30,0.55) 0%, transparent 62%), linear-gradient(180deg, #0d1a2b 0%, #10182a 45%, #0b0d16 100%)",
          }}
        />

        {/* Sao + ngân hà */}
        <motion.div className="absolute inset-x-0 -top-[40vh] h-[140vh]" style={{ y: starsY, opacity: starsOpacity }}>
          <canvas ref={starsRef} className="absolute inset-0 h-full w-full" />
          {TWINKLES.map((s) => (
            <span
              key={`${s.left}-${s.top}`}
              className="twinkle absolute rounded-full bg-cream"
              style={{
                left: s.left,
                top: `calc(40vh + ${s.top})`,
                width: s.s,
                height: s.s,
                animationDuration: `${s.d}s`,
                boxShadow: "0 0 6px 1px rgba(226,236,250,0.55)",
              }}
            />
          ))}
        </motion.div>

        {/* Trăng lưỡi liềm */}
        <motion.div
          className="absolute"
          style={{ y: moonY, opacity: moonOpacity, right: "13%", top: "8%", width: "clamp(44px, 11vw, 84px)" }}
        >
          <Moon />
        </motion.div>

        {/* Ánh ấm ở chân trời */}
        <motion.div
          className="absolute inset-x-0 bottom-0 h-[55vh]"
          style={{
            y: horizonY,
            opacity: atmosphere.horizon,
            background:
              "radial-gradient(70% 70% at 50% 100%, rgba(232,200,135,0.34) 0%, rgba(232,170,110,0.10) 45%, transparent 75%)",
          }}
        />
      </motion.div>
    </div>
  );
}

function Moon() {
  return (
    <svg viewBox="0 0 100 100" className="w-full overflow-visible">
      <defs>
        <radialGradient id="moon-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#A9BED3" stopOpacity="0.28" />
          <stop offset="1" stopColor="#A9BED3" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="moon-body" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F4F1EA" />
          <stop offset="1" stopColor="#C9D4E0" />
        </linearGradient>
        <mask id="moon-crescent">
          <rect width="100" height="100" fill="white" />
          <circle cx="62" cy="40" r="27" fill="black" />
        </mask>
      </defs>
      <circle cx="50" cy="50" r="70" fill="url(#moon-halo)" />
      <circle cx="50" cy="50" r="28" fill="url(#moon-body)" mask="url(#moon-crescent)" />
    </svg>
  );
}
