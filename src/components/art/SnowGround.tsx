import { useId, type CSSProperties } from "react";

/**
 * Mặt tuyết dưới ánh trăng (dùng chung S02, S03): đường chân trời cong nhẹ, viền sáng lạnh,
 * hai gờ tuyết xa dần để có chiều sâu. Cao 160svh để mép đáy luôn nằm ngoài khung, kể cả khi máy quay lia (P8). Đặt trong phần tử cha `relative`; vị trí dọc truyền qua className.
 */
export function SnowGround({ className = "", style }: { className?: string; style?: CSSProperties }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg
      aria-hidden
      viewBox="0 0 400 320"
      preserveAspectRatio="none"
      style={style}
      className={`pointer-events-none absolute left-1/2 h-[160svh] w-[max(320%,160vw)] -translate-x-1/2 ${className}`}
    >
      <defs>
        <linearGradient id={`ground-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1B2E45" />
          <stop offset="0.075" stopColor="#12233A" />
          <stop offset="0.31" stopColor="#0A1626" />
          <stop offset="0.62" stopColor="#050C16" />
          <stop offset="1" stopColor="#050C16" />
        </linearGradient>
      </defs>
      <path d="M0,18 Q200,-6 400,18 V320 H0 Z" fill={`url(#ground-${id})`} />
      <path d="M0,18 Q200,-6 400,18" fill="none" stroke="#C9D6E4" strokeOpacity="0.16" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
      <path d="M40,34 Q150,24 230,31 T400,30" fill="none" stroke="#C9D6E4" strokeOpacity="0.07" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      <path d="M0,58 Q90,49 190,55 T380,52" fill="none" stroke="#C9D6E4" strokeOpacity="0.05" strokeWidth="1" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
