import { useId, type CSSProperties } from "react";
import { STAR, TREE, TREE_GROUND, TREE_VIEW, type Ornament } from "@/lib/art/tree";

/**
 * Các lớp vẽ cây thông lớn (DESIGN_SYSTEM.md §8.2). Mỗi lớp là một <svg> riêng cùng viewBox,
 * xếp chồng tuyệt đối trong khung cây. Nhờ vậy khi thắp đèn chỉ cần đổi opacity / transform
 * của từng lớp (chạy trên compositor), không phải vẽ lại cả cây.
 *
 * Thứ tự: TreeBack → (canvas đèn phía sau) → TreeFront → TreeWarm → TreeGoldRim →
 *         (canvas đèn phía trước) → quả châu → MiniGifts → TreeStar
 */

const VB = `0 0 ${TREE_VIEW.w} ${TREE_VIEW.h}`;
const svgCls = "pointer-events-none absolute inset-0 h-full w-full";
const svgStyle: CSSProperties = { overflow: "visible" };

function useSvgId(prefix: string) {
  return `${prefix}-${useId().replace(/:/g, "")}`;
}

/** Thân cây, chùm cành phía sau, đoạn dây đèn chạy sau cây, bóng đèn tắt phía sau. */
export function TreeBack() {
  const g = useSvgId("tb");
  return (
    <svg viewBox={VB} className={svgCls} style={svgStyle} aria-hidden>
      <defs>
        <linearGradient id={`${g}-back`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0E2E26" />
          <stop offset="1" stopColor="#061611" />
        </linearGradient>
        <linearGradient id={`${g}-trunk`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#4A3223" />
          <stop offset="0.45" stopColor="#3A271C" />
          <stop offset="1" stopColor="#1E140E" />
        </linearGradient>
      </defs>
      <path d={TREE.trunk} fill={`url(#${g}-trunk)`} />
      <g fill={`url(#${g}-back)`}>
        {TREE.back.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
      <path d={TREE.wireBack} fill="none" stroke="#5B5136" strokeOpacity="0.4" strokeWidth="0.8" strokeLinejoin="round" />
      <g fill="#2A3340" opacity="0.5">
        {TREE.bulbs
          .filter((b) => !b.front)
          .map((b, i) => (
            <circle key={i} cx={b.x} cy={b.y} r="1.9" />
          ))}
      </g>
    </svg>
  );
}

/** Tán lá phía trước: khối tối, chùm cành cạnh, chùm cành trước, lá kim, tuyết, viền ánh trăng, dây đèn. */
export function TreeFront() {
  const g = useSvgId("tf");
  return (
    <svg viewBox={VB} className={svgCls} style={svgStyle} aria-hidden>
      <defs>
        <linearGradient id={`${g}-side`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#174A3C" />
          <stop offset="0.55" stopColor="#0F342B" />
          <stop offset="1" stopColor="#09241D" />
        </linearGradient>
        <linearGradient id={`${g}-front`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1E5A48" />
          <stop offset="0.45" stopColor="#134236" />
          <stop offset="1" stopColor="#0B2C24" />
        </linearGradient>
        <radialGradient id={`${g}-glass`} cx="35%" cy="30%" r="70%">
          <stop offset="0" stopColor="#8D97A6" stopOpacity="0.9" />
          <stop offset="1" stopColor="#2A3340" />
        </radialGradient>
      </defs>
      <path d={TREE.mass} fill="#071C16" />
      <g fill={`url(#${g}-side)`}>
        {TREE.side.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
      <g fill={`url(#${g}-front)`}>
        {TREE.front.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
      <path d={TREE.needles} fill="none" stroke="#2E7861" strokeOpacity="0.5" strokeWidth="0.9" strokeLinecap="round" />
      <path d={TREE.snow} fill="#CFDBE8" fillOpacity="0.5" />
      {/* Ánh trăng: viền mép trên-trái các chùm cành */}
      <path d={TREE.rim} fill="none" stroke="#A9BED3" strokeOpacity="0.3" strokeWidth="1" strokeLinecap="round" />
      {/* Dây đèn phía trước + bóng đèn thủy tinh (đang tắt) */}
      <path d={TREE.wireFront} fill="none" stroke="#6B5E3C" strokeOpacity="0.55" strokeWidth="0.9" strokeLinejoin="round" />
      <g fill={`url(#${g}-glass)`}>
        {TREE.bulbs
          .filter((b) => b.front)
          .map((b, i) => (
            <circle key={i} cx={b.x} cy={b.y} r="2.3" />
          ))}
      </g>
    </svg>
  );
}

/** Ánh ấm phủ lên tán lá khi đèn sáng (opacity / reveal do cảnh điều khiển). */
export function TreeWarm() {
  const g = useSvgId("tw");
  return (
    <svg viewBox={VB} className={svgCls} style={svgStyle} aria-hidden>
      <defs>
        <radialGradient id={`${g}-warm`} cx="200" cy="300" r="230" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFD08A" stopOpacity="0.22" />
          <stop offset="0.6" stopColor="#F0B062" stopOpacity="0.11" />
          <stop offset="1" stopColor="#C98A45" stopOpacity="0.02" />
        </radialGradient>
      </defs>
      <path d={TREE.silhouette} fill={`url(#${g}-warm)`} />
      <path d={TREE.snow} fill="#FFE3B8" fillOpacity="0.3" />
    </svg>
  );
}

/** Viền vàng thay cho viền ánh trăng khi cây đã sáng. */
export function TreeGoldRim() {
  return (
    <svg viewBox={VB} className={svgCls} style={svgStyle} aria-hidden>
      <path d={TREE.glint} fill="none" stroke="#F6D79A" strokeOpacity="0.5" strokeWidth="1.1" strokeLinecap="round" />
      <path d={TREE.needles} fill="none" stroke="#E8C887" strokeOpacity="0.12" strokeWidth="0.9" strokeLinecap="round" />
    </svg>
  );
}

/* ───────────────────────── Quả châu ───────────────────────── */

/**
 * Vị trí của một quả châu trong khung cây (% theo khung), gốc xoay ở móc treo.
 * Không gian vẽ của quả châu: viewBox -16 -2 32 42, tâm quả ở (0, 22), bán kính 10.
 */
export function ornamentBox(o: Ornament): CSSProperties {
  const k = o.r / 10;
  return {
    left: `${((o.x - 16 * k) / TREE_VIEW.w) * 100}%`,
    top: `${((o.y - 24 * k) / TREE_VIEW.h) * 100}%`,
    width: `${((32 * k) / TREE_VIEW.w) * 100}%`,
    height: `${((42 * k) / TREE_VIEW.h) * 100}%`,
  };
}

export function OrnamentArt({ kind }: { kind: Ornament["kind"] }) {
  const g = useSvgId("or");
  const ball = kind === "heart" ? "M0,31 C-9,25 -12,19 -12,15 C-12,10.5 -8.5,8 -5.5,8 C-3,8 -1,9.6 0,11.6 C1,9.6 3,8 5.5,8 C8.5,8 12,10.5 12,15 C12,19 9,25 0,31 Z" : null;
  return (
    <svg viewBox="-16 -2 32 42" className="block h-full w-full" style={svgStyle} aria-hidden>
      <defs>
        <radialGradient id={`${g}-berry`} cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#E86A75" />
          <stop offset="0.35" stopColor="#B72E3C" />
          <stop offset="1" stopColor="#4E0F18" />
        </radialGradient>
        <radialGradient id={`${g}-gold`} cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#F4E0B0" />
          <stop offset="0.45" stopColor="#C9A465" />
          <stop offset="1" stopColor="#5E4526" />
        </radialGradient>
        <radialGradient id={`${g}-glass`} cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#E9F1F8" stopOpacity="0.35" />
          <stop offset="0.7" stopColor="#A9BED3" stopOpacity="0.12" />
          <stop offset="1" stopColor="#C9D6E4" stopOpacity="0.4" />
        </radialGradient>
        <radialGradient id={`${g}-heart`} cx="40%" cy="35%" r="75%">
          <stop offset="0" stopColor="#FBE3E6" stopOpacity="0.7" />
          <stop offset="0.6" stopColor="#E7A3AC" stopOpacity="0.35" />
          <stop offset="1" stopColor="#D9505D" stopOpacity="0.55" />
        </radialGradient>
      </defs>
      {/* dây treo + móc */}
      <path d="M0,-2 V9" stroke="#C9B48A" strokeOpacity="0.55" strokeWidth="0.6" />
      <rect x="-2.6" y="8.6" width="5.2" height="3.6" rx="0.8" fill="#B8935A" />
      <path d="M-2.6,10.4 H2.6" stroke="#F2DDAA" strokeOpacity="0.6" strokeWidth="0.5" />
      {ball ? (
        <>
          <path d={ball} fill={`url(#${g}-heart)`} stroke="#F6D5DA" strokeOpacity="0.6" strokeWidth="0.6" />
          <path d="M-7.5,12.5 C-8.5,14.5 -8,17 -6.5,18.5" fill="none" stroke="#FFFFFF" strokeOpacity="0.75" strokeWidth="1.1" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="0" cy="22" r="10" fill={`url(#${g}-${kind})`} />
          {kind === "glass" ? (
            <>
              <circle cx="0" cy="22" r="10" fill="none" stroke="#DCE6F0" strokeOpacity="0.55" strokeWidth="0.6" />
              <path d="M-4,26 Q0,29 4,26" fill="none" stroke="#DCE6F0" strokeOpacity="0.35" strokeWidth="0.6" />
            </>
          ) : null}
          {kind === "gold" ? <path d="M-9.6,20 Q0,23.5 9.6,20" fill="none" stroke="#F4E0B0" strokeOpacity="0.35" strokeWidth="0.7" /> : null}
          {/* phản chiếu cửa sổ nhỏ (bóng) */}
          <rect x="-6" y="15" width="3.2" height="4.2" rx="0.8" fill="#FFFFFF" fillOpacity={kind === "gold" ? 0.35 : 0.7} transform="rotate(-18 -4.4 17.1)" />
          <circle cx="4.2" cy="27.5" r="1.1" fill="#FFFFFF" fillOpacity="0.25" />
        </>
      )}
    </svg>
  );
}

/** Ánh vàng trên quả châu khi "đầu sáng" đi qua (opacity do cảnh điều khiển). */
export function OrnamentGlow() {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute block rounded-full"
      style={{
        left: "-30%",
        top: "25%",
        width: "160%",
        aspectRatio: "1",
        background: "radial-gradient(circle, rgba(255,214,150,0.55) 0%, rgba(255,214,150,0.16) 38%, rgba(255,214,150,0) 68%)",
      }}
    />
  );
}

/* ───────────────────────── Ngôi sao ───────────────────────── */

/** Sao 8 tia: 4 tia dài, 4 tia ngắn (không dùng sao 5 cánh). */
function starPath(long: number, short: number, inner: number) {
  const pts: string[] = [];
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8 - Math.PI / 2;
    const r = i % 2 === 1 ? inner : (i / 2) % 2 === 0 ? long : short;
    pts.push(`${(Math.cos(a) * r).toFixed(2)},${(Math.sin(a) * r).toFixed(2)}`);
  }
  return `M${pts.join(" L")} Z`;
}
const STAR_D = starPath(30, 15, 4.2);

/** Vị trí khung ngôi sao (% theo khung cây), khung 120×120 đơn vị cây, tâm ở tâm khung. */
export const starBox: CSSProperties = {
  left: `${((STAR.x - 60) / TREE_VIEW.w) * 100}%`,
  top: `${((STAR.y - 60) / TREE_VIEW.h) * 100}%`,
  width: `${(120 / TREE_VIEW.w) * 100}%`,
  height: `${(120 / TREE_VIEW.h) * 100}%`,
};

/** Sao thủy tinh tối (trước khi thắp). */
export function StarGlass() {
  return (
    <svg viewBox="-60 -60 120 120" className="absolute inset-0 h-full w-full" style={svgStyle} aria-hidden>
      <path d={STAR_D} fill="#A9BED3" fillOpacity="0.08" stroke="#C9D6E4" strokeOpacity="0.5" strokeWidth="0.8" strokeLinejoin="round" />
      <path d="M0,-30 V30 M-30,0 H30" stroke="#C9D6E4" strokeOpacity="0.14" strokeWidth="0.5" />
    </svg>
  );
}

/** Sao đã sáng: thân sao vàng-kem và quầng. */
export function StarLit() {
  const g = useSvgId("st");
  return (
    <svg viewBox="-60 -60 120 120" className="absolute inset-0 h-full w-full" style={svgStyle} aria-hidden>
      <defs>
        <radialGradient id={`${g}-halo`} cx="0" cy="0" r="58" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFD98A" stopOpacity="0.5" />
          <stop offset="0.25" stopColor="#E8C887" stopOpacity="0.16" />
          <stop offset="1" stopColor="#E8C887" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${g}-body`} cx="0" cy="0" r="30" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFF8EC" />
          <stop offset="0.35" stopColor="#FFE3A6" />
          <stop offset="1" stopColor="#D9B26A" />
        </radialGradient>
      </defs>
      <circle cx="0" cy="0" r="58" fill={`url(#${g}-halo)`} />
      <path d={STAR_D} fill={`url(#${g}-body)`} stroke="#FFF1CF" strokeOpacity="0.8" strokeWidth="0.6" strokeLinejoin="round" />
      <circle cx="0" cy="0" r="3.2" fill="#FFF8EC" />
    </svg>
  );
}

/** Hai tia sáng mảnh dài (xoay chậm 30s/vòng — class do cảnh gắn vào). */
export function StarFlare() {
  return (
    <svg viewBox="-60 -60 120 120" className="absolute inset-0 h-full w-full" style={svgStyle} aria-hidden>
      <g stroke="#FFE7B5" strokeLinecap="round">
        <path d="M0,-56 V56" strokeOpacity="0.35" strokeWidth="0.7" transform="rotate(22.5)" />
        <path d="M-56,0 H56" strokeOpacity="0.35" strokeWidth="0.7" transform="rotate(22.5)" />
      </g>
    </svg>
  );
}

/* ───────────────────────── Ba hộp quà nhỏ dưới gốc (dùng lại ở S04) ───────────────────────── */

export function MiniGifts() {
  const g = useSvgId("mg");
  const y = TREE_GROUND;
  return (
    <svg viewBox={VB} className={svgCls} style={svgStyle} aria-hidden>
      <defs>
        <linearGradient id={`${g}-berry`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="#C93A4A" />
          <stop offset="1" stopColor="#7E1C28" />
        </linearGradient>
        <linearGradient id={`${g}-pine`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="#22604E" />
          <stop offset="1" stopColor="#0E3329" />
        </linearGradient>
        <linearGradient id={`${g}-cream`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#F6EAD4" />
          <stop offset="0.6" stopColor="#E3D2B4" />
          <stop offset="1" stopColor="#B8A383" />
        </linearGradient>
        <radialGradient id={`${g}-shadow`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#020610" stopOpacity="0.7" />
          <stop offset="1" stopColor="#020610" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="200" cy={y + 2} rx="120" ry="9" fill={`url(#${g}-shadow)`} />

      {/* #1 hộp cao hẹp, đỏ, ruy băng vàng, nơ nhỏ */}
      <g>
        <path d={`M128,${y - 44} h24 v44 h-24 Z`} fill={`url(#${g}-berry)`} />
        <path d={`M152,${y - 44} l7,-4 v44 l-7,4 Z`} fill="#5E1420" />
        <path d={`M128,${y - 44} l7,-4 h24 l-7,4 Z`} fill="#D9505D" />
        <path d={`M138.5,${y - 44} h3 v44 h-3 Z`} fill="#E3C17F" />
        <path d={`M138.5,${y - 44} l7,-4 h3 l-7,4 Z`} fill="#F2DDAA" />
        <path d={`M140,${y - 47} c-6,-7 -12,-4 -7,0 Z M143,${y - 47} c6,-7 12,-4 7,0 Z`} fill="#E3C17F" />
      </g>

      {/* #2 hộp rộng thấp, xanh thông, ruy băng kem buộc chéo */}
      <g>
        <path d={`M226,${y - 22} h40 v22 h-40 Z`} fill={`url(#${g}-pine)`} />
        <path d={`M266,${y - 22} l9,-5 v22 l-9,5 Z`} fill="#0A2620" />
        <path d={`M226,${y - 22} l9,-5 h40 l-9,5 Z`} fill="#2B7560" />
        <path d={`M232,${y} L258,${y - 22} h4 L236,${y} Z`} fill="#F1E4CC" fillOpacity="0.9" />
        <path d={`M258,${y - 22} l9,-5 h4 l-9,5 Z`} fill="#FFF5E6" fillOpacity="0.9" />
      </g>

      {/* #3 hộp tròn kiểu hộp mũ, kem, ruy băng đỏ, nơ lệch */}
      <g>
        <path d={`M276,${y - 20} v18 a16,5 0 0 0 32,0 v-18 Z`} fill={`url(#${g}-cream)`} />
        <ellipse cx="292" cy={y - 20} rx="16" ry="5" fill="#FBF3E4" />
        <path d={`M276,${y - 12} a16,5 0 0 0 32,0 v3 a16,5 0 0 1 -32,0 Z`} fill="#B72E3C" />
        <path d={`M298,${y - 22} c4,-7 11,-5 6,0 Z M298,${y - 22} c-1,-8 -8,-8 -5,-2 Z`} fill="#B72E3C" />
      </g>
    </svg>
  );
}

/* ───────────────────────── Đèn đã sáng, vẽ tĩnh (S04, S07) ───────────────────────── */

/**
 * Bóng đèn đã sáng dạng SVG tĩnh — dùng ở những cảnh chỉ thấy cây "đã thắp" (không cần canvas).
 * `phase` chia đèn thành 2 nhóm xen kẽ để cảnh có thể cho mỗi nhóm "thở" lệch pha bằng opacity
 * của phần tử bọc (chỉ compositor, không vẽ lại SVG). `minY` bỏ các đèn phía trên cho nhẹ.
 */
export function LitBulbs({
  phase,
  minY = 0,
  layer = "all",
}: {
  phase?: 0 | 1;
  minY?: number;
  /** "front": đèn trước tán lá, "back": đèn sau tán lá */
  layer?: "front" | "back" | "all";
}) {
  const g = useSvgId("lb");
  const list = TREE.bulbs.filter(
    (b, i) =>
      b.y >= minY &&
      (layer === "all" || (layer === "front") === b.front) &&
      (phase === undefined || i % 2 === phase),
  );
  return (
    <svg viewBox={VB} className={svgCls} style={svgStyle} aria-hidden>
      <defs>
        <radialGradient id={`${g}-h`}>
          <stop offset="0" stopColor="#FFF3DC" stopOpacity="0.95" />
          <stop offset="0.16" stopColor="#FFD9A0" stopOpacity="0.75" />
          <stop offset="0.45" stopColor="#FFC780" stopOpacity="0.18" />
          <stop offset="1" stopColor="#FFC780" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${g}-hg`}>
          <stop offset="0" stopColor="#FFF0D0" stopOpacity="0.95" />
          <stop offset="0.16" stopColor="#FFCD78" stopOpacity="0.8" />
          <stop offset="0.45" stopColor="#F2B45E" stopOpacity="0.2" />
          <stop offset="1" stopColor="#F2B45E" stopOpacity="0" />
        </radialGradient>
      </defs>
      {list.map((b, i) => (
        <circle
          key={i}
          cx={b.x}
          cy={b.y}
          r={b.gold ? 12 : 10.5}
          fill={`url(#${g}-${b.gold ? "hg" : "h"})`}
          opacity={b.front ? 1 : 0.42}
        />
      ))}
    </svg>
  );
}
