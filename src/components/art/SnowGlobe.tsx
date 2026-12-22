"use client";

import { motion, type MotionValue } from "motion/react";
import { useEffect, useId, useImperativeHandle, useRef, useState, type CSSProperties, type ReactNode, type Ref } from "react";
import { LitBulbs, StarFlare, StarLit, TreeBack, TreeFront, TreeGoldRim, TreeWarm, starBox } from "@/components/art/ChristmasTree";
import { fitCanvas } from "@/lib/canvas/resize";
import { RGB, softDot } from "@/lib/canvas/sprites";
import { useMotionTier } from "@/lib/device/motionTier";
import { useRafLoop } from "@/lib/motion/useRafLoop";

/**
 * Quả cầu tuyết (DESIGN_SYSTEM.md §8.5) — S06 (nhỏ, cây đã sáng) và S07 (lớn, cả hành trình bên trong).
 * Hình học trong viewBox 400×488: tâm cầu (200,192), bán kính 176; cổ đế ở y≈336–368; đế gỗ tới y≈470.
 *
 * Lớp (dưới → trên): bóng đổ dưới đế → "thế giới" bên trong (bo tròn, có tuyết canvas riêng)
 * → thủy tinh (viền khúc xạ tối dần ở mép, highlight cong lớn trên-trái, phản chiếu ấm dưới-phải, viền sáng mảnh)
 * → đế gỗ tối viền gold (che phần đáy cầu).
 */

export const GLOBE_VB = { w: 400, h: 488 } as const;
const SPHERE = { cx: 200, cy: 192, r: 176 } as const;
/** Khung "thế giới" (hình vuông ngoại tiếp hình cầu), theo % của khung quả cầu. */
export const WORLD_BOX: CSSProperties = {
  left: `${((SPHERE.cx - SPHERE.r) / GLOBE_VB.w) * 100}%`,
  top: `${((SPHERE.cy - SPHERE.r) / GLOBE_VB.h) * 100}%`,
  width: `${((SPHERE.r * 2) / GLOBE_VB.w) * 100}%`,
  height: `${((SPHERE.r * 2) / GLOBE_VB.h) * 100}%`,
};
/** Tâm hình cầu theo tỷ lệ khung quả cầu. */
export const SPHERE_CENTER = { x: SPHERE.cx / GLOBE_VB.w, y: SPHERE.cy / GLOBE_VB.h, r: SPHERE.r / GLOBE_VB.w } as const;

const VB = `0 0 ${GLOBE_VB.w} ${GLOBE_VB.h}`;
const svgCls = "pointer-events-none absolute inset-0 h-full w-full";

function useSvgId(p: string) {
  return `${p}-${useId().replace(/:/g, "")}`;
}

export function SnowGlobe({
  world,
  glassOpacity,
  baseOpacity,
  className = "",
  style,
}: {
  world: ReactNode;
  glassOpacity?: MotionValue<number> | number;
  baseOpacity?: MotionValue<number> | number;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div className={`relative ${className}`} style={{ aspectRatio: `${GLOBE_VB.w} / ${GLOBE_VB.h}`, ...style }}>
      <motion.div className="absolute inset-0" style={{ opacity: baseOpacity ?? 1 }}>
        <GlobeShadow />
      </motion.div>
      <div className="absolute overflow-hidden rounded-full" style={{ ...WORLD_BOX, transform: "translateZ(0)" }}>
        {world}
      </div>
      <motion.div className="absolute inset-0" style={{ opacity: glassOpacity ?? 1 }}>
        <GlobeGlass />
      </motion.div>
      <motion.div className="absolute inset-0" style={{ opacity: baseOpacity ?? 1 }}>
        <GlobeBase />
      </motion.div>
    </div>
  );
}

function GlobeShadow() {
  const g = useSvgId("gsh");
  return (
    <svg viewBox={VB} className={svgCls} style={{ overflow: "visible" }} aria-hidden>
      <defs>
        <radialGradient id={g}>
          <stop offset="0" stopColor="#01040A" stopOpacity="0.75" />
          <stop offset="1" stopColor="#01040A" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="200" cy="474" rx="190" ry="22" fill={`url(#${g})`} />
    </svg>
  );
}

