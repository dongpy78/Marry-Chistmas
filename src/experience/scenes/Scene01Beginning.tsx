"use client";

import { animate, AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { FarLandscape } from "@/components/art/FarLandscape";
import { BlurRise } from "@/components/text/BlurRise";
import { SoftFade } from "@/components/text/SoftFade";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { SoundOptIn } from "@/components/ui/SoundOptIn";
import { giftConfig } from "@/config/gift.config";
import { useExperience } from "@/experience/ExperienceProvider";
import { audio, useAudioState } from "@/lib/audio/AudioEngine";
import { useMotionTier } from "@/lib/device/motionTier";
import { ember, emberVisual } from "@/lib/ember/EmberController";
import { useEmberAnchor } from "@/lib/ember/useEmberAnchor";
import { ease } from "@/lib/motion/tokens";
import { useTimeline } from "@/lib/motion/useTimeline";
import { setAtmosphere } from "@/lib/scene/SceneDirector";
import type { SceneProps } from "./types";

const e = ease.cinema;

/** Mốc thời gian (giây) — STORYBOARD.md Scene 01. Lần "Mở lại" bỏ caption tiêu đề. */
const FIRST = { card: 0.4, cardOut: 1.8, sky: 1.6, ember: 2.4, title: 2.8, l1: 4.0, l2: 5.0, cta: 5.8 };
const AGAIN = { card: -1, cardOut: -1, sky: 0.2, ember: 0.9, title: 1.1, l1: 2.3, l2: 3.2, cta: 3.9 };

export function Scene01Beginning({ onComplete }: SceneProps) {
  const c = giftConfig.intro;
  const { state } = useExperience();
  const tier = useMotionTier();
  const { supported, on: audioOn } = useAudioState();
  const tl = useTimeline();
  const T = state.run === 0 && !state.restored ? FIRST : AGAIN;

  const rootRef = useRef<HTMLDivElement>(null);
  const lightRef = useRef<SVGCircleElement>(null);
  useEmberAnchor("far-light", lightRef);

  const [card, setCard] = useState(false);
  const [sky, setSky] = useState(false);
  const [title, setTitle] = useState(false);
  const [line1, setLine1] = useState(false);
  const [line2, setLine2] = useState(false);
  const [cta, setCta] = useState(false);
  const [instant, setInstant] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [soundOn, setSoundOn] = useState(giftConfig.sound.defaultOn);

  const lightUp = useCallback(
    (fast: boolean) => {
      ember.reset();
      ember.place("far-light");
      ember.setVisual({ scale: 0.9, glow: 0.9 }, { instant: true });
      if (fast || tier === "reduced") {
        ember.setVisual({ opacity: 1 }, { duration: 0.4 });
      } else {
        // bật sáng: nhấp nháy 2 lần rồi sáng đều
        animate(emberVisual.opacity, [0, 1, 0.15, 1, 0.3, 1], { duration: 1.1, times: [0, 0.12, 0.22, 0.34, 0.44, 0.6] });
      }
    },
    [tier],
  );

  useEffect(() => {
    // Trạng thái đầu: đen, letterbox, tuyết rất thưa
    setAtmosphere({ letterbox: 1, snowDensity: 0.12 }, { instant: true });
    ember.reset();
    if (T.card >= 0) {
      tl.schedule(() => setCard(true), T.card * 1000);
      tl.schedule(() => setCard(false), T.cardOut * 1000);
    }
    tl.schedule(() => {
      setSky(true);
      setAtmosphere({ snowDensity: 0.7 }, { duration: 3 });
    }, T.sky * 1000);
    tl.schedule(() => lightUp(false), T.ember * 1000);
    tl.schedule(() => setTitle(true), T.title * 1000);
    tl.schedule(() => setLine1(true), T.l1 * 1000);
    tl.schedule(() => setLine2(true), T.l2 * 1000);
    tl.schedule(() => setCta(true), T.cta * 1000);
    // chỉ chạy một lần khi cảnh mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Chạm vào màn hình: hiện ngay toàn bộ chữ và nút. */
  const revealAll = () => {
    if (cta || leaving) return;
    tl.clear();
    setInstant(true);
    setCard(false);
    setSky(true);
    setTitle(true);
    setLine1(true);
    setLine2(true);
    setCta(true);
    setAtmosphere({ snowDensity: 0.7 }, { duration: 1.5 });
    if (!ember.isPlaced() || emberVisual.opacity.get() < 0.5) lightUp(true);
  };

  // Khi xem lại, âm thanh có thể đang bật sẵn: công tắc phản ánh đúng trạng thái đó (giữ lựa chọn nhạc).
  // Gạt tắt lúc này thì tắt ngay (tắt = im lặng hoàn toàn).
  const soundChecked = audioOn || soundOn;
  const changeSound = (v: boolean) => {
    if (!v && audioOn) audio.disable();
    setSoundOn(v);
  };

  const start = () => {
    if (leaving) return;
    // Âm thanh CHỈ được tạo ở đây: ngay trong thao tác chạm, khi người nhận đã bật công tắc.
    if (soundOn && !audioOn) audio.enable();
    setLeaving(true);
    setAtmosphere({ letterbox: 0 }, { duration: 0.9 });
    // Máy quay đẩy vào đúng vị trí đốm sáng
    const section = rootRef.current?.closest("section");
    const light = lightRef.current?.getBoundingClientRect();
    if (section && light) {
      section.style.transformOrigin = `${light.left + light.width / 2}px ${light.top + light.height / 2}px`;
    }
    tl.schedule(onComplete, 280);
  };

  const titleWords = c.title.split(" ");
  const [firstWord, ...restWords] = titleWords;

  return (
    <div
      ref={rootRef}
      className="relative h-full w-full overflow-hidden"
      onPointerDown={(ev) => {
        if ((ev.target as HTMLElement).closest("button")) return;
        revealAll();
      }}
    >
      {/* Phong cảnh: từ nhòe sang nét */}
      <motion.div
        className="absolute inset-x-0 bottom-0 h-[54svh]"
        // Mờ dần ở mép trên: trên màn hình ngang, phần trời của SVG bị cắt sẽ không thành vệt cứng
        style={{
          WebkitMaskImage: "linear-gradient(180deg, transparent 0%, #000 22%)",
          maskImage: "linear-gradient(180deg, transparent 0%, #000 22%)",
        }}
        initial={false}
        animate={
          sky
            ? { opacity: 1, filter: "blur(0px)" }
            : { opacity: 0, filter: tier === "full" ? "blur(6px)" : "blur(0px)" }
        }
        transition={{ duration: instant ? 0.6 : 2.2, ease: e }}
      >
        <FarLandscape ref={lightRef} className="h-full w-full" />
      </motion.div>
      {/* Tối dần ở đáy để nút luôn đủ tương phản */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[34svh]"
        style={{ background: "linear-gradient(180deg, rgba(4,11,21,0) 0%, rgba(4,11,21,0.55) 55%, rgba(4,11,21,0.85) 100%)" }}
      />

      {/* Chữ: căn trái kiểu poster */}
      <motion.div
        className="relative mx-auto w-full max-w-[680px] safe-px"
        // P8: hạ cụm chữ xuống một chút để thu khoảng trống giữa chữ và phong cảnh
        style={{ paddingTop: "max(min(18svh, 160px), calc(env(safe-area-inset-top) + 72px))" }}
        animate={leaving ? { opacity: 0, y: -24 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: e }}
      >
        <h1 className="font-display text-hero font-medium italic text-gold glow-text" lang="en">
          {title ? (
            <>
              <BlurRise text={firstWord ?? ""} lang="en" instant={instant} />
              {restWords.length ? (
                <span className="block pl-[0.9em]">
                  <BlurRise text={restWords.join(" ")} lang="en" delay={0.25} instant={instant} />
                </span>
              ) : null}
            </>
          ) : (
            <span className="invisible">
              {firstWord}
              <span className="block pl-[0.9em]">{restWords.join(" ")}</span>
            </span>
          )}
        </h1>

        <SoftFade
          show={line1}
          instant={instant}
          className="mt-8 max-w-[28ch] font-display text-lead italic text-cream-dim text-pretty"
        >
          {c.lines[0]}
        </SoftFade>
        <SoftFade
          show={line2}
          instant={instant}
          className="mt-4 max-w-[25ch] font-display text-lead text-cream text-balance"
        >
          {c.lines[1]}
        </SoftFade>
      </motion.div>

      {/* Hành động: vùng ngón cái */}
      <motion.div
        className="absolute inset-x-0 bottom-0 mx-auto flex w-full max-w-[680px] flex-col items-start gap-2 safe-px"
        initial={false}
        animate={cta && !leaving ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
        transition={{ duration: leaving ? 0.35 : 0.8, ease: e }}
        style={{
          pointerEvents: cta && !leaving ? "auto" : "none",
          // Nằm trên dải letterbox (7svh) và vùng an toàn của iPhone
          paddingBottom: "max(calc(7svh + 10px), calc(env(safe-area-inset-bottom) + 16px))",
        }}
      >
        <PrimaryButton onPress={start}>{c.cta}</PrimaryButton>
        {supported ? <SoundOptIn label={c.soundOptIn} checked={soundChecked} onChange={changeSound} /> : null}
      </motion.div>

      {/* Caption tiêu đề kiểu phim */}
      <AnimatePresence>
        {card ? (
          <motion.p
            key="card"
            lang="en"
            className="caption pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-cream-dim"
            initial={{ opacity: 0, letterSpacing: "0.32em" }}
            animate={{ opacity: 1, letterSpacing: "0.22em" }}
            exit={{ opacity: 0, transition: { duration: 0.6 } }}
            transition={{ duration: 1.2, ease: e }}
          >
            {giftConfig.meta.title}
          </motion.p>
        ) : null}
      </AnimatePresence>

      {/* Màn đen mở đầu */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-night-deep"
        initial={{ opacity: T.card >= 0 ? 1 : 0.6 }}
        animate={{ opacity: sky ? 0 : T.card >= 0 ? 1 : 0.6 }}
        transition={{ duration: instant ? 0.5 : 2, ease: e }}
      />
    </div>
  );
}
