"use client";

import { AnimatePresence, motion } from "motion/react";
import { useExperience } from "@/experience/ExperienceProvider";
import { audio, useAudioState } from "@/lib/audio/AudioEngine";
import { ease } from "@/lib/motion/tokens";
import { SCENE_ORDER, sceneIndex } from "@/lib/scene/sceneIds";
import { SoundWaves } from "./SoundWaves";

const e = ease.cinema;

/** UI cố định: số chương (trên trái) và nút âm thanh (trên phải). Tính cả safe-area. */
export function Hud() {
  const { state } = useExperience();
  const { supported, on } = useAudioState();
  const idx = sceneIndex(state.scene);
  const showChapter = state.scene !== "beginning" && state.scene !== "finale";
  const showSound = supported && state.scene !== "beginning";

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] flex items-start justify-between safe-px"
      style={{ paddingTop: "max(16px, calc(env(safe-area-inset-top) + 8px))" }}
    >
      <div className="h-10">
        <AnimatePresence>
          {showChapter ? (
            <motion.p
              key="chapter"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              // bóng chữ tĩnh: số chương vẫn đọc được khi nằm trên cành cây sáng (S04), P8
              className="flex h-10 items-center font-display text-[15px] italic text-cream/60 lining [text-shadow:0_1px_6px_rgba(4,11,21,0.95),0_0_14px_rgba(4,11,21,0.8)]"
              aria-label={`Phân cảnh ${idx + 1} trên ${SCENE_ORDER.length}`}
            >
              <span
                className="relative inline-block h-[1.2em] w-[1.2em] overflow-hidden text-gold"
                // mép trên/dưới mờ dần: số cũ và số mới lướt qua nhau mềm, không thành hai số bị cắt (P8)
                style={{
                  WebkitMaskImage: "linear-gradient(180deg, transparent 0%, #000 22%, #000 78%, transparent 100%)",
                  maskImage: "linear-gradient(180deg, transparent 0%, #000 22%, #000 78%, transparent 100%)",
                }}
              >
                <AnimatePresence initial={false}>
                  <motion.span
                    key={idx}
                    className="absolute inset-0"
                    initial={{ y: "100%" }}
                    animate={{ y: "0%" }}
                    exit={{ y: "-100%" }}
                    transition={{ duration: 0.6, ease: e }}
                  >
                    {String(idx + 1).padStart(2, "0")}
                  </motion.span>
                </AnimatePresence>
              </span>
              <span className="mx-1.5">⁄</span>
              <span>{String(SCENE_ORDER.length).padStart(2, "0")}</span>
            </motion.p>
          ) : null}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {showSound ? (
          <motion.button
            key="sound"
            type="button"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, delay: 0.8 }}
            onClick={() => audio.toggle()}
            aria-pressed={on}
            aria-label={on ? "Tắt nhạc" : "Bật nhạc"}
            className="no-callout pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border border-cream/15 bg-night/55 text-cream/80 transition-colors duration-300 hover:text-cream"
          >
            <SoundWaves on={on} className={on ? "text-gold" : ""} />
          </motion.button>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
