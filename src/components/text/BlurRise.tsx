"use client";

import { motion } from "motion/react";
import { useMotionTier } from "@/lib/device/motionTier";
import { ease } from "@/lib/motion/tokens";
import { splitGraphemes } from "@/lib/text/splitGraphemes";

/**
 * "Blur rise" — CHỈ dùng cho tiêu đề Scene 01 (DESIGN_SYSTEM.md §9: không blur-in mọi dòng chữ).
 * Tách theo grapheme; opacity, y 0.35em → 0, blur 10px → 0; stagger 50ms.
 */
export function BlurRise({
  text,
  delay = 0,
  stagger = 0.05,
  instant = false,
  className = "",
  lang,
}: {
  text: string;
  delay?: number;
  stagger?: number;
  instant?: boolean;
  className?: string;
  lang?: string;
}) {
  const tier = useMotionTier();
  const blur = tier === "full";
  // Gom ký tự theo từ: mỗi từ là một khối không xuống dòng, nên trình duyệt chỉ ngắt dòng giữa các từ
  // (tránh lỗi "Christma / s" khi mỗi ký tự là một inline-block riêng).
  const words = text.split(" ").map((w) => splitGraphemes(w, lang ?? "vi"));
  let index = 0;

  return (
    <span className={className} lang={lang}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {words.map((chars, wi) => (
          <span key={`w${wi}`}>
            <span className="inline-block whitespace-nowrap">
              {chars.map((ch, i) => {
                const k = index++;
                return (
                  <motion.span
                    key={`${i}-${ch}`}
                    className="inline-block will-change-transform"
                    initial={{ opacity: 0, y: "0.35em", filter: blur ? "blur(10px)" : "blur(0px)" }}
                    animate={{ opacity: 1, y: "0em", filter: "blur(0px)" }}
                    transition={
                      instant
                        ? { duration: 0.25 }
                        : {
                            delay: delay + k * stagger,
                            duration: tier === "reduced" ? 0.5 : 0.9,
                            ease: ease.cinema,
                          }
                    }
                  >
                    {ch}
                  </motion.span>
                );
              })}
            </span>
            {wi < words.length - 1 ? " " : null}
          </span>
        ))}
      </span>
    </span>
  );
}
