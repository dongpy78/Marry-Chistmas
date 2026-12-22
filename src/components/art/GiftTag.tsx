"use client";

import { motion, type MotionValue } from "motion/react";
import { useId, type CSSProperties, type ReactNode, type Ref } from "react";
import { mulberry32 } from "@/lib/math";
import { splitWords } from "@/lib/text/splitGraphemes";

/**
 * Thẻ quà giấy kraft (DESIGN_SYSTEM.md §8.3): hai góc trên cắt vát, lỗ xỏ dây có khoen gold,
 * thớ giấy, ánh ấm từ trên-trái (đèn cây), chữ viết tay màu mực, một hình nhỏ in mờ ở góc.
 * Chỉ là hình vẽ; treo, đung đưa và hiệu ứng do cảnh điều khiển.
 */

export type TagMotif = "sparkle" | "star" | "snowflake";

/** Lỗ xỏ dây: tâm cách mép trên 20px. */
export const TAG_HOLE_Y = 20;
const CUT = 22;
const SHAPE = `polygon(${CUT}px 0, calc(100% - ${CUT}px) 0, 100% ${CUT}px, 100% 100%, 0 100%, 0 ${CUT}px)`;
const HOLE_MASK = `radial-gradient(circle at 50% ${TAG_HOLE_Y}px, transparent 4.6px, #000 5.2px)`;

/** Thớ giấy: các nét ngắn cố định (seed theo thẻ), không dùng Math.random lúc render. */
function fibres(seed: number) {
  const rnd = mulberry32(seed);
  let d = "";
  for (let i = 0; i < 46; i++) {
    const x = rnd() * 100;
    const y = rnd() * 100;
    const len = 2 + rnd() * 6;
    const a = (rnd() - 0.5) * 0.9;
    d += `M${x.toFixed(1)},${y.toFixed(1)} l${(Math.cos(a) * len).toFixed(1)},${(Math.sin(a) * len * 0.6).toFixed(1)} `;
  }
  return d;
}
const FIBRES = [fibres(11), fibres(23), fibres(37)];

