import { useId, type CSSProperties } from "react";
import { mulberry32 } from "@/lib/math";

/**
 * Phong bì, con dấu sáp và giấy thư của S05 (DESIGN_SYSTEM.md §8.4).
 * Phong bì vẽ trong viewBox 400×248 (tỷ lệ 0.62), mặt có nắp hướng về người xem.
 * Tách thành các lớp để cảnh xếp thư vào giữa: lòng phong bì (sau thư) → thư → túi trước → nắp.
 */

export const ENV_VB = { w: 400, h: 248 } as const;
/** Đỉnh nắp (nơi đặt con dấu), theo tỷ lệ chiều cao phong bì. */
export const FLAP_TIP_Y = 0.6;

const VB = `0 0 ${ENV_VB.w} ${ENV_VB.h}`;
const fill: CSSProperties = { overflow: "visible" };
const cls = "pointer-events-none absolute inset-0 h-full w-full";

function useSvgId(p: string) {
  return `${p}-${useId().replace(/:/g, "")}`;
}

/** Thớ giấy cố định theo seed. */
function fibres(seed: number, n: number, w: number, h: number) {
  const rnd = mulberry32(seed);
  let d = "";
  for (let i = 0; i < n; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    const len = 3 + rnd() * 9;
    const a = (rnd() - 0.5) * 0.8;
    d += `M${x.toFixed(1)},${y.toFixed(1)} l${(Math.cos(a) * len).toFixed(1)},${(Math.sin(a) * len).toFixed(1)} `;
  }
  return d;
}
const ENV_FIBRES = fibres(5, 70, ENV_VB.w, ENV_VB.h);

const FLAP_D = "M0,0 H400 L214,141 Q200,151 186,141 Z";
const SIDE_L = "M0,0 L192,128 Q196,131 192,134 L0,248 Z";
const SIDE_R = "M400,0 L208,128 Q204,131 208,134 L400,248 Z";
const BOTTOM = "M0,248 L188,118 Q200,110 212,118 L400,248 Z";