/** Thủy tinh: chiều sâu ở mép, các vệt phản chiếu tự nhiên, viền sáng mảnh. */
function GlobeGlass() {
  const g = useSvgId("gg");
  const { cx, cy, r } = SPHERE;
  return (
    <svg viewBox={VB} className={svgCls} style={{ overflow: "visible" }} aria-hidden>
      <defs>
        {/* mép cầu tối và hơi lạnh (khúc xạ), giữa trong suốt */}
        <radialGradient id={`${g}-edge`} cx={cx} cy={cy} r={r} gradientUnits="userSpaceOnUse">
          <stop offset="0.72" stopColor="#0A1A2C" stopOpacity="0" />
          <stop offset="0.92" stopColor="#0A1A2C" stopOpacity="0.28" />
          <stop offset="1" stopColor="#CFE0F0" stopOpacity="0.32" />
        </radialGradient>
        <linearGradient id={`${g}-hl`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.55" />
          <stop offset="0.55" stopColor="#FFFFFF" stopOpacity="0.12" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${g}-warm`} x1="1" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#FFD9A0" stopOpacity="0.5" />
          <stop offset="1" stopColor="#FFD9A0" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${g}-dot`}>
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={r} fill={`url(#${g}-edge)`} />
      {/* highlight cong lớn trên-trái (hình lưỡi liềm) */}
      <path
        d={`M${cx - 142},${cy - 30} C${cx - 140},${cy - 110} ${cx - 80},${cy - 160} ${cx + 4},${cy - 166} C${cx - 66},${cy - 150} ${cx - 118},${cy - 100} ${cx - 128},${cy - 22} Z`}
        fill={`url(#${g}-hl)`}
      />
      {/* chấm phản chiếu nhỏ */}
      <ellipse cx={cx - 96} cy={cy - 116} rx="11" ry="6" transform={`rotate(-38 ${cx - 96} ${cy - 116})`} fill={`url(#${g}-dot)`} opacity="0.85" />
      {/* phản chiếu ấm (đèn cây) ở mép dưới-phải */}
      <path
        d={`M${cx + 150},${cy + 40} C${cx + 140},${cy + 100} ${cx + 96},${cy + 140} ${cx + 40},${cy + 158}`}
        fill="none"
        stroke={`url(#${g}-warm)`}
        strokeWidth="5"
        strokeLinecap="round"
      />
      {/* vệt sáng mảnh mép phải */}
      <path
        d={`M${cx + 120},${cy - 128} C${cx + 160},${cy - 90} ${cx + 176},${cy - 30} ${cx + 168},${cy + 24}`}
        fill="none"
        stroke="#EAF3FB"
        strokeOpacity="0.32"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* viền thủy tinh */}
      <circle cx={cx} cy={cy} r={r - 0.8} fill="none" stroke="#E6F0FA" strokeOpacity="0.4" strokeWidth="1.4" />
      <circle cx={cx} cy={cy} r={r - 4} fill="none" stroke="#FFFFFF" strokeOpacity="0.08" strokeWidth="1" />
    </svg>
  );
}

