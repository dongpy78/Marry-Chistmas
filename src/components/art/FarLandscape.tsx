import { forwardRef } from "react";
import { pineShape } from "@/lib/art/pine";
import { mulberry32 } from "@/lib/math";

/**
 * Phong cảnh xa của Scene 01 (DESIGN_SYSTEM.md §1.1, STORYBOARD S01):
 * dãy núi xa, rừng thông silhouette, đồi tuyết dưới ánh trăng, một cây thông lệch phải
 * với MỘT bóng đèn — nơi Đốm Sáng xuất hiện. Toàn bộ sinh theo seed cố định.
 */

const VB_W = 400;
const VB_H = 320;

// Rừng thông xa trên sườn núi
const forest = (() => {
  const rand = mulberry32(1225);
  const trees: { d: string; o: number }[] = [];
  let x = -6;
  while (x < VB_W + 10) {
    const ridgeY = 168 + Math.sin(x / 47) * 7 + Math.sin(x / 19) * 2.5;
    const h = 10 + rand() * 16;
    const w = h * (0.45 + rand() * 0.15);
    trees.push({ d: pineShape(x, ridgeY + 4, h, w, 3, Math.floor(rand() * 1e6)).body, o: 0.75 + rand() * 0.25 });
    x += 4 + rand() * 9;
  }
  return trees;
})();

const hero = pineShape(304, 236, 116, 70, 6, 2026);
const sideA = pineShape(262, 238, 58, 36, 4, 77);
const sideB = pineShape(352, 240, 72, 44, 5, 31);
const sideC = pineShape(48, 250, 44, 28, 4, 12);

/** Vị trí bóng đèn duy nhất (Đốm Sáng) trên cây chính, theo tọa độ viewBox. */
export const FAR_LIGHT = { x: 309, y: 171 };

export const FarLandscape = forwardRef<SVGCircleElement, { className?: string }>(function FarLandscape(
  { className },
  lightRef,
) {
  return (
    <svg
      viewBox={`0 0 ${VB_W} ${VB_H}`}
      preserveAspectRatio="xMidYMax slice"
      className={className}
      aria-hidden
    >
      <defs>
        <linearGradient id="fl-ridge" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#13283F" />
          <stop offset="1" stopColor="#0B1829" />
        </linearGradient>
        <linearGradient id="fl-hill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2A3F58" />
          <stop offset="0.18" stopColor="#1A2D44" />
          <stop offset="1" stopColor="#0C1828" />
        </linearGradient>
        <linearGradient id="fl-front" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#22364E" />
          <stop offset="0.12" stopColor="#14253A" />
          <stop offset="1" stopColor="#060E19" />
        </linearGradient>
        <linearGradient id="fl-tree" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#10272A" />
          <stop offset="1" stopColor="#081719" />
        </linearGradient>
        <radialGradient id="fl-bounce" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#E8C887" stopOpacity="0.16" />
          <stop offset="1" stopColor="#E8C887" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="fl-mist" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#A9BED3" stopOpacity="0" />
          <stop offset="0.5" stopColor="#A9BED3" stopOpacity="0.07" />
          <stop offset="1" stopColor="#A9BED3" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Dãy núi xa */}
      <path
        d={`M0,${VB_H} V150 C40,132 70,140 104,128 C140,116 170,138 206,130 C248,120 280,104 318,116 C350,126 378,118 400,124 V${VB_H} Z`}
        fill="#0E2034"
        opacity="0.85"
      />
      <path
        d="M0,150 C40,132 70,140 104,128 C140,116 170,138 206,130 C248,120 280,104 318,116 C350,126 378,118 400,124"
        fill="none"
        stroke="#A9BED3"
        strokeOpacity="0.12"
        strokeWidth="0.8"
      />

      {/* Sườn núi + rừng thông xa */}
      <path
        d={`M0,${VB_H} V172 C60,160 120,176 190,166 C250,158 320,174 400,164 V${VB_H} Z`}
        fill="url(#fl-ridge)"
      />
      <g fill="#0A1626">
        {forest.map((t, i) => (
          <path key={i} d={t.d} opacity={t.o} />
        ))}
      </g>
      {/* Sương mỏng giữa các lớp, tạo chiều sâu */}
      <rect x="0" y="172" width={VB_W} height="40" fill="url(#fl-mist)" />

      {/* Đồi tuyết giữa */}
      <path
        d={`M0,${VB_H} V214 C70,200 140,222 220,214 C290,207 340,226 400,220 V${VB_H} Z`}
        fill="url(#fl-hill)"
      />
      <path
        d="M0,214 C70,200 140,222 220,214 C290,207 340,226 400,220"
        fill="none"
        stroke="#C9D6E4"
        strokeOpacity="0.22"
        strokeWidth="0.9"
      />

      {/* Ánh hắt ấm dưới cây có đèn */}
      <ellipse cx={FAR_LIGHT.x} cy="236" rx="52" ry="10" fill="url(#fl-bounce)" />

      {/* Các cây thông gần hơn */}
      <g fill="url(#fl-tree)">
        <path d={sideC.body} opacity="0.85" />
        <path d={sideA.body} opacity="0.92" />
        <path d={sideB.body} />
        <path d={hero.body} />
      </g>
      <g fill="#C9D6E4">
        {[...sideA.caps, ...sideB.caps, ...sideC.caps].map((d, i) => (
          <path key={`s${i}`} d={d} opacity="0.16" />
        ))}
        {hero.caps.map((d, i) => (
          <path key={`h${i}`} d={d} opacity="0.24" />
        ))}
      </g>

      {/* Bóng đèn duy nhất (mỏ neo cho Đốm Sáng) */}
      <circle ref={lightRef} cx={FAR_LIGHT.x} cy={FAR_LIGHT.y} r="1.2" fill="#3A3324" />

      {/* Bờ tuyết tiền cảnh */}
      <path
        d={`M0,${VB_H} V262 C60,250 120,270 200,262 C270,255 330,272 400,262 V${VB_H} Z`}
        fill="url(#fl-front)"
      />
      <path
        d="M0,262 C60,250 120,270 200,262 C270,255 330,272 400,262"
        fill="none"
        stroke="#C9D6E4"
        strokeOpacity="0.18"
        strokeWidth="0.8"
      />
    </svg>
  );
});
