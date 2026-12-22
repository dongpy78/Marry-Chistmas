"use client";

import { animate, motion, useMotionValue } from "motion/react";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent as ReactMouseEvent } from "react";
import { GlobeWorld } from "@/components/art/GlobeWorld";
import { ShootingStar } from "@/components/art/ShootingStar";
import { SnowGlobe, WORLD_BOX, type GlobeSnowHandle } from "@/components/art/SnowGlobe";
import { HandwrittenReveal } from "@/components/text/HandwrittenReveal";
import { SoftFade } from "@/components/text/SoftFade";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { giftConfig } from "@/config/gift.config";
import { audio } from "@/lib/audio/AudioEngine";
import { fx } from "@/lib/canvas/fx";
import { useMotionTier } from "@/lib/device/motionTier";
import { ember } from "@/lib/ember/EmberController";
import { useEmberAnchor } from "@/lib/ember/useEmberAnchor";
import { ease } from "@/lib/motion/tokens";
import { useTimeline } from "@/lib/motion/useTimeline";
import { setAtmosphere } from "@/lib/scene/SceneDirector";
import type { SceneProps } from "./types";

/**
 * Scene 06 — Make a Wish (STORYBOARD.md S06, ANIMATION_SPEC.md §6.5).
 * Bầu trời sâu, Đốm Sáng chui vào quả cầu tuyết nhỏ (cầu rung nhẹ), vòng sáng "nhịp thở",
 * tuyết gần như ngừng rơi, nhạc lặng xuống. Lời mời nhắm mắt ước. Không có ô nhập, không lưu gì.
 * "Em đã ước xong rồi": Đốm Sáng xuyên qua thủy tinh bay lên, hóa sao rồi thành sao băng.
 */

const LAYOUT = {
  "--foot": "calc(max(28px, calc(env(safe-area-inset-bottom) + 16px)) + 52px + 26px)",
  "--gw": "min(70vw, 330px, calc((100svh - 290px) * 0.8))",
} as Record<string, string>;

type Phase = "intro" | "ready" | "rising" | "after";
type Star = { id: number; x: number; y: number; angle: number; length: number; distance: number; duration: number; delay: number; thickness: number; head: number };

