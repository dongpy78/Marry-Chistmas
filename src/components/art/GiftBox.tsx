import { forwardRef, type Ref } from "react";

/**
 * Hộp quà lớn (DESIGN_SYSTEM.md §8.1).
 * Góc nhìn 3/4 hơi từ trên xuống: mặt trước, mặt bên, mặt nắp. Ánh sáng chính từ trên-trái.
 * Mọi bộ phận có data-part để Scene 02 animate (cởi nơ, rò sáng, mở nắp).
 *
 * Hình học (viewBox 0 0 400 400), vector chiều sâu ≈ (60, -30):
 *  thân trước  70..270 × 190..360      thân bên  (270,190)(330,160)(330,330)(270,360)
 *  nắp trước   60..280 × 160..200      nắp bên   (280,160)(342,129)(342,169)(280,200)
 *  nắp trên    (60,160)(280,160)(342,129)(122,129)
 */

export type GiftBoxRefs = {
  seam?: Ref<SVGCircleElement>;
  inside?: Ref<SVGCircleElement>;
  reveal?: Ref<SVGCircleElement>;
};

/** Bảng màu giấy gói. "red" là màu gốc của S02; "burgundy" (đỏ rượu vang, trầm hơn) cho hộp quà bí mật ở Scene 00. */
const PAPER = {
  red: {
    front: ["#C93A4A", "#A82A39", "#801E2B"],
    side: ["#7E1C28", "#56121C"],
    lidTop: ["#C73848", "#DE5462"],
    lidFront: ["#C23444", "#962534"],
    lidSide: ["#861F2C", "#651722"],
  },
  burgundy: {
    front: ["#93243A", "#781B2E", "#55111F"],
    side: ["#561424", "#3A0B16"],
    lidTop: ["#8E2338", "#AA3A4D"],
    lidFront: ["#8A2236", "#681829"],
    lidSide: ["#5C1424", "#430E1A"],
  },
} as const;

/** Tia sáng hẹp, ấm (P8: hẹp từ ±26° xuống ±18° để bầu trời không ngả xám). */
const RAYS = [-18, -9, 0, 9, 18];

export const GiftBox = forwardRef<
  SVGSVGElement,
  { anchors: GiftBoxRefs; idle: boolean; className?: string; tone?: keyof typeof PAPER }
