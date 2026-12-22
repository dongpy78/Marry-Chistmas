"use client";

import { SoundWaves } from "./SoundWaves";

/**
 * Công tắc "Kèm một chút nhạc nhẹ" ở Scene 01. MẶC ĐỊNH TẮT (chủ dự án chốt).
 * Công tắc chỉ ghi nhận lựa chọn; âm thanh chỉ bắt đầu khi người nhận bấm nút chính.
 */
export function SoundOptIn({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="no-callout group inline-flex min-h-[44px] items-center gap-3 rounded-full px-2 text-[13.5px] text-cream-dim transition-colors duration-300 hover:text-cream"
    >
      <SoundWaves on={checked} className={checked ? "text-gold" : "text-cream-faint"} />
      <span>{label}</span>
      <span
        aria-hidden
        className={`relative h-[18px] w-[30px] rounded-full border transition-colors duration-300 ${
          checked ? "border-gold/70 bg-gold/20" : "border-cream/40 bg-cream/[0.04]"
        }`}
      >
        <span
          className={`absolute left-[2px] top-[2px] h-[12px] w-[12px] rounded-full transition-[transform,background-color] duration-300 ${
            checked ? "translate-x-[12px] bg-gold shadow-[0_0_8px_rgba(232,200,135,0.7)]" : "translate-x-0 bg-cream/70"
          }`}
          style={{ transitionTimingFunction: "var(--ease-cinema)" }}
        />
      </span>
    </button>
  );
}