/** Đế gỗ óc chó tối, viền gold, cổ gold ôm đáy cầu, tấm biển nhỏ có ngôi sao khắc. */
function GlobeBase() {
  const g = useSvgId("gb");
  return (
    <svg viewBox={VB} className={svgCls} style={{ overflow: "visible" }} aria-hidden>
      <defs>
        <linearGradient id={`${g}-wood`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#1C100A" />
          <stop offset="0.22" stopColor="#4A2C1C" />
          <stop offset="0.4" stopColor="#5C3824" />
          <stop offset="0.62" stopColor="#3A2216" />
          <stop offset="1" stopColor="#140B06" />
        </linearGradient>
        <linearGradient id={`${g}-woodTop`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6A432B" />
          <stop offset="1" stopColor="#3B2416" />
        </linearGradient>
        <linearGradient id={`${g}-gold`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7A5B30" />
          <stop offset="0.3" stopColor="#F2DDAA" />
          <stop offset="0.5" stopColor="#C9A35F" />
          <stop offset="0.75" stopColor="#E8C887" />
          <stop offset="1" stopColor="#6C4F28" />
        </linearGradient>
        <linearGradient id={`${g}-sheen`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFE2C0" stopOpacity="0" />
          <stop offset="0.5" stopColor="#FFE2C0" stopOpacity="0.16" />
          <stop offset="1" stopColor="#FFE2C0" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* thân đế loe xuống */}
      <path d="M86,356 C92,396 66,432 54,452 A146,20 0 0 0 346,452 C334,432 308,396 314,356 Z" fill={`url(#${g}-wood)`} />
      <path d="M118,360 C122,396 106,428 98,450 L132,456 C136,430 146,398 146,362 Z" fill={`url(#${g}-sheen)`} />
      {/* vân gỗ rất mờ */}
      <g fill="none" stroke="#000" strokeOpacity="0.18" strokeWidth="0.8">
        <path d="M100,384 C150,392 250,392 300,384" />
        <path d="M84,414 C150,424 250,424 316,414" />
        <path d="M70,438 C150,448 250,448 330,438" />
      </g>
      {/* viền gold dưới */}
      <path d="M52,448 A148,20 0 0 0 348,448 L348,456 A148,20 0 0 1 52,456 Z" fill={`url(#${g}-gold)`} />
      <path d="M52,456 A148,20 0 0 0 348,456 L346,462 A146,19 0 0 1 54,462 Z" fill="#1A0F08" />
      {/* mặt trên đế */}
      <ellipse cx="200" cy="356" rx="114" ry="16" fill={`url(#${g}-woodTop)`} />
      {/* cổ gold ôm đáy cầu */}
      <path d="M96,350 A104,15 0 0 0 304,350 L304,340 A104,15 0 0 1 96,340 Z" fill={`url(#${g}-gold)`} />
      <ellipse cx="200" cy="340" rx="104" ry="15" fill="none" stroke="#FFF1CC" strokeOpacity="0.55" strokeWidth="1" />
      <path d="M96,350 A104,15 0 0 0 304,350" fill="none" stroke="#5A4120" strokeOpacity="0.6" strokeWidth="1" />
      {/* tấm biển nhỏ */}
      <rect x="170" y="398" width="60" height="22" rx="3" fill={`url(#${g}-gold)`} />
      <rect x="172.5" y="400.5" width="55" height="17" rx="2" fill="none" stroke="#6C4F28" strokeOpacity="0.6" strokeWidth="0.8" />
      <path
        d="M200,403 L201.6,407.4 L206.2,407.5 L202.5,410.3 L203.9,414.8 L200,412.1 L196.1,414.8 L197.5,410.3 L193.8,407.5 L198.4,407.4 Z"
        fill="#6C4F28"
        fillOpacity="0.75"
      />
    </svg>
  );
}

/* ───────────────────────── Thế giới bên trong ───────────────────────── */

/** Nền bên trong cầu: trời đêm có quầng ấm sau cây, gò tuyết, ánh vàng hắt dưới gốc. */
export function GlobeBackdrop({ warm = 1 }: { warm?: number }) {
  const g = useSvgId("gw");
  return (
    <svg viewBox="0 0 100 100" className={svgCls} aria-hidden>
      <defs>
        <linearGradient id={`${g}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0B1B30" />
          <stop offset="0.7" stopColor="#13283F" />
          <stop offset="1" stopColor="#1B3048" />
        </linearGradient>
        <radialGradient id={`${g}-halo`} cx="50" cy="48" r="40" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFB874" stopOpacity={0.24 * warm} />
          <stop offset="0.6" stopColor="#FFB874" stopOpacity={0.07 * warm} />
          <stop offset="1" stopColor="#FFB874" stopOpacity="0" />
        </radialGradient>
        {/* P8: tuyết dưới ánh trăng (xanh xám dịu), không còn là một mảng trắng chói; sáng nhất là vũng ấm dưới gốc cây */}
        <linearGradient id={`${g}-snow`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#97A9BF" />
          <stop offset="0.3" stopColor="#71849D" />
          <stop offset="1" stopColor="#3E4F67" />
        </linearGradient>
        <radialGradient id={`${g}-pool`} cx="50" cy="74" r="32" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFD39A" stopOpacity={0.52 * warm} />
          <stop offset="0.45" stopColor="#FFC27E" stopOpacity={0.2 * warm} />
          <stop offset="1" stopColor="#FFC27E" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${g}-rim`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#DDE7F2" stopOpacity="0.15" />
          <stop offset="0.5" stopColor="#FFF1D6" stopOpacity="0.75" />
          <stop offset="1" stopColor="#DDE7F2" stopOpacity="0.15" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill={`url(#${g}-sky)`} />
      <rect width="100" height="100" fill={`url(#${g}-halo)`} />
      {/* vài ngôi sao nhỏ */}
      <g fill="#F4EBDD">
        <circle cx="22" cy="30" r="0.35" opacity="0.7" />
        <circle cx="78" cy="22" r="0.3" opacity="0.6" />
        <circle cx="70" cy="38" r="0.25" opacity="0.5" />
        <circle cx="30" cy="16" r="0.25" opacity="0.5" />
        <circle cx="84" cy="46" r="0.3" opacity="0.45" />
      </g>
      <path d="M0,76 Q50,66 100,76 V100 H0 Z" fill={`url(#${g}-snow)`} />
      <path d="M0,76 Q50,66 100,76 V100 H0 Z" fill={`url(#${g}-pool)`} />
      {/* gờ tuyết mềm phía trước (chiều sâu) và mép sáng ở đỉnh gò */}
      <path d="M6,86 Q30,81 52,84 T96,83" fill="none" stroke="#DCE6F1" strokeOpacity="0.16" strokeWidth="0.45" />
      <path d="M0,92 Q34,88 64,91 T100,90" fill="none" stroke="#DCE6F1" strokeOpacity="0.1" strokeWidth="0.45" />
      <path d="M0,76 Q50,66 100,76" fill="none" stroke={`url(#${g}-rim)`} strokeWidth="0.45" />
    </svg>
  );
}

/** Cây thông đã thắp (tĩnh) đặt trong khung tỷ lệ của cây; đèn "thở" bằng opacity. */
export function GlobeTree({ breathe, bulbsOpacity }: { breathe: boolean; bulbsOpacity?: MotionValue<number> | number }) {
  return (
    <>
      <TreeBack />
      <motion.div className="absolute inset-0" style={{ opacity: bulbsOpacity ?? 1 }}>
        <LitBulbs layer="back" />
      </motion.div>
      <TreeFront />
      <TreeWarm />
      <TreeGoldRim />
      <motion.div className="absolute inset-0" style={{ opacity: bulbsOpacity ?? 1 }}>
        <div className={`absolute inset-0 ${breathe ? "bulb-wave" : ""}`}>
          <LitBulbs layer="front" phase={0} />
        </div>
        <div className={`absolute inset-0 ${breathe ? "bulb-wave-late" : ""}`}>
          <LitBulbs layer="front" phase={1} />
        </div>
      </motion.div>
      <div className="absolute" style={starBox}>
        <StarLit />
        <div className={`absolute inset-0 ${breathe ? "star-spin" : ""}`}>
          <StarFlare />
        </div>
      </div>
    </>
  );
}

/** Hộp quà lớn của S02 thu nhỏ: đã mở, nắp nằm nghiêng trên tuyết. viewBox 120×100. */
export function OpenedGiftMini() {
  const g = useSvgId("og");
  return (
    <svg viewBox="0 0 120 100" className={svgCls} style={{ overflow: "visible" }} aria-hidden>
      <defs>
        <linearGradient id={`${g}-f`} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor="#C93A4A" />
          <stop offset="1" stopColor="#7E1C28" />
        </linearGradient>
        <radialGradient id={`${g}-in`} cx="50%" cy="50%" r="60%">
          <stop offset="0" stopColor="#FFF0CC" />
          <stop offset="0.5" stopColor="#FFC97A" />
          <stop offset="1" stopColor="#A9602E" />
        </radialGradient>
        <radialGradient id={`${g}-sh`}>
          <stop offset="0" stopColor="#020610" stopOpacity="0.6" />
          <stop offset="1" stopColor="#020610" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${g}-c`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#FFD58E" stopOpacity="0.45" />
          <stop offset="1" stopColor="#FFD58E" stopOpacity="0" />
        </linearGradient>
      </defs>
      <ellipse cx="62" cy="92" rx="56" ry="6" fill={`url(#${g}-sh)`} />
      {/* cột sáng nhẹ */}
      <path d="M30,44 L22,0 L86,0 L78,44 Z" fill={`url(#${g}-c)`} />
      {/* thân hộp */}
      <path d="M26,46 h54 v44 h-54 Z" fill={`url(#${g}-f)`} />
      <path d="M80,46 l14,-8 v44 l-14,8 Z" fill="#56121C" />
      <path d="M26,46 l14,-8 h54 l-14,8 Z" fill={`url(#${g}-in)`} />
      <path d="M50,46 h6 v44 h-6 Z" fill="#E3C17F" />
      <path d="M80,62 l14,-8 v5 l-14,8 Z" fill="#B8935A" />
      {/* nắp nằm nghiêng trên tuyết bên trái */}
      <g transform="rotate(-14 14 84)">
        <path d="M-6,76 h40 v10 h-40 Z" fill="#B83242" />
        <path d="M-6,76 l8,-5 h40 l-8,5 Z" fill="#DB5664" />
        <path d="M11,76 h6 v10 h-6 Z" fill="#E3C17F" />
      </g>
    </svg>
  );
}

/* ───────────────────────── Tuyết bên trong cầu (canvas riêng) ───────────────────────── */

export type GlobeSnowHandle = { shake: (strength?: number) => void };

type Flake = { x: number; y: number; vx: number; vy: number; r: number; a: number; rest: boolean; phase: number; sink: number };

/** Mặt gò tuyết theo tỷ lệ khung (khớp đường cong của GlobeBackdrop). */
const groundAt = (x: number) => 0.76 - 0.2 * x * (1 - x);

/** Mô phỏng tuyết trong cầu (ngoài React): trọng lực nhỏ, lực cản cao, hạt nằm lại trên gò tuyết. */
class GlobeSnowSim {
  flakes: Flake[] = [];
  canvas: HTMLCanvasElement | null = null;
  size = { w: 1, h: 1, dpr: 1 };

  seed(count: number) {
    this.flakes = Array.from({ length: count }, (_, i) => {
      const x = 0.12 + Math.random() * 0.76;
      const rest = i % 3 !== 0;
      const sink = 0.004 + Math.random() * 0.014;
      return {
        x,
        y: rest ? groundAt(x) + sink : 0.15 + Math.random() * 0.5,
        vx: 0,
        vy: 0.02,
        r: 1.1 + Math.random() * 1.9,
        a: 0.55 + Math.random() * 0.4,
        rest,
        phase: Math.random() * Math.PI * 2,
        sink,
      };
    });
  }

  fit(canvas: HTMLCanvasElement, maxDpr: number) {
    this.canvas = canvas;
    this.size = fitCanvas(canvas, maxDpr, { layout: true });
  }

  shake(strength: number) {
    for (const f of this.flakes) {
      f.rest = false;
      f.vy -= (0.25 + Math.random() * 0.45) * strength;
      f.vx += (Math.random() - 0.5) * 0.5 * strength;
    }
  }

  /** Trả về số hạt còn đang bay. */
  step(dt: number, t: number) {
    let moving = 0;
    const drag = Math.exp(-1.25 * dt);
    for (const f of this.flakes) {
      if (f.rest) continue;
      moving += 1;
      f.vy = (f.vy + 0.13 * dt) * drag;
      f.vx = f.vx * drag + Math.sin(t * 1.3 + f.phase) * 0.018 * dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      // giữ trong lòng cầu
      const dx = f.x - 0.5;
      const dy = f.y - 0.5;
      const d = Math.hypot(dx, dy);
      if (d > 0.46) {
        f.x = 0.5 + (dx / d) * 0.46;
        f.y = 0.5 + (dy / d) * 0.46;
        f.vx *= -0.3;
        f.vy *= 0.3;
      }
      const gy = groundAt(f.x) + f.sink;
      if (f.y >= gy && f.vy > 0) {
        f.y = gy;
        f.vx = 0;
        f.vy = 0;
        f.rest = true;
      }
    }
    return moving;
  }

  draw() {
    const c = this.canvas;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    const { w, h, dpr } = this.size;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const dot = softDot(RGB.snowCool, 0.45, 32);
    const k = w / 300;
    for (const f of this.flakes) {
      const s = f.r * k;
      ctx.globalAlpha = f.rest ? f.a * 0.7 : f.a;
      ctx.drawImage(dot, f.x * w - s, f.y * h - s, s * 2, s * 2);
    }
    ctx.globalAlpha = 1;
  }
}

/**
 * ~40 hạt, lắng trong khoảng 6s. Chỉ chạy vòng vẽ khi còn hạt đang bay.
 * Canvas bị hủy khi rời cảnh (unmount).
 */
export function GlobeSnow({ count, ref }: { count: number; ref: Ref<GlobeSnowHandle> }) {
  const tier = useMotionTier();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [sim] = useState(() => new GlobeSnowSim());
  const [awake, setAwake] = useState(true);

  useEffect(() => {
    sim.seed(count);
    sim.draw();
  }, [sim, count]);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const fit = () => {
      sim.fit(c, tier === "full" ? 2 : 1.5);
      sim.draw();
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(c);
    return () => ro.disconnect();
  }, [sim, tier]);

  useImperativeHandle(
    ref,
    () => ({
      shake: (strength = 1) => {
        if (tier === "reduced") return;
        sim.shake(strength);
        setAwake(true);
      },
    }),
    [sim, tier],
  );

  useRafLoop((dt, t) => {
    const moving = sim.step(dt, t);
    sim.draw();
    if (!moving) setAwake(false);
  }, awake && tier !== "reduced");

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />;
}
