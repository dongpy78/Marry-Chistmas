import { useId } from "react";

/**
 * Bông tuyết lớn 6 cánh (S04 lời chúc #3): tinh thể mảnh, lõi sáng, quầng lạnh rất nhẹ.
 */
export function Snowflake({ className = "" }: { className?: string }) {
  const id = `sf-${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="-50 -50 100 100" className={className} style={{ overflow: "visible" }} aria-hidden>
      <defs>
        <radialGradient id={id}>
          <stop offset="0" stopColor="#EAF2FA" stopOpacity="0.45" />
          <stop offset="1" stopColor="#EAF2FA" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle r="48" fill={`url(#${id})`} />
      <g stroke="#F4F8FC" strokeLinecap="round" strokeLinejoin="round" fill="none">
        {[0, 60, 120, 180, 240, 300].map((r) => (
          <g key={r} transform={`rotate(${r})`}>
            <path d="M0,-4 V-38" strokeWidth="2" />
            <path d="M0,-14 L-7,-21 M0,-14 L7,-21" strokeWidth="1.5" />
            <path d="M0,-24 L-9,-32 M0,-24 L9,-32" strokeWidth="1.4" />
            <path d="M0,-33 L-4,-37 M0,-33 L4,-37" strokeWidth="1.1" />
          </g>
        ))}
        <path d="M0,-7 L6.1,-3.5 L6.1,3.5 L0,7 L-6.1,3.5 L-6.1,-3.5 Z" strokeWidth="1.2" />
      </g>
      <circle r="2.4" fill="#FFFFFF" />
    </svg>
  );
}