export function TagMotifArt({ motif, className = "", style }: { motif: TagMotif; className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="-12 -12 24 24" className={className} style={style} aria-hidden>
      {motif === "sparkle" ? (
        <g fill="currentColor">
          <path d="M0,-10 C0.7,-3 3,-0.7 10,0 C3,0.7 0.7,3 0,10 C-0.7,3 -3,0.7 -10,0 C-3,-0.7 -0.7,-3 0,-10 Z" />
          <path d="M7,-9 C7.3,-7.3 7.7,-6.9 9.4,-6.6 C7.7,-6.3 7.3,-5.9 7,-4.2 C6.7,-5.9 6.3,-6.3 4.6,-6.6 C6.3,-6.9 6.7,-7.3 7,-9 Z" />
        </g>
      ) : motif === "star" ? (
        <path
          d="M0,-10 L2.35,-3.24 L9.51,-3.09 L3.8,1.24 L5.88,8.09 L0,4 L-5.88,8.09 L-3.8,1.24 L-9.51,-3.09 L-2.35,-3.24 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      ) : (
        <g stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" fill="none">
          {[0, 60, 120].map((r) => (
            <g key={r} transform={`rotate(${r})`}>
              <path d="M0,-10 V10" />
              <path d="M0,-6.5 L-2.6,-9 M0,-6.5 L2.6,-9 M0,6.5 L-2.6,9 M0,6.5 L2.6,9" />
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}

/** Ngôi sao nhỏ đã "ghim" vào góc thẻ (lời chúc #2). */
export function PinnedStar({ className = "" }: { className?: string }) {
  const id = `ps-${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="-20 -20 40 40" className={className} style={{ overflow: "visible" }} aria-hidden>
      <defs>
        <radialGradient id={id}>
          <stop offset="0" stopColor="#FFE3A6" stopOpacity="0.7" />
          <stop offset="1" stopColor="#FFE3A6" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle r="19" fill={`url(#${id})`} />
      <path
        d="M0,-9 L2.1,-2.9 L8.6,-2.8 L3.4,1.1 L5.3,7.3 L0,3.6 L-5.3,7.3 L-3.4,1.1 L-8.6,-2.8 L-2.1,-2.9 Z"
        fill="#F6D98F"
        stroke="#FFF6DC"
        strokeWidth="0.8"
        strokeLinejoin="round"
      />
      <circle r="1.6" fill="#FFF8EC" />
    </svg>
  );
}

export function GiftTagCard({
  index,
  text,
  motif,
  dimWords = false,
  starPinned = false,
  backlight,
  pinRef,
  cardRef,
  pinSlot,
  centerSlot,
}: {
  index: number;
  text: string;
  motif: TagMotif;
  /** Lời chúc #2: chữ mờ cho tới khi ngôi sao ghim vào, rồi sáng lần lượt từng từ. */
  dimWords?: boolean;
  starPinned?: boolean;
  backlight?: MotionValue<number> | number;
  pinRef?: Ref<HTMLSpanElement>;
  cardRef?: Ref<HTMLDivElement>;
  /** Phần tử gắn tại điểm ghim (ngôi sao đang bay tới). */
  pinSlot?: ReactNode;
  /** Phần tử gắn tại tâm thẻ (bông tuyết đang rơi xuống). */
  centerSlot?: ReactNode;
}) {
  const words = splitWords(text);
  return (
    <div ref={cardRef} className="relative w-full">
      {/* Quầng sáng phía sau thẻ (lời chúc #3) */}
      {backlight !== undefined ? (
        <motion.div
          aria-hidden
          className="pointer-events-none absolute -inset-x-[30%] -inset-y-[45%]"
          style={{
            opacity: backlight,
            background: "radial-gradient(closest-side, rgba(255,214,150,0.55), rgba(255,200,120,0.18) 55%, rgba(255,200,120,0) 100%)",
          }}
        />
      ) : null}
      {/* Bóng thẻ: hai lớp lệch, không blur */}
      <div aria-hidden className="absolute inset-0" style={{ clipPath: SHAPE, background: "rgba(3,8,16,0.28)", transform: "translate(2px, 5px)" }} />
      <div aria-hidden className="absolute inset-0" style={{ clipPath: SHAPE, background: "rgba(3,8,16,0.16)", transform: "translate(5px, 11px)" }} />

      <div
        className="relative overflow-hidden"
        style={{
          clipPath: SHAPE,
          WebkitMaskImage: HOLE_MASK,
          maskImage: HOLE_MASK,
          background: [
            // ánh ấm từ đèn cây phía trên-trái
            "radial-gradient(120% 75% at 22% 0%, rgba(255,232,190,0.42), rgba(255,232,190,0) 62%)",
            // mép giấy sẫm hơn
            "linear-gradient(90deg, rgba(110,78,44,0.22), rgba(110,78,44,0) 9%, rgba(110,78,44,0) 91%, rgba(90,60,32,0.26))",
            "linear-gradient(180deg, rgba(110,78,44,0) 82%, rgba(90,60,32,0.22))",
            "linear-gradient(170deg, #E4CFAE 0%, #D9C2A0 45%, #C9AE88 100%)",
          ].join(","),
        }}
      >
        <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full">
          <path d={FIBRES[index % 3]} stroke="#7A5A34" strokeOpacity="0.16" strokeWidth="0.7" vectorEffect="non-scaling-stroke" fill="none" />
        </svg>
        {/* đường viền in mảnh bên trong */}
        <div aria-hidden className="pointer-events-none absolute inset-[7px] top-[34px] rounded-[2px] border border-[#8A6A42]/25" />

        <p
          className="relative px-[26px] pb-[26px] pt-[44px] text-center font-script text-tag font-semibold text-ink"
          style={{ textWrap: "balance" }}
        >
          {words.map((w, i) => (
            <span
              key={`${i}-${w}`}
              className="inline"
              style={{
                opacity: dimWords ? 0.28 : 1,
                color: dimWords ? "#FFF5E6" : "#3A2A22",
                transition: dimWords ? "none" : `opacity 0.5s ease ${i * 0.09}s, color 0.5s ease ${i * 0.09}s`,
              }}
            >
              {w}
              {i < words.length - 1 ? " " : ""}
            </span>
          ))}
        </p>

        <TagMotifArt motif={motif} className="absolute bottom-[12px] right-[13px] h-[15px] w-[15px] text-ink/25" />
      </div>

      {/* Dây xỏ qua lỗ rồi vòng qua mép trên thẻ (phần nằm phía trước) */}
      <svg
        aria-hidden
        viewBox="0 0 16 24"
        className="pointer-events-none absolute left-1/2 top-0 h-[24px] w-[16px] -translate-x-1/2"
        style={{ overflow: "visible" }}
      >
        <path d="M8,-1 C11.5,3 12,10 8.6,15.4" fill="none" stroke="#D6BE96" strokeWidth="1.1" strokeLinecap="round" />
        <path d="M8,-1 C11.5,3 12,10 8.6,15.4" fill="none" stroke="#5C4326" strokeOpacity="0.25" strokeWidth="0.5" strokeLinecap="round" transform="translate(0.6 0.3)" />
      </svg>
      {/* Khoen gold quanh lỗ xỏ dây */}
      <span
        aria-hidden
        className="pointer-events-none absolute left-1/2 block h-[15px] w-[15px] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          top: TAG_HOLE_Y,
          background: "radial-gradient(circle, transparent 4.4px, #8C6A39 4.6px, #F2DDAA 5.6px, #C9A55F 6.6px, #8C6A39 7.4px, transparent 7.6px)",
        }}
      />
      {/* Điểm ghim ngôi sao (góc trên-phải, dưới chỗ cắt vát) */}
      <span ref={pinRef} aria-hidden className="absolute right-[22px] top-[30px] block h-0 w-0">
        {starPinned ? (
          <motion.span
            className="absolute -left-[13px] -top-[13px] block h-[26px] w-[26px]"
            initial={{ scale: 0.4, opacity: 0, rotate: -30 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 14 }}
          >
            <PinnedStar className="h-full w-full" />
          </motion.span>
        ) : null}
        {pinSlot}
      </span>
      {centerSlot ? (
        <span aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 block h-0 w-0">
          {centerSlot}
        </span>
      ) : null}
    </div>
  );
}