>(function GiftBox({ anchors, idle, className, tone = "red" }, ref) {
    const P = PAPER[tone];
    return (
      <svg ref={ref} viewBox="0 0 400 400" className={className} style={{ overflow: "visible" }} aria-hidden>
        <defs>
          {/* Giấy gói đỏ */}
          <linearGradient id="gb-front" x1="0" y1="0" x2="0.35" y2="1">
            <stop offset="0" stopColor={P.front[0]} />
            <stop offset="0.55" stopColor={P.front[1]} />
            <stop offset="1" stopColor={P.front[2]} />
          </linearGradient>
          <linearGradient id="gb-side" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={P.side[0]} />
            <stop offset="1" stopColor={P.side[1]} />
          </linearGradient>
          <linearGradient id="gb-lid-top" x1="0" y1="1" x2="0.6" y2="0">
            <stop offset="0" stopColor={P.lidTop[0]} />
            <stop offset="1" stopColor={P.lidTop[1]} />
          </linearGradient>
          <linearGradient id="gb-lid-front" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={P.lidFront[0]} />
            <stop offset="1" stopColor={P.lidFront[1]} />
          </linearGradient>
          <linearGradient id="gb-lid-side" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={P.lidSide[0]} />
            <stop offset="1" stopColor={P.lidSide[1]} />
          </linearGradient>
          {/* Ruy băng satin vàng (đổ bóng hình trụ) */}
          <linearGradient id="gb-rib-v" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#A9824A" />
            <stop offset="0.35" stopColor="#F2DDAA" />
            <stop offset="0.6" stopColor="#E8C887" />
            <stop offset="1" stopColor="#9C7741" />
          </linearGradient>
          <linearGradient id="gb-rib-side" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#8C6A39" />
            <stop offset="0.5" stopColor="#B8935A" />
            <stop offset="1" stopColor="#7A5B30" />
          </linearGradient>
          <linearGradient id="gb-rib-top" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#F6E3B4" />
            <stop offset="1" stopColor="#D9B677" />
          </linearGradient>
          <linearGradient id="gb-bow" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#F7E5B8" />
            <stop offset="0.5" stopColor="#E3C17F" />
            <stop offset="1" stopColor="#A8834B" />
          </linearGradient>
          <linearGradient id="gb-bow-in" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#8E6B39" />
            <stop offset="1" stopColor="#6C4F28" />
          </linearGradient>
          <radialGradient id="gb-knot" cx="40%" cy="35%" r="70%">
            <stop offset="0" stopColor="#FBEBC4" />
            <stop offset="0.6" stopColor="#D8B474" />
            <stop offset="1" stopColor="#94703D" />
          </radialGradient>
          {/* Bóng dưới mép nắp */}
          <linearGradient id="gb-lid-shadow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1A0408" stopOpacity="0.5" />
            <stop offset="1" stopColor="#1A0408" stopOpacity="0" />
          </linearGradient>
          {/* Thành trong của hộp: sáng dần về phía nguồn sáng khuất sau thành trước */}
          <linearGradient id="gb-wall-back" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#4A0F1A" />
            <stop offset="0.55" stopColor="#9C3A2C" />
            <stop offset="1" stopColor="#F0AE66" />
          </linearGradient>
          <linearGradient id="gb-wall-left" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#2A070E" />
            <stop offset="1" stopColor="#8A3A24" />
          </linearGradient>
          {/* Ánh sáng trong lòng hộp */}
          <radialGradient id="gb-inner" cx="50%" cy="60%" r="60%">
            <stop offset="0" stopColor="#FFF3D6" />
            <stop offset="0.35" stopColor="#FFD98A" stopOpacity="0.95" />
            <stop offset="1" stopColor="#B8642F" stopOpacity="0.6" />
          </radialGradient>
          {/* Cột sáng: vàng ấm bão hòa hơn để trên nền xanh đêm không ngả xám */}
          <linearGradient id="gb-column" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#FFD27A" stopOpacity="0.5" />
            <stop offset="0.3" stopColor="#F4B860" stopOpacity="0.16" />
            <stop offset="1" stopColor="#F4B860" stopOpacity="0" />
          </linearGradient>
          {/* Mép cột sáng mềm (mask gradient ngang, rẻ hơn blur) */}
          <linearGradient id="gb-column-edge" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.3" stopColor="#fff" stopOpacity="1" />
            <stop offset="0.7" stopColor="#fff" stopOpacity="1" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <mask id="gb-column-mask" maskContentUnits="userSpaceOnUse" maskUnits="userSpaceOnUse" x="-100" y="-300" width="600" height="500">
            <rect x="20" y="-300" width="360" height="500" fill="url(#gb-column-edge)" />
          </mask>
          <linearGradient id="gb-ray" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#FFD08A" stopOpacity="0.5" />
            <stop offset="0.55" stopColor="#F6B868" stopOpacity="0.12" />
            <stop offset="1" stopColor="#F6B868" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="gb-lid-ground" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#020610" stopOpacity="0.6" />
            <stop offset="1" stopColor="#020610" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="gb-contact" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#020610" stopOpacity="0.75" />
            <stop offset="1" stopColor="#020610" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="gb-bounce" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#E8C887" stopOpacity="0.32" />
            <stop offset="1" stopColor="#E8C887" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="gb-satin" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="0.5" stopColor="#FFF8E6" stopOpacity="0.75" />
            <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
          {/* Hoa văn bông tuyết chìm trên giấy gói */}
          <pattern id="gb-flakes" width="38" height="38" patternUnits="userSpaceOnUse" patternTransform="rotate(8)">
            <g stroke="#FFF5E6" strokeWidth="1" strokeLinecap="round" opacity="0.5">
              <path d="M10 4 V16 M4.8 7 L15.2 13 M4.8 13 L15.2 7" />
              <path d="M29 23 V31 M25.5 25 L32.5 29 M25.5 29 L32.5 25" />
            </g>
          </pattern>
          <clipPath id="gb-mouth">
            <path d="M70,190 L270,190 L330,160 L130,160 Z" />
          </clipPath>
          <clipPath id="gb-ribbon-clip">
            <rect x="160" y="160" width="20" height="200" />
            <path d="M160,160 L180,160 L242,129 L222,129 Z" />
            <path d="M86,147 L306,147 L316,142 L96,142 Z" />
          </clipPath>
        </defs>

        {/* Bóng tiếp xúc và ánh hắt trên tuyết */}
        <ellipse cx="205" cy="366" rx="170" ry="22" fill="url(#gb-bounce)" data-part="bounce" />
        <ellipse cx="200" cy="362" rx="150" ry="14" fill="url(#gb-contact)" />
        {/* Bóng của nắp khi đã đặt xuống tuyết (hiện lúc nắp chạm đất) */}
        <g data-part="lid-ground" opacity="0">
          <ellipse cx="322" cy="368" rx="158" ry="13" fill="url(#gb-lid-ground)" />
          {/* bóng tiếp xúc sát mép nắp để nắp "nằm" trên tuyết */}
          <ellipse cx="300" cy="363.5" rx="128" ry="5" fill="url(#gb-contact)" />
        </g>

        {/* Ánh sáng từ lòng hộp (ẩn cho tới khi mở) */}
        <g data-part="column" opacity="0" style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}>
          <path d="M84,182 L318,166 L380,-250 L20,-250 Z" fill="url(#gb-column)" mask="url(#gb-column-mask)" />
          {/* Tia sáng đung đưa nhẹ quanh miệng hộp (không xoay tròn) */}
          <g className={idle ? "" : "ray-sway"} style={{ transformBox: "view-box", transformOrigin: "200px 176px" }}>
            {RAYS.map((deg) => (
              <path
                key={deg}
                d="M196,176 L204,176 L214,-180 L186,-180 Z"
                fill="url(#gb-ray)"
                opacity={deg === 0 ? 0.55 : 0.32}
                transform={`rotate(${deg} 200 176)`}
              />
            ))}
          </g>
        </g>

        <g data-part="box" style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}>
          {/* Thân */}
          <path d="M70,190 H270 V358 Q270,360 268,360 H72 Q70,360 70,358 Z" fill="url(#gb-front)" />
          <path d="M70,190 H270 V360 H70 Z" fill="url(#gb-flakes)" opacity="0.13" />
          <path d="M270,190 L330,160 L330,330 L270,360 Z" fill="url(#gb-side)" />
          {/* Viền sáng cạnh trái (key light trên-trái) và tối dần ở đáy */}
          <path d="M70,192 V358" stroke="#F08A95" strokeOpacity="0.35" strokeWidth="1.2" />
          <path d="M70,330 H270 V360 H70 Z" fill="#2A0710" opacity="0.18" />
          <path d="M270,190 V360" stroke="#3E0B13" strokeOpacity="0.5" strokeWidth="1" />

          {/* Lòng hộp (hiện khi nắp mở) */}
          <g data-part="inside" opacity="0">
            {/* thành sau (đối diện người xem) và thành trái (trong bóng) */}
            <path d="M130,160 L330,160 L270,190 L130,190 Z" fill="url(#gb-wall-back)" />
            <path d="M70,190 L130,160 L130,190 Z" fill="url(#gb-wall-left)" />
            <path d="M130,160.5 V190" stroke="#1E050A" strokeOpacity="0.5" strokeWidth="1" />
            {/* nguồn sáng khuất ngay sau mép thành trước */}
            <ellipse cx="200" cy="190" rx="104" ry="15" fill="url(#gb-inner)" opacity="0.95" clipPath="url(#gb-mouth)" />
            {/* mép giấy dày của miệng hộp bắt sáng */}
            <path d="M70,190 H270 L330,160" fill="none" stroke="#F4A2A8" strokeOpacity="0.55" strokeWidth="1.6" strokeLinejoin="round" />
            <path d="M70,190 L130,160 H330" fill="none" stroke="#2A070E" strokeOpacity="0.55" strokeWidth="1.2" strokeLinejoin="round" />
          </g>
          <circle ref={anchors.inside} cx="200" cy="178" r="1" fill="none" />

          {/* Ruy băng trên thân */}
          <g data-part="ribbon-body">
            <rect x="160" y="190" width="20" height="170" fill="url(#gb-rib-v)" />
            <path d="M295.2,177.4 L304.8,172.6 L304.8,342.6 L295.2,347.4 Z" fill="url(#gb-rib-side)" />
          </g>

          {/* Bóng mép nắp đổ xuống thân */}
          <g data-part="lid-shadow">
            <path d="M70,200 H270 V218 H70 Z" fill="url(#gb-lid-shadow)" />
            <path d="M270,200 L330,170 L330,188 L270,218 Z" fill="url(#gb-lid-shadow)" />
          </g>

          {/* Khe nắp rò sáng */}
          <g data-part="seam" className={idle ? "seam-breath" : ""} opacity="0.3">
            <path d="M62,201 H280 L341,170" fill="none" stroke="#FFD98A" strokeOpacity="0.18" strokeWidth="9" strokeLinecap="round" />
            <path d="M62,201 H280 L341,170" fill="none" stroke="#FFE3A6" strokeOpacity="0.45" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M64,201 H280 L339,171" fill="none" stroke="#FFF6E0" strokeWidth="1.1" strokeLinecap="round" />
          </g>
          <circle ref={anchors.seam} cx="172" cy="201" r="1" fill="none" />

          {/* Nắp */}
          <g data-part="lid" style={{ transformBox: "fill-box", transformOrigin: "30% 100%" }}>
            <path d="M60,160 L280,160 L342,129 L122,129 Z" fill="url(#gb-lid-top)" />
            <path d="M60,160 H280 V198 Q280,200 278,200 H62 Q60,200 60,198 Z" fill="url(#gb-lid-front)" />
            <path d="M60,160 H280 V200 H60 Z" fill="url(#gb-flakes)" opacity="0.12" />
            <path d="M280,160 L342,129 L342,169 L280,200 Z" fill="url(#gb-lid-side)" />
            {/* mép vát bắt sáng */}
            <path d="M61,160.6 H279.5 L341,129.8" fill="none" stroke="#FFD0D5" strokeOpacity="0.45" strokeWidth="1" />
            <path d="M60,199.5 H280" stroke="#4A0D16" strokeOpacity="0.6" strokeWidth="1" />

            <g data-part="ribbon-lid">
              <rect x="160" y="160" width="20" height="40" fill="url(#gb-rib-v)" />
              <path d="M160,160 L180,160 L242,129 L222,129 Z" fill="url(#gb-rib-top)" />
              <path d="M86,147 L306,147 L316,142 L96,142 Z" fill="url(#gb-rib-top)" />
              <path d="M306,147 L316,142 L316,182 L306,187 Z" fill="url(#gb-rib-side)" />
            </g>
          </g>

          {/* Vệt satin chạy dọc ruy băng */}
          {idle ? (
            <g clipPath="url(#gb-ribbon-clip)" opacity="0.8">
              <rect className="satin-sweep" x="120" y="60" width="34" height="360" fill="url(#gb-satin)" transform="rotate(28 200 200)" />
            </g>
          ) : null}

          {/* Nơ */}
          <g data-part="tail-l" style={{ transformBox: "fill-box", transformOrigin: "50% 0%" }}>
            <path d="M196,150 C190,170 178,192 166,214 L176,210 L178,222 C190,198 200,174 206,152 Z" fill="url(#gb-bow)" />
            <path d="M196,150 C190,170 178,192 166,214 L171,212 C182,190 192,170 200,151 Z" fill="#9C7741" opacity="0.55" />
          </g>
          <g data-part="tail-r" style={{ transformBox: "fill-box", transformOrigin: "50% 0%" }}>
            <path d="M204,150 C214,172 228,192 242,210 L231,208 L232,220 C220,198 208,176 197,152 Z" fill="url(#gb-bow)" />
          </g>
          <g data-part="bow-l" style={{ transformBox: "fill-box", transformOrigin: "100% 80%" }}>
            <path d="M201,146 C178,120 132,98 120,116 C108,134 156,152 201,149 Z" fill="url(#gb-bow)" />
            <path d="M196,145 C176,126 146,114 138,122 C132,130 160,142 196,146 Z" fill="url(#gb-bow-in)" opacity="0.85" />
            <path d="M201,146 C178,120 132,98 120,116" fill="none" stroke="#FFF4D6" strokeOpacity="0.6" strokeWidth="1.2" />
          </g>
          <g data-part="bow-r" style={{ transformBox: "fill-box", transformOrigin: "0% 80%" }}>
            <path d="M201,146 C226,118 278,98 288,118 C298,136 246,152 201,149 Z" fill="url(#gb-bow)" />
            <path d="M206,145 C228,126 262,114 270,122 C276,130 244,142 206,146 Z" fill="url(#gb-bow-in)" opacity="0.85" />
            <path d="M201,146 C226,118 278,98 288,118" fill="none" stroke="#FFF4D6" strokeOpacity="0.45" strokeWidth="1.2" />
          </g>
          <g data-part="knot" style={{ transformBox: "fill-box", transformOrigin: "50% 50%" }}>
            <ellipse cx="201" cy="147" rx="13" ry="9.5" fill="url(#gb-knot)" />
            <path d="M193,144 Q201,141 209,144" fill="none" stroke="#FFF6DC" strokeOpacity="0.7" strokeWidth="1" />
          </g>
        </g>

        {/* Mỏ neo: nơi Đốm Sáng dừng lại ngang tầm mắt sau khi bay ra */}
        <circle ref={anchors.reveal} cx="200" cy="40" r="1" fill="none" />
      </svg>
    );
});
