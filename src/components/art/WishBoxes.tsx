"use client";

import { animate, motion, useMotionValue, useTransform, type MotionValue, type Variants } from "motion/react";
import { useEffect, useId, type CSSProperties, type ReactNode } from "react";
import { ease } from "@/lib/motion/tokens";

/**
 * Ba hộp quà nhỏ của S04 (DESIGN_SYSTEM.md §8.3, ANIMATION_SPEC.md §6.3).
 * #1 cao hẹp, berry, ruy băng gold, nơ nhỏ — nắp bật tung rồi rơi lệch (tinh nghịch)
 * #2 rộng thấp, pine, ruy băng cream buộc chéo — nơ tự tháo, bốn mặt mở như cánh hoa (mơ mộng)
 * #3 tròn kiểu hộp mũ, cream, ruy băng berry, nơ lệch — nắp xoay nhẹ rồi nhấc chậm (dịu dàng)
 *
 * Mỗi hộp vẽ trong cùng một hệ tọa độ 120×140 (đáy hộp ở y≈128) và gồm nhiều lớp SVG
 * xếp chồng; lớp nào chuyển động được bọc bằng div (transform trên div ổn định hơn trên <g> ở Safari).
 * Ánh sáng chính từ trên-trái (cây thông), ánh ấm trong lòng hộp do `glow` điều khiển.
 */

const VB = "0 0 120 140";
const layer = "pointer-events-none absolute inset-0 h-full w-full";
const svgStyle: CSSProperties = { overflow: "visible" };
/** Đổi đơn vị hộp sang % của khung (để transform-origin và x/y tính theo hình vẽ). */
const ox = (u: number) => `${(u / 120) * 100}%`;
const oy = (u: number) => `${(u / 140) * 100}%`;

function useSvgId(prefix: string) {
  return `${prefix}-${useId().replace(/:/g, "")}`;
}

function Layer({ children }: { children: ReactNode }) {
  return (
    <svg viewBox={VB} className={layer} style={svgStyle} aria-hidden>
      {children}
    </svg>
  );
}