export function Scene06Wish({ onComplete }: SceneProps) {
  const c = giftConfig.wish;
  const tier = useMotionTier();
  const reduced = tier === "reduced";
  const tl = useTimeline();

  const [phase, setPhase] = useState<Phase>("intro");
  const [prompt, setPrompt] = useState(false);
  const [ring, setRing] = useState(false);
  const [cta, setCta] = useState(false);
  const [dim, setDim] = useState(false);
  const [stars, setStars] = useState<Star[]>([]);

  const globeRot = useMotionValue(0);
  const ringScale = useMotionValue(1);
  const ringOpacity = useMotionValue(1);
  const innerGlow = useMotionValue(0);

  const snow = useRef<GlobeSnowHandle | null>(null);
  const emberRef = useRef<HTMLSpanElement>(null);
  const alive = useRef(true);
  useEmberAnchor("globe-ember", emberRef);

  // ── Vào cảnh
  useEffect(() => {
    alive.current = true;
    const arrived = () => {
      if (!alive.current) return;
      if (!reduced) {
        tl.track(animate(globeRot, [0, -2.6, 2, -1, 0], { duration: 0.9, ease: "easeInOut" }));
        snow.current?.shake(0.6);
      }
      audio.chime("globe");
      ember.setVisual({ scale: 0.7, glow: 0.9 }, { duration: 0.6 });
    };

    tl.schedule(() => setPrompt(true), 300);
    if (reduced) {
      ember.place("globe-ember");
      ember.setVisual({ opacity: 1, scale: 0.7, glow: 0.9 }, { duration: 0.6 });
    } else {
      if (!ember.isPlaced()) ember.place({ x: window.innerWidth / 2, y: -40 });
      ember.setVisual({ opacity: 1, scale: 0.8, glow: 1 }, { duration: 0.5 });
      tl.schedule(() => {
        void ember.flyTo("globe-ember", { duration: 1.5, bend: 0.16 }).then(arrived);
      }, 500);
    }
    if (reduced) tl.schedule(arrived, 600);

    // 1.5s: tĩnh lặng — vòng sáng thở, tuyết gần như dừng, nhạc lặng xuống
    tl.schedule(() => {
      setPhase((p) => (p === "intro" ? "ready" : p));
      setRing(true);
      setDim(true);
      setAtmosphere({ snowTimeScale: reduced ? 1 : 0.12 }, { duration: 2 });
      audio.setScene(0, 0.18, 2);
    }, 1500);
    // Nút hiện từ 3.0s và mờ vào chậm (1.2s): người nhận vẫn có trọn một nhịp hít vào trước khi nút rõ.
    tl.schedule(() => setCta(true), 3000);

    return () => {
      alive.current = false;
      setAtmosphere({ snowTimeScale: 1 }, { duration: 1 });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Chạm màn hình: hiện nút sớm hơn (không sớm hơn 1.5s)
  const tapScreen = (e: ReactMouseEvent) => {
    if ((e.target as HTMLElement).closest("button")) return;
    if (phase === "ready") setCta(true);
  };

  const wished = () => {
    if (phase !== "ready") return;
    setPhase("rising");
    setCta(false);
    setPrompt(false);
    const w = window.innerWidth;
    const h = window.innerHeight;

    tl.track(animate(ringScale, 1.7, { duration: 1.4, ease: ease.cinema }));
    tl.track(animate(ringOpacity, 0, { duration: 1.2, ease: ease.softIn }));
    tl.track(animate(innerGlow, [0, 0.75, 0.3], { duration: 1.8, times: [0, 0.3, 1], ease: "easeOut" }));

    const afterAt = reduced ? 900 : 2600;
    const endAt = c.after ? (reduced ? 4800 : 6000) : reduced ? 2400 : 4400;

    if (reduced) {
      ember.setVisual({ opacity: 0 }, { duration: 0.8 });
      tl.schedule(() => {
        setDim(false);
        setAtmosphere({ snowTimeScale: 1 }, { duration: 1.5 });
        audio.setScene(2, 0.6, 2);
      }, 600);
    } else {
      const sky = { x: w * 0.64, y: h * 0.16 };
      tl.schedule(() => {
        void ember.flyTo(sky, { duration: 1.0, bend: 0.22 });
        ember.setVisual({ scale: 0.55, glow: 1.5 }, { duration: 1 });
      }, 400);
      // 1.4s: ngôi sao vụt thành sao băng
      tl.schedule(() => {
        ember.setVisual({ opacity: 0 }, { duration: 0.18 });
        fx.rise({ x: sky.x, y: sky.y, count: tier === "full" ? 10 : 5, spread: 10 });
        audio.chime("shootingStar");
        const len = Math.min(220, w * 0.5);
        const list: Star[] = [
          { id: 1, x: sky.x, y: sky.y, angle: 152, length: len, distance: Math.min(w * 0.62, 560), duration: 1.2, delay: 0, thickness: 1.8, head: 5 },
        ];
        if (tier === "full") {
          list.push(
            { id: 2, x: w * 0.88, y: h * 0.07, angle: 149, length: len * 0.5, distance: w * 0.34, duration: 0.85, delay: 0.5, thickness: 1.1, head: 3 },
            { id: 3, x: w * 0.34, y: h * 0.1, angle: 158, length: len * 0.42, distance: w * 0.26, duration: 0.75, delay: 0.75, thickness: 1, head: 2.6 },
          );
        }
        setStars(list);
      }, 1400);
      tl.schedule(() => {
        setDim(false);
        setAtmosphere({ snowTimeScale: 1 }, { duration: 2.5 });
        audio.setScene(2, 0.6, 2.5);
      }, 2200);
    }
    tl.schedule(() => setPhase("after"), afterAt);
    tl.schedule(onComplete, endAt);
  };

  const ringBox: CSSProperties = { ...WORLD_BOX };

  return (
    <div className="absolute inset-0" style={LAYOUT} onClick={tapScreen}>
      {/* lớp tối 15% cho khoảnh khắc tĩnh lặng */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-black"
        initial={{ opacity: 0 }}
        animate={{ opacity: dim ? 0.15 : 0 }}
        transition={{ duration: 1.6, ease: ease.cinema }}
      />

      {/* Lời mời / lời sau khi ước */}
      <div className="safe-px absolute inset-x-0 text-center" style={{ top: "max(14svh, calc(env(safe-area-inset-top) + 64px))" }}>
        <div className="relative mx-auto max-w-[24rem]">
          <SoftFade show={prompt} instant={reduced} as="p" className="font-display text-lead italic text-cream text-balance">
            {c.prompt}
          </SoftFade>
          {c.after && (
            <div className="absolute inset-x-0 top-0">
              <HandwrittenReveal
                text={c.after}
                start={phase === "after"}
                instant={reduced}
                charsPerSecond={30}
                className="font-display text-lead italic text-gold text-balance"
              />
            </div>
          )}
        </div>
      </div>

      {/* Quả cầu tuyết nhỏ */}
      <motion.div
        className="absolute left-1/2"
        style={{
          width: "var(--gw)",
          marginLeft: "calc(var(--gw) / -2)",
          bottom: "var(--foot)",
          rotate: globeRot,
          transformOrigin: "50% 96%",
        }}
      >
        <motion.div
          aria-hidden
          className="pointer-events-none absolute"
          style={{ ...ringBox, scale: ringScale, opacity: ringOpacity }}
        >
          {ring && <BreathRing reduced={reduced} />}
        </motion.div>
        <SnowGlobe
          world={
            <GlobeWorld
              variant="wish"
              snowHandle={snow}
              emberRef={emberRef}
              breathe={tier === "full"}
              innerGlow={innerGlow}
              snowCount={tier === "full" ? 40 : 26}
            />
          }
        />
      </motion.div>

      {/* Sao băng */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {stars.map((s) => (
          <ShootingStar key={s.id} {...s} />
        ))}
      </div>

      <div className="absolute inset-x-0 flex justify-center" style={{ bottom: "max(28px, calc(env(safe-area-inset-bottom) + 16px))" }}>
        <SoftFade show={cta} instant={reduced} duration={1.2}>
          <PrimaryButton onPress={wished} disabled={!cta}>
            {c.cta}
          </PrimaryButton>
        </SoftFade>
      </div>
    </div>
  );
}

/** Hai vòng sáng mảnh "thở" chậm quanh quả cầu (8s/nhịp). */
function BreathRing({ reduced }: { reduced: boolean }) {
  const breath = (delay: number) =>
    reduced
      ? { animate: { opacity: [0.3, 0.75, 0.3] }, transition: { duration: 8, delay, repeat: Infinity, ease: ease.breath } }
      : {
          animate: { opacity: [0.3, 0.75, 0.3], scale: [1, 1.18, 1] },
          transition: { duration: 8, delay, repeat: Infinity, ease: ease.breath },
        };
  return (
    <>
      <motion.span
        className="absolute rounded-full"
        style={{
          inset: "-3%",
          border: "1.5px solid rgba(240,210,150,0.8)",
          boxShadow: "0 0 22px rgba(232,200,135,0.32), inset 0 0 18px rgba(232,200,135,0.14)",
        }}
        initial={{ opacity: 0 }}
        {...breath(0)}
      />
      <motion.span
        className="absolute rounded-full"
        style={{ inset: "-10%", border: "1px solid rgba(232,200,135,0.45)", boxShadow: "0 0 14px rgba(232,200,135,0.12)" }}
        initial={{ opacity: 0 }}
        {...breath(1.2)}
      />
    </>
  );
}