function PaperDefs({ g }: { g: string }) {
  return (
    <defs>
      <linearGradient id={`${g}-paper`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#FBF2E1" />
        <stop offset="0.5" stopColor="#F1E2C6" />
        <stop offset="1" stopColor="#E2CDA8" />
      </linearGradient>
      <linearGradient id={`${g}-paperDim`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#EEDFC2" />
        <stop offset="1" stopColor="#D6BE97" />
      </linearGradient>
      <radialGradient id={`${g}-light`} cx="18%" cy="8%" r="90%">
        <stop offset="0" stopColor="#FFF8EA" stopOpacity="0.55" />
        <stop offset="1" stopColor="#FFF8EA" stopOpacity="0" />
      </radialGradient>
      <pattern id={`${g}-flakes`} width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(10)">
        <g stroke="#E8C887" strokeOpacity="0.5" strokeWidth="0.8" strokeLinecap="round">
          <path d="M7,3 V11 M3.5,5 L10.5,9 M3.5,9 L10.5,5" />
          <path d="M19.5,16 V22 M16.9,17.5 L22.1,20.5 M16.9,20.5 L22.1,17.5" />
        </g>
      </pattern>
      <linearGradient id={`${g}-lining`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#174C3D" />
        <stop offset="1" stopColor="#0B2C24" />
      </linearGradient>
    </defs>
  );
}

/** Lòng phong bì (lót pine có bông tuyết vàng), nằm sau lá thư. */
export function EnvelopeBack() {
  const g = useSvgId("eb");
  return (
    <svg viewBox={VB} className={cls} style={fill} aria-hidden>
      <PaperDefs g={g} />
      <rect width="400" height="248" rx="5" fill={`url(#${g}-paperDim)`} />
      <path d="M6,6 H394 L200,140 Z" fill={`url(#${g}-lining)`} />
      <path d="M6,6 H394 L200,140 Z" fill={`url(#${g}-flakes)`} />
      {/* bóng sâu trong lòng phong bì */}
      <path d="M6,6 H394 L200,140 Z" fill="#020A08" fillOpacity="0.25" />
    </svg>
  );
}

/** Túi trước: hai cánh bên + cánh đáy, viền vàng mảnh bên trong, chữ "Gửi em" do cảnh đặt lên. */
export function EnvelopePocket() {
  const g = useSvgId("ep");
  return (
    <svg viewBox={VB} className={cls} style={fill} aria-hidden>
      <PaperDefs g={g} />
      <defs>
        <clipPath id={`${g}-clip`}>
          <rect width="400" height="248" rx="5" />
        </clipPath>
        <linearGradient id={`${g}-shadeL`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#B99D74" stopOpacity="0" />
          <stop offset="1" stopColor="#8F734D" stopOpacity="0.28" />
        </linearGradient>
      </defs>
      <g clipPath={`url(#${g}-clip)`}>
        <path d={SIDE_L} fill={`url(#${g}-paperDim)`} />
        <path d={SIDE_L} fill={`url(#${g}-shadeL)`} />
        <path d={SIDE_R} fill={`url(#${g}-paperDim)`} />
        <path d={BOTTOM} fill={`url(#${g}-paper)`} />
        <path d={BOTTOM} fill={`url(#${g}-light)`} />
        {/* mép cánh đáy đổ bóng nhẹ lên cánh bên, và mép sáng */}
        <path d="M0,248 L188,118 Q200,110 212,118 L400,248" fill="none" stroke="#7A5C38" strokeOpacity="0.22" strokeWidth="3" transform="translate(0 2)" />
        <path d="M0,248 L188,118 Q200,110 212,118 L400,248" fill="none" stroke="#FFF9EE" strokeOpacity="0.7" strokeWidth="0.8" />
        <path d={ENV_FIBRES} stroke="#8A6A42" strokeOpacity="0.12" strokeWidth="0.7" fill="none" />
        {/* viền vàng mảnh bên trong */}
        <path d="M8,30 V240 H392 V30" fill="none" stroke="#C9A35F" strokeOpacity="0.55" strokeWidth="0.9" />
      </g>
      <rect width="400" height="248" rx="5" fill="none" stroke="#B89E78" strokeOpacity="0.5" strokeWidth="0.8" />
    </svg>
  );
}

/** Mặt ngoài của nắp (khi đóng), kèm bóng đổ của nắp lên túi. */
export function EnvelopeFlapFront() {
  const g = useSvgId("ef");
  return (
    <svg viewBox={VB} className={cls} style={fill} aria-hidden>
      <PaperDefs g={g} />
      <path d={FLAP_D} fill="#5B4124" fillOpacity="0.2" transform="translate(0 4)" />
      <path d={FLAP_D} fill="#5B4124" fillOpacity="0.12" transform="translate(0 8)" />
      <path d={FLAP_D} fill={`url(#${g}-paper)`} />
      <path d={FLAP_D} fill={`url(#${g}-light)`} />
      <path d="M10,8 H390 L210,138 Q200,145 190,138 Z" fill="none" stroke="#C9A35F" strokeOpacity="0.6" strokeWidth="0.9" />
      <path d="M0,0 L186,141 Q200,151 214,141 L400,0" fill="none" stroke="#FFFBF2" strokeOpacity="0.6" strokeWidth="0.8" />
    </svg>
  );
}

/** Mặt trong của nắp (lót pine, bông tuyết vàng) — vẽ sẵn lật dọc để sau khi nắp lật 180° thì đúng chiều. */
export function EnvelopeFlapInner() {
  const g = useSvgId("ei");
  return (
    <svg viewBox={VB} className={cls} style={fill} aria-hidden>
      <PaperDefs g={g} />
      <g transform="translate(0 0) scale(1 1)">
        <path d={FLAP_D} fill={`url(#${g}-lining)`} />
        <path d={FLAP_D} fill={`url(#${g}-flakes)`} />
        <path d="M10,7 H390 L210,137 Q200,144 190,137 Z" fill="none" stroke="#E8C887" strokeOpacity="0.55" strokeWidth="0.9" />
        <path d={FLAP_D} fill="none" stroke="#E9DABC" strokeWidth="2" />
      </g>
    </svg>
  );
}

/* ───────────────────────── Con dấu sáp trái tim ───────────────────────── */

/** Mép sáp chảy không đều: bán kính dao động theo seed. */
function waxOutline() {
  const rnd = mulberry32(14);
  const n = 22;
  const pts: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = 33 + (rnd() - 0.5) * 5 + (i % 5 === 2 ? 3.2 : 0);
    pts.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  // đường cong mượt đi qua các điểm (trung điểm làm điểm neo)
  let d = "";
  for (let i = 0; i < n; i++) {
    const p = pts[i]!;
    const q = pts[(i + 1) % n]!;
    const mx = (p[0] + q[0]) / 2;
    const my = (p[1] + q[1]) / 2;
    d += i === 0 ? `M${mx.toFixed(1)},${my.toFixed(1)} ` : "";
    const nx = pts[(i + 1) % n]!;
    const nn = pts[(i + 2) % n]!;
    d += `Q${nx[0].toFixed(1)},${nx[1].toFixed(1)} ${((nx[0] + nn[0]) / 2).toFixed(1)},${((nx[1] + nn[1]) / 2).toFixed(1)} `;
  }
  return `${d}Z`;
}
const WAX = waxOutline();
const HEART = "M0,13 C-4,9 -15,2 -15,-6 C-15,-12 -10,-15 -6,-15 C-3,-15 -1,-13 0,-10.5 C1,-13 3,-15 6,-15 C10,-15 15,-12 15,-6 C15,2 4,9 0,13 Z";
const STAR5 = "M0,-4.2 L1,-1.3 L4,-1.3 L1.6,0.5 L2.5,3.4 L0,1.7 L-2.5,3.4 L-1.6,0.5 L-4,-1.3 L-1,-1.3 Z";

export function WaxSeal({ className = "" }: { className?: string }) {
  const g = useSvgId("ws");
  return (
    <svg viewBox="-50 -50 100 100" className={className} style={fill} aria-hidden>
      <defs>
        <radialGradient id={`${g}-wax`} cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#D24656" />
          <stop offset="0.45" stopColor="#A42636" />
          <stop offset="0.85" stopColor="#6E1520" />
          <stop offset="1" stopColor="#4E0D16" />
        </radialGradient>
        <radialGradient id={`${g}-in`} cx="60%" cy="65%" r="70%">
          <stop offset="0" stopColor="#9C2232" />
          <stop offset="1" stopColor="#B83444" />
        </radialGradient>
        <linearGradient id={`${g}-hi`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFD7DB" stopOpacity="0.85" />
          <stop offset="1" stopColor="#FFD7DB" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* thân sáp */}
      <path d={WAX} fill={`url(#${g}-wax)`} />
      {/* gờ nổi của mặt dập (vành tròn ép) */}
      <circle r="24.5" fill="none" stroke="#5E1019" strokeOpacity="0.55" strokeWidth="2.2" transform="translate(0.8 1)" />
      <circle r="24.5" fill="none" stroke="#E5707D" strokeOpacity="0.45" strokeWidth="1.2" />
      <circle r="23" fill={`url(#${g}-in)`} />
      {/* trái tim dập nổi: bóng dưới-phải, sáng trên-trái */}
      <path d={HEART} fill="#4E0D16" fillOpacity="0.55" transform="translate(1.2 1.4)" />
      <path d={HEART} fill="#B32F40" />
      <path d={HEART} fill="none" stroke="#F08A95" strokeOpacity="0.55" strokeWidth="0.9" transform="translate(-0.5 -0.6)" />
      {/* ngôi sao nhỏ dập ở giữa tim */}
      <path d={STAR5} fill="#5E1019" fillOpacity="0.5" transform="translate(0.5 -1)" />
      <path d={STAR5} fill="#E9707D" fillOpacity="0.75" transform="translate(0 -1.6)" />
      {/* vệt bóng cong của sáp */}
      <path d="M-24,-12 C-20,-24 -8,-30 4,-30" fill="none" stroke={`url(#${g}-hi)`} strokeWidth="3" strokeLinecap="round" />
      <path d="M17,22 C21,18 24,13 25,8" fill="none" stroke="#FFC5CB" strokeOpacity="0.3" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

/* ───────────────────────── Giấy thư ───────────────────────── */

/** Mép giấy răng cưa nhẹ (deckle): polygon cố định theo seed, tính bằng % + px. */
function deckle() {
  const rnd = mulberry32(31);
  const pts: string[] = [];
  const steps = 26;
  const j = () => (rnd() * 2.2).toFixed(1);
  for (let i = 0; i <= steps; i++) pts.push(`${((i / steps) * 100).toFixed(2)}% ${j()}px`);
  for (let i = 1; i <= steps; i++) pts.push(`calc(100% - ${j()}px) ${((i / steps) * 100).toFixed(2)}%`);
  for (let i = steps - 1; i >= 0; i--) pts.push(`${((i / steps) * 100).toFixed(2)}% calc(100% - ${j()}px)`);
  for (let i = steps - 1; i >= 1; i--) pts.push(`${j()}px ${((i / steps) * 100).toFixed(2)}%`);
  return `polygon(${pts.join(", ")})`;
}
export const DECKLE = deckle();

/** Nền giấy thư (dùng chung cho trang thư và các tấm gấp — nền liên tục theo `part`). */
export function paperBackground(part: "full" | "top" | "mid" | "bottom" = "full"): CSSProperties {
  const pos = part === "top" ? "0% 0%" : part === "mid" ? "0% 50%" : part === "bottom" ? "0% 100%" : "0% 0%";
  const size = part === "full" ? "100% 100%" : "100% 300%";
  return {
    // P8: giấy dưới ánh nến — ấm và dịu hơn (bớt chói khi đọc trong phòng tối), sáng nhất ở góc trên-trái
    // nơi có "ngọn nến", tối dần về mép. Mực #3A2A22 trên nền tối nhất vẫn đạt tương phản ≥ 7:1.
    backgroundImage: [
      "radial-gradient(95% 55% at 18% 6%, rgba(255,236,200,0.5), rgba(255,236,200,0) 72%)",
      "radial-gradient(150% 115% at 42% 32%, rgba(112,72,34,0) 52%, rgba(112,72,34,0.24) 100%)",
      "linear-gradient(90deg, rgba(140,100,58,0.16), rgba(140,100,58,0) 7%, rgba(140,100,58,0) 93%, rgba(140,100,58,0.18))",
      "linear-gradient(168deg, #EBD9B9 0%, #DFC9A4 46%, #CFB58D 100%)",
    ].join(","),
    backgroundSize: size,
    backgroundPosition: pos,
  };
}

/** Thớ giấy thư: nét rất ngắn, rất mờ (tránh trông như vết xước khi giãn theo khung). */
function shortFibres(seed: number, n: number) {
  const rnd = mulberry32(seed);
  let d = "";
  for (let i = 0; i < n; i++) {
    const x = rnd() * 100;
    const y = rnd() * 100;
    const len = 0.8 + rnd() * 2.2;
    const a = (rnd() - 0.5) * 0.7;
    d += `M${x.toFixed(1)},${y.toFixed(1)} l${(Math.cos(a) * len).toFixed(2)},${(Math.sin(a) * len * 0.5).toFixed(2)} `;
  }
  return d;
}
const PAPER_FIBRES = shortFibres(77, 90);

export function PaperFibres() {
  return (
    <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full">
      <path d={PAPER_FIBRES} stroke="#9A7A4E" strokeOpacity="0.09" strokeWidth="0.6" vectorEffect="non-scaling-stroke" fill="none" />
    </svg>
  );
}

/** Nếp gấp mờ còn lại trên giấy (ở 1/3 và 2/3). */
export function Crease({ at, strength = 1 }: { at: number; strength?: number }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 h-[14px] -translate-y-1/2"
      style={{
        top: `${at * 100}%`,
        opacity: strength,
        background:
          "linear-gradient(180deg, rgba(120,88,50,0) 0%, rgba(120,88,50,0.09) 46%, rgba(255,255,255,0.55) 54%, rgba(255,255,255,0) 100%)",
      }}
    />
  );
}

/** Nét gạch đuôi uốn lượn dưới chữ ký (vẽ bằng stroke-dashoffset). */
export const SIGNATURE_TAIL = "M4,22 C30,30 62,28 92,18 C108,13 118,8 126,10 C132,12 128,20 118,22";