/** Quầng ấm bốc lên từ lòng hộp đã mở. */
function InnerGlow({ cx, cy, rx, ry, glow }: { cx: number; cy: number; rx: number; ry: number; glow: MotionValue<number> }) {
  const g = useSvgId("ig");
  return (
    <motion.div className="pointer-events-none absolute inset-0" style={{ opacity: glow }}>
      <Layer>
        <defs>
          <radialGradient id={`${g}-a`}>
            <stop offset="0" stopColor="#FFF1D2" stopOpacity="0.9" />
            <stop offset="0.3" stopColor="#FFD58E" stopOpacity="0.45" />
            <stop offset="1" stopColor="#FFC170" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${g}-c`} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#FFD58E" stopOpacity="0.38" />
            <stop offset="1" stopColor="#FFD58E" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* cột sáng mảnh, mép mềm */}
        <path d={`M${cx - rx * 0.55},${cy} L${cx - rx * 0.9},${cy - 70} L${cx + rx * 0.9},${cy - 70} L${cx + rx * 0.55},${cy} Z`} fill={`url(#${g}-c)`} />
        <ellipse cx={cx} cy={cy} rx={rx * 1.5} ry={ry * 3.2} fill={`url(#${g}-a)`} />
      </Layer>
    </motion.div>
  );
}

function GroundShadow({ cx, rx }: { cx: number; rx: number }) {
  const g = useSvgId("gs");
  return (
    <Layer>
      <defs>
        <radialGradient id={g}>
          <stop offset="0" stopColor="#020610" stopOpacity="0.75" />
          <stop offset="1" stopColor="#020610" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx={cx} cy="130" rx={rx} ry="6" fill={`url(#${g})`} />
    </Layer>
  );
}

/** Ánh vàng hắt lên mặt tuyết quanh hộp khi hộp đã mở. */
function GroundBounce({ cx, rx, glow }: { cx: number; rx: number; glow: MotionValue<number> }) {
  const g = useSvgId("gb");
  return (
    <motion.div className="pointer-events-none absolute inset-0" style={{ opacity: glow }}>
      <Layer>
        <defs>
          <radialGradient id={g}>
            <stop offset="0" stopColor="#FFD58E" stopOpacity="0.32" />
            <stop offset="1" stopColor="#FFD58E" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx={cx} cy="131" rx={rx} ry="9" fill={`url(#${g})`} />
      </Layer>
    </motion.div>
  );
}

type BoxProps = { open: boolean; reduced: boolean; glow: MotionValue<number> };

/* ───────────────────────── #1 · cao hẹp · berry · tinh nghịch ───────────────────────── */

const lid1: Variants = {
  closed: { x: "0%", y: "0%", rotate: 0, transition: { duration: 0.3 } },
  open: {
    // bật tung lên, lộn nhẹ, rồi rơi lệch xuống mép hộp (nảy một nhịp)
    x: ["0%", "3%", "10%", "11.5%", "11.7%"],
    y: ["0%", "-36%", "-1.5%", "-5%", "-2.6%"],
    rotate: [0, 25, 17, 19, 18],
    transition: { duration: 1.05, times: [0, 0.32, 0.68, 0.84, 1], ease: ["easeOut", "easeIn", "easeOut", "easeIn"] },
  },
};
const lid1Reduced: Variants = {
  closed: { x: "0%", y: "0%", rotate: 0 },
  open: { x: "11.7%", y: "-2.6%", rotate: 18, transition: { duration: 0.35 } },
};

export function WishBoxPlayful({ open, reduced, glow }: BoxProps) {
  const g = useSvgId("w1");
  return (
    <div className="pointer-events-none absolute inset-0">
      <GroundBounce cx={64} rx={56} glow={glow} />
      <GroundShadow cx={64} rx={40} />
      {/* thân hộp */}
      <Layer>
        <defs>
          <linearGradient id={`${g}-f`} x1="0" y1="0" x2="0.35" y2="1">
            <stop offset="0" stopColor="#CC3D4D" />
            <stop offset="0.55" stopColor="#A92B3A" />
            <stop offset="1" stopColor="#7A1C29" />
          </linearGradient>
          <linearGradient id={`${g}-s`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#7E1C28" />
            <stop offset="1" stopColor="#4E1019" />
          </linearGradient>
          <linearGradient id={`${g}-rib`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#A9824A" />
            <stop offset="0.38" stopColor="#F4E0B0" />
            <stop offset="0.62" stopColor="#E3C17F" />
            <stop offset="1" stopColor="#957140" />
          </linearGradient>
          <linearGradient id={`${g}-sheen`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#FFE9D0" stopOpacity="0.22" />
            <stop offset="0.35" stopColor="#FFE9D0" stopOpacity="0" />
          </linearGradient>
          {/* Hoa văn dập chìm: lưới hình thoi nhỏ (một nét sáng, một nét tối lệch nhau) */}
          <pattern id={`${g}-p`} width="8" height="8" patternUnits="userSpaceOnUse">
            <path d="M4,1.2 L6.8,4 L4,6.8 L1.2,4 Z" fill="none" stroke="#FFD9DE" strokeOpacity="0.13" strokeWidth="0.55" />
            <path d="M4,1.8 L6.8,4.6 L4,7.4 L1.2,4.6 Z" fill="none" stroke="#2A0509" strokeOpacity="0.2" strokeWidth="0.55" />
          </pattern>
          <linearGradient id={`${g}-in`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3A0C14" />
            <stop offset="1" stopColor="#6E2A22" />
          </linearGradient>
        </defs>
        {/* lòng hộp (chỉ lộ ra khi nắp rời đi) */}
        <path d="M36,48 L84,48 L94,42 L46,42 Z" fill={`url(#${g}-in)`} />
        <path d="M36,48 L84,48 L94,42 L46,42 Z" fill="#FFCF86" fillOpacity="0.22" />
        <path d="M36,48 h48 v80 h-48 Z" fill={`url(#${g}-f)`} />
        <path d="M36,48 h48 v80 h-48 Z" fill={`url(#${g}-p)`} />
        <path d="M36,48 h48 v80 h-48 Z" fill={`url(#${g}-sheen)`} />
        <path d="M84,48 L94,42 L94,122 L84,128 Z" fill={`url(#${g}-s)`} />
        <path d="M84,48 L94,42 L94,122 L84,128 Z" fill={`url(#${g}-p)`} opacity="0.5" />
        {/* ruy băng dọc */}
        <path d="M57,48 h6.5 v80 h-6.5 Z" fill={`url(#${g}-rib)`} />
        <path d="M57,48 h6.5 v80 h-6.5 Z" fill="none" stroke="#5C3F1B" strokeOpacity="0.35" strokeWidth="0.4" />
        {/* mép sáng trên-trái */}
        <path d="M36,128 V48 H57" fill="none" stroke="#FFD0B0" strokeOpacity="0.28" strokeWidth="0.6" />
      </Layer>
      <InnerGlow cx={65} cy={45} rx={28} ry={4} glow={glow} />
      {/* nắp */}
      <motion.div
        className="pointer-events-none absolute inset-0"
        style={{ transformOrigin: `${ox(65)} ${oy(42)}` }}
        variants={reduced ? lid1Reduced : lid1}
        initial={false}
        animate={open ? "open" : "closed"}
      >
        <Layer>
          <defs>
            <linearGradient id={`${g}-lt`} x1="0" y1="1" x2="0.6" y2="0">
              <stop offset="0" stopColor="#C73848" />
              <stop offset="1" stopColor="#E45B69" />
            </linearGradient>
            <linearGradient id={`${g}-lf`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#C43646" />
              <stop offset="1" stopColor="#922433" />
            </linearGradient>
            <radialGradient id={`${g}-k`} cx="40%" cy="35%" r="70%">
              <stop offset="0" stopColor="#FBEBC4" />
              <stop offset="0.6" stopColor="#D8B474" />
              <stop offset="1" stopColor="#94703D" />
            </radialGradient>
            <linearGradient id={`${g}-sh`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#1A0408" stopOpacity="0.45" />
              <stop offset="1" stopColor="#1A0408" stopOpacity="0" />
            </linearGradient>
          </defs>
          {/* bóng của nắp đổ xuống thân */}
          {open ? null : <path d="M36,52 h48 v5 h-48 Z" fill={`url(#${g}-sh)`} />}
          <path d="M33,40 L87,40 L97,34 L43,34 Z" fill={`url(#${g}-lt)`} />
          <path d="M33,40 h54 v12 h-54 Z" fill={`url(#${g}-lf)`} />
          <path d="M33,40 h54 v12 h-54 Z" fill={`url(#${g}-p)`} />
          <path d="M87,40 L97,34 L97,46 L87,52 Z" fill="#651722" />
          <path d="M57,40 h6.5 v12 h-6.5 Z" fill={`url(#${g}-rib)`} />
          <path d="M57,40 L63.5,40 L73.5,34 L67,34 Z" fill="#F6E3B4" />
          <path d="M33,40 H87 L97,34" fill="none" stroke="#FFC9B8" strokeOpacity="0.4" strokeWidth="0.6" />
          {/* nơ nhỏ */}
          <path d="M65,37 C58,28 50,29 52,35 C53,38 59,38.5 65,37 Z" fill="#E3C17F" />
          <path d="M65,37 C72,28 80,29 78,35 C77,38 71,38.5 65,37 Z" fill="#D2AD69" />
          <path d="M65,37 C60,31.5 55,31.6 56,34.6" fill="none" stroke="#8E6B39" strokeOpacity="0.55" strokeWidth="0.6" />
          <path d="M65,37 C70,31.5 75,31.6 74,34.6" fill="none" stroke="#8E6B39" strokeOpacity="0.55" strokeWidth="0.6" />
          <path d="M63.6,38 L59,45 L61.5,44.6 L62.4,47 Z" fill="#C9A35F" />
          <path d="M66.4,38 L71,44.6 L68.6,44.4 L67.8,46.8 Z" fill="#B8924F" />
          <ellipse cx="65" cy="37.2" rx="3" ry="2.4" fill={`url(#${g}-k)`} />
          <path d="M55.5,31.6 C57.5,30.6 60,31.2 62,33.4" fill="none" stroke="#FFF6DE" strokeOpacity="0.7" strokeWidth="0.6" strokeLinecap="round" />
        </Layer>
      </motion.div>
    </div>
  );
}

/* ───────────────────────── #2 · rộng thấp · pine · mơ mộng ───────────────────────── */

export function WishBoxDreamy({ open, reduced, glow }: BoxProps) {
  const g = useSvgId("w2");
  const front = useMotionValue(1);
  const left = useMotionValue(0); // mặt bên trái nằm xuống: scaleX 0 → 1
  const right = useMotionValue(0); // mặt bên phải nằm xuống: scaleX 0 → 1
  const stand = useMotionValue(0); // mặt bên phải đang đứng ngả ra (độ)
  const back = useMotionValue(1);
  const outerOpacity = useTransform(front, (v) => (v > 0 ? 1 : 0));
  const innerOpacity = useTransform(front, (v) => (v > 0 ? 0 : 1));
  const standOpacity = useTransform(stand, [0, 34], [1, 0]);

  useEffect(() => {
    const petal = reduced
      ? { duration: 0.35 }
      : { type: "spring" as const, stiffness: 120, damping: 13, mass: 0.9 };
    const d = reduced ? 0 : 0.5;
    const anims = open
      ? [
          animate(front, -0.26, { ...petal, delay: d }),
          animate(left, 1, { ...petal, delay: d + 0.08 }),
          animate(stand, 34, { duration: reduced ? 0.2 : 0.3, delay: d + 0.02, ease: "easeIn" }),
          animate(right, 1, { ...petal, delay: d + 0.12 }),
          // mặt sau chỉ ngả một nửa: các cánh có độ cao, đọc ra "cánh hoa" thay vì chữ thập phẳng (P8)
          animate(back, 0.56, { ...petal, delay: d + 0.04 }),
        ]
      : [
          animate(front, 1, { duration: 0.3 }),
          animate(left, 0, { duration: 0.3 }),
          animate(stand, 0, { duration: 0.3 }),
          animate(right, 0, { duration: 0.3 }),
          animate(back, 1, { duration: 0.3 }),
        ];
    return () => anims.forEach((a) => a.stop());
  }, [open, reduced, front, left, right, stand, back]);

  const fadeOut = (delay: number) =>
    open
      ? { opacity: 0, y: "-4%", transition: { duration: reduced ? 0.25 : 0.35, delay: reduced ? 0 : delay, ease: ease.softIn } }
      : { opacity: 1, y: "0%", transition: { duration: 0.2 } };

  return (
    <div className="pointer-events-none absolute inset-0">
      <GroundBounce cx={62} rx={64} glow={glow} />
      <GroundShadow cx={62} rx={56} />
      <Layer>
        <defs>
          <linearGradient id={`${g}-in`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0B2A22" />
            <stop offset="1" stopColor="#1C4A3C" />
          </linearGradient>
        </defs>
        {/* đáy hộp */}
        <path d="M14,128 L100,128 L110,122 L24,122 Z" fill={`url(#${g}-in)`} />
        <path d="M14,128 L100,128 L110,122 L24,122 Z" fill="#FFCF86" fillOpacity="0.28" />
      </Layer>
      <PetalDefs id={g} />
      {/* mặt sau: ngả về phía sau (thấy mặt trong) */}
      <motion.div className="pointer-events-none absolute inset-0" style={{ scaleY: back, transformOrigin: `50% ${oy(122)}` }}>
        <Layer>
          <path d="M24,122 L110,122 L110,80 L24,80 Z" fill={`url(#${g}-inner)`} />
          <path d="M24,122 L110,122 L110,80 L24,80 Z" fill={`url(#${g}-flake)`} />
          <path d="M24,122 L110,122 L110,80 L24,80 Z" fill={`url(#${g}-warmB)`} />
          {/* mép giấy bắt sáng */}
          <path d="M24,80.4 H110" stroke="#D6F0E2" strokeOpacity="0.55" strokeWidth="0.8" />
        </Layer>
      </motion.div>
      {/* hai mặt bên: nằm xòe ra hai phía như cánh hoa (mở ra từ bản lề) */}
      <motion.div className="pointer-events-none absolute inset-0" style={{ scaleX: left, transformOrigin: `${ox(19)} ${oy(125)}` }}>
        <Layer>
          <path d="M14,128 L24,122 L-6,122 L-18,128 Z" fill={`url(#${g}-inner)`} />
          <path d="M14,128 L24,122 L-6,122 L-18,128 Z" fill={`url(#${g}-flake)`} />
          <path d="M14,128 L24,122 L-6,122 L-18,128 Z" fill={`url(#${g}-warmL)`} />
          <path d="M-18,128 L-6,122" stroke="#D6F0E2" strokeOpacity="0.45" strokeWidth="0.7" />
          <path d="M14,128 L24,122" stroke="#05140F" strokeOpacity="0.45" strokeWidth="0.8" />
        </Layer>
      </motion.div>
      <motion.div className="pointer-events-none absolute inset-0" style={{ scaleX: right, transformOrigin: `${ox(105)} ${oy(125)}` }}>
        <Layer>
          <path d="M100,128 L110,122 L140,122 L132,128 Z" fill={`url(#${g}-inner)`} />
          <path d="M100,128 L110,122 L140,122 L132,128 Z" fill={`url(#${g}-flake)`} />
          <path d="M100,128 L110,122 L140,122 L132,128 Z" fill={`url(#${g}-warmR)`} />
          <path d="M132,128 L140,122" stroke="#D6F0E2" strokeOpacity="0.4" strokeWidth="0.7" />
          <path d="M100,128 L110,122" stroke="#05140F" strokeOpacity="0.45" strokeWidth="0.8" />
        </Layer>
      </motion.div>
      <InnerGlow cx={62} cy={122} rx={40} ry={4} glow={glow} />
      <motion.div
        className="pointer-events-none absolute inset-0"
        style={{ rotate: stand, opacity: standOpacity, transformOrigin: `${ox(105)} ${oy(125)}` }}
      >
        <Layer>
          <path d="M100,128 L110,122 L110,80 L100,86 Z" fill={`url(#${g}-side)`} />
          <path d="M100,128 L110,122 L110,80 L100,86 Z" fill={`url(#${g}-p)`} opacity="0.5" />
        </Layer>
      </motion.div>
      {/* mặt trước: đổ về phía trước, lật ra mặt trong */}
      <motion.div className="pointer-events-none absolute inset-0" style={{ scaleY: front, transformOrigin: `50% ${oy(128)}` }}>
        <motion.div className="absolute inset-0" style={{ opacity: outerOpacity }}>
          <Layer>
            <path d="M14,86 h86 v42 h-86 Z" fill={`url(#${g}-f)`} />
            <path d="M14,86 h86 v42 h-86 Z" fill={`url(#${g}-p)`} />
            <path d="M14,86 h86 v42 h-86 Z" fill={`url(#${g}-sheen)`} />
            <path d="M14,128 V86 H100" fill="none" stroke="#9FD3BF" strokeOpacity="0.22" strokeWidth="0.6" />
          </Layer>
        </motion.div>
        <motion.div className="absolute inset-0" style={{ opacity: innerOpacity }}>
          <Layer>
            <path d="M14,86 h86 v42 h-86 Z" fill={`url(#${g}-inner)`} />
            <path d="M14,86 h86 v42 h-86 Z" fill={`url(#${g}-flake)`} />
            <path d="M14,86 h86 v42 h-86 Z" fill={`url(#${g}-warmF)`} />
            <path d="M14,86.4 H100" stroke="#D6F0E2" strokeOpacity="0.5" strokeWidth="0.8" />
            <path d="M14,127.6 H100" stroke="#05140F" strokeOpacity="0.5" strokeWidth="0.9" />
          </Layer>
        </motion.div>
      </motion.div>
      {/* nắp giấy và ruy băng chéo: rút đi trước khi các mặt mở */}
      <motion.div className="pointer-events-none absolute inset-0" initial={false} animate={fadeOut(0.25)}>
        <Layer>
          <path d="M14,86 L100,86 L110,80 L24,80 Z" fill={`url(#${g}-top)`} />
          <path d="M14,86 L100,86 L110,80 L24,80 Z" fill={`url(#${g}-p)`} opacity="0.6" />
          <path d="M14,86 H100 L110,80" fill="none" stroke="#9FD3BF" strokeOpacity="0.35" strokeWidth="0.6" />
          {/* ruy băng cream buộc chéo: mặt trước rồi vắt qua nắp */}
          <path d="M22,128 L29,128 L70,86 L63,86 Z" fill={`url(#${g}-rib)`} />
          <path d="M63,86 L70,86 L88,80 L81,80 Z" fill="#FFF5E6" fillOpacity="0.92" />
          <path d="M29,128 L70,86" fill="none" stroke="#6E5A3C" strokeOpacity="0.3" strokeWidth="0.45" />
        </Layer>
      </motion.div>
      {/* nơ: tự tháo (xoay, co lại, tan) */}
      <motion.div
        className="pointer-events-none absolute inset-0"
        style={{ transformOrigin: `${ox(74)} ${oy(83)}` }}
        initial={false}
        animate={
          open
            ? { opacity: 0, scale: 0.3, rotate: -40, transition: { duration: reduced ? 0.2 : 0.42, ease: ease.softIn } }
            : { opacity: 1, scale: 1, rotate: 0, transition: { duration: 0.2 } }
        }
      >
        <Layer>
          <path d="M74,83 C66,73 57,75 60,81 C62,84.5 68,84.6 74,83 Z" fill="#FFF5E6" />
          <path d="M74,83 C82,73 91,75 88,81 C86,84.5 80,84.6 74,83 Z" fill="#EADBC0" />
          <path d="M74,83 C68,77.5 63,77.6 63.6,80.6" fill="none" stroke="#9B8460" strokeOpacity="0.55" strokeWidth="0.6" />
          <path d="M74,83 C80,77.5 85,77.6 84.4,80.6" fill="none" stroke="#9B8460" strokeOpacity="0.55" strokeWidth="0.6" />
          <path d="M72.6,84 L66,92 L68.8,91.6 L69.6,94.4 Z" fill="#E6D6B8" />
          <path d="M75.4,84 L81.6,91.2 L78.8,91 L78,93.8 Z" fill="#D7C5A3" />
          <ellipse cx="74" cy="83.2" rx="3.2" ry="2.5" fill="#FBF1DE" stroke="#B9A47F" strokeOpacity="0.6" strokeWidth="0.4" />
        </Layer>
      </motion.div>
    </div>
  );
}

function PetalDefs({ id }: { id: string }) {
  return (
    <svg aria-hidden className="pointer-events-none absolute h-0 w-0">
      <defs>
        <linearGradient id={`${id}-f`} x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor="#25664F" />
          <stop offset="0.6" stopColor="#174C3D" />
          <stop offset="1" stopColor="#0D3027" />
        </linearGradient>
        <linearGradient id={`${id}-top`} x1="0" y1="1" x2="0.5" y2="0">
          <stop offset="0" stopColor="#27705A" />
          <stop offset="1" stopColor="#35856C" />
        </linearGradient>
        <linearGradient id={`${id}-side`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0E3329" />
          <stop offset="1" stopColor="#07201A" />
        </linearGradient>
        <linearGradient id={`${id}-inner`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2C6E59" />
          <stop offset="1" stopColor="#1A4A3C" />
        </linearGradient>
        <linearGradient id={`${id}-sheen`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#E6FFF4" stopOpacity="0.14" />
          <stop offset="0.3" stopColor="#E6FFF4" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-rib`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#D9C8A8" />
          <stop offset="0.45" stopColor="#FFF8EA" />
          <stop offset="1" stopColor="#CDB994" />
        </linearGradient>
        {/* Hoa văn dập chìm: sao 4 cánh nhỏ */}
        <pattern id={`${id}-p`} width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(12)">
          <path d="M5.5,2.6 L6.1,4.9 L8.4,5.5 L6.1,6.1 L5.5,8.4 L4.9,6.1 L2.6,5.5 L4.9,4.9 Z" fill="#CFF5E6" fillOpacity="0.1" />
          <path d="M5.5,3.2 L6.1,5.5 L8.4,6.1 L6.1,6.7 L5.5,9 L4.9,6.7 L2.6,6.1 L4.9,5.5 Z" fill="#021510" fillOpacity="0.16" />
        </pattern>
        {/* Mặt trong: bông tuyết vàng nhỏ */}
        <pattern id={`${id}-flake`} width="10" height="10" patternUnits="userSpaceOnUse">
          <path d="M5,2.6 V7.4 M2.9,3.8 L7.1,6.2 M2.9,6.2 L7.1,3.8" stroke="#E8C887" strokeOpacity="0.22" strokeWidth="0.45" strokeLinecap="round" />
        </pattern>
        {/* Ánh ấm từ lòng hộp hắt lên mặt trong các cánh (đậm ở mép bản lề) */}
        <linearGradient id={`${id}-warmF`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#FFCF86" stopOpacity="0" />
          <stop offset="1" stopColor="#FFCF86" stopOpacity="0.32" />
        </linearGradient>
        <linearGradient id={`${id}-warmB`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#FFCF86" stopOpacity="0.34" />
          <stop offset="1" stopColor="#FFCF86" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-warmL`} x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor="#FFCF86" stopOpacity="0.34" />
          <stop offset="1" stopColor="#FFCF86" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-warmR`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFCF86" stopOpacity="0.34" />
          <stop offset="1" stopColor="#FFCF86" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/* ───────────────────────── #3 · hộp mũ tròn · cream · dịu dàng ───────────────────────── */

const lid3: Variants = {
  closed: { x: "0%", y: "0%", rotate: 0, transition: { duration: 0.3 } },
  open: {
    // xoay nhẹ (vặn nắp) → nhấc lên chậm → đặt nghiêng tựa vào mép sau
    x: ["0%", "0%", "0%", "6%", "13%"],
    y: ["0%", "0%", "-1%", "-26%", "-12.5%"],
    rotate: [0, -5, 4, 20, 22],
    transition: { duration: 1.9, times: [0, 0.18, 0.36, 0.72, 1], ease: ["easeInOut", "easeInOut", ease.lift, ease.cinema] },
  },
};
const lid3Reduced: Variants = {
  closed: { x: "0%", y: "0%", rotate: 0 },
  open: { x: "13%", y: "-12.5%", rotate: 22, transition: { duration: 0.35 } },
};
const twist: Variants = {
  closed: { x: "0%" },
  // dải ruy băng trên nắp trượt ngang = cảm giác nắp tròn đang xoay
  open: { x: ["0%", "-5%", "-3%"], transition: { duration: 0.75, times: [0, 0.6, 1], ease: "easeInOut" } },
};

export function WishBoxGentle({ open, reduced, glow }: BoxProps) {
  const g = useSvgId("w3");
  return (
    <div className="pointer-events-none absolute inset-0">
      <GroundBounce cx={60} rx={56} glow={glow} />
      <GroundShadow cx={60} rx={44} />
      <Layer>
        <defs>
          <linearGradient id={`${g}-b`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#E7D6B8" />
            <stop offset="0.28" stopColor="#FBF1DE" />
            <stop offset="0.62" stopColor="#E3D0AE" />
            <stop offset="1" stopColor="#A89273" />
          </linearGradient>
          {/* sọc dập chìm của hộp mũ */}
          <pattern id={`${g}-p`} width="5" height="8" patternUnits="userSpaceOnUse">
            <path d="M1,0 V8" stroke="#FFFFFF" strokeOpacity="0.32" strokeWidth="0.5" />
            <path d="M1.6,0 V8" stroke="#6D5634" strokeOpacity="0.12" strokeWidth="0.5" />
          </pattern>
          <linearGradient id={`${g}-rib`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#8E2230" />
            <stop offset="0.42" stopColor="#D9505D" />
            <stop offset="1" stopColor="#7E1C28" />
          </linearGradient>
          <radialGradient id={`${g}-in`} cx="50%" cy="40%" r="60%">
            <stop offset="0" stopColor="#6E4A2A" />
            <stop offset="1" stopColor="#2E1D12" />
          </radialGradient>
          <linearGradient id={`${g}-ao`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3B2A18" stopOpacity="0.35" />
            <stop offset="1" stopColor="#3B2A18" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* thân trụ */}
        <path d="M26,80 V128 A34,9 0 0 0 94,128 V80 Z" fill={`url(#${g}-b)`} />
        <path d="M26,80 V128 A34,9 0 0 0 94,128 V80 Z" fill={`url(#${g}-p)`} />
        <path d="M26,80 V92 A34,9 0 0 0 94,92 V80 Z" fill={`url(#${g}-ao)`} />
        {/* miệng hộp (lộ khi nắp nhấc) */}
        <ellipse cx="60" cy="80" rx="34" ry="9" fill={`url(#${g}-in)`} />
        <ellipse cx="60" cy="81" rx="31" ry="7.4" fill="#FFCF86" fillOpacity="0.3" />
        {/* ruy băng berry dọc, lệch trái */}
        <path d="M47,80 h8 V136.3 Q51,136.6 47,136.4 Z" fill={`url(#${g}-rib)`} />
        <path d="M26,128 V80" stroke="#FFF8EA" strokeOpacity="0.5" strokeWidth="0.6" />
      </Layer>
      <InnerGlow cx={60} cy={80} rx={30} ry={6} glow={glow} />
      {/* nắp */}
      <motion.div
        className="pointer-events-none absolute inset-0"
        style={{ transformOrigin: `${ox(60)} ${oy(78)}` }}
        variants={reduced ? lid3Reduced : lid3}
        initial={false}
        animate={open ? "open" : "closed"}
      >
        <Layer>
          <defs>
            <linearGradient id={`${g}-lb`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#E2D0AF" />
              <stop offset="0.3" stopColor="#FFF7E8" />
              <stop offset="0.65" stopColor="#E6D3B1" />
              <stop offset="1" stopColor="#A38D6D" />
            </linearGradient>
            <radialGradient id={`${g}-lt`} cx="38%" cy="30%" r="80%">
              <stop offset="0" stopColor="#FFFBF2" />
              <stop offset="1" stopColor="#E9D9BB" />
            </radialGradient>
            <clipPath id={`${g}-top`}>
              <ellipse cx="60" cy="72" rx="36" ry="9.5" />
            </clipPath>
          </defs>
          {/* bóng nắp đổ xuống thân */}
          {open ? null : <path d="M26,82 V86 A34,9 0 0 0 94,86 V82 A34,9 0 0 1 26,82 Z" fill="#3B2A18" fillOpacity="0.22" />}
          <path d="M24,72 V82 A36,9.5 0 0 0 96,82 V72 Z" fill={`url(#${g}-lb)`} />
          <path d="M24,72 V82 A36,9.5 0 0 0 96,82 V72 Z" fill={`url(#${g}-p)`} opacity="0.6" />
          <ellipse cx="60" cy="72" rx="36" ry="9.5" fill={`url(#${g}-lt)`} />
          <ellipse cx="60" cy="72" rx="36" ry="9.5" fill="none" stroke="#FFFFFF" strokeOpacity="0.5" strokeWidth="0.5" />
          <motion.g variants={reduced ? undefined : twist} initial={false} animate={open ? "open" : "closed"}>
            {/* ruy băng: đai quanh thành nắp + dải trên mặt nắp */}
            <path d="M47,72 h8 v14 Q51,86.6 47,86.4 Z" fill={`url(#${g}-rib)`} />
            <g clipPath={`url(#${g}-top)`}>
              <path d="M47,60 h8 v22 h-8 Z" fill="#C63F4C" />
            </g>
            {/* nơ lệch */}
            <path d="M58,71 C52,61 42,62 45,69 C47,72.6 53,72.6 58,71 Z" fill="#C93A4A" />
            <path d="M58,71 C64,60 75,61 72,68.5 C70,72.2 63,72.6 58,71 Z" fill="#B23241" />
            <path d="M58,71 C53,65.5 48,65.6 48.6,68.6" fill="none" stroke="#5E1420" strokeOpacity="0.6" strokeWidth="0.6" />
            <path d="M58,71 C63,65.5 68.5,65.6 68,68.4" fill="none" stroke="#5E1420" strokeOpacity="0.6" strokeWidth="0.6" />
            <path d="M56.6,72 L52,80 L54.6,79.4 L55.2,82.2 Z" fill="#A82A39" />
            <path d="M59.4,72 L65,79 L62.4,78.8 L61.6,81.6 Z" fill="#8F2231" />
            <ellipse cx="58" cy="71.2" rx="3" ry="2.4" fill="#D9505D" />
            <path d="M47.6,64.6 C49.6,63.4 52.6,63.8 54.6,66" fill="none" stroke="#FFD5D9" strokeOpacity="0.6" strokeWidth="0.6" strokeLinecap="round" />
          </motion.g>
        </Layer>
      </motion.div>
    </div>
  );
}
