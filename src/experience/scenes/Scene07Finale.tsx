"use client";

import { RotateCcw } from "lucide-react";
import { animate, motion, useMotionValue, useSpring, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { GlobeWorld } from "@/components/art/GlobeWorld";
import { ShootingStar } from "@/components/art/ShootingStar";
import { GLOBE_VB, SnowGlobe, SPHERE_CENTER, type GlobeSnowHandle } from "@/components/art/SnowGlobe";
import { HandwrittenReveal } from "@/components/text/HandwrittenReveal";
import { SoftFade } from "@/components/text/SoftFade";
import { giftConfig } from "@/config/gift.config";
import { audio } from "@/lib/audio/AudioEngine";
import { useMotionTier } from "@/lib/device/motionTier";
import { ember } from "@/lib/ember/EmberController";
import { useEmberAnchor } from "@/lib/ember/useEmberAnchor";
import { ease } from "@/lib/motion/tokens";
import { useTimeline } from "@/lib/motion/useTimeline";
import { setAtmosphere } from "@/lib/scene/SceneDirector";
import { useExperience } from "../ExperienceProvider";
import type { SceneProps } from "./types";

/**
 * Scene 07 — The Final Moment "Keepsake" (STORYBOARD.md S07, ANIMATION_SPEC.md §6.6).
 * Máy quay bắt đầu bên trong cảnh quen thuộc (cây đã thắp, quà đã mở) rồi lùi ra:
 * tất cả nằm trong một quả cầu tuyết. Chạm để lắc. "Mở lại món quà" đưa về S01, giữ lựa chọn nhạc.
 */

const GLOBE_ASPECT = GLOBE_VB.h / GLOBE_VB.w;
/** Tâm cây trong khung quả cầu (gốc của cú kéo máy quay). */
const ORIGIN = { x: 0.5, y: 0.36 };
/**
 * Khoảng chừa dưới quả cầu cho gợi ý "chạm để lắc" (P8: 22 → 4px). Gợi ý nằm đè lên bóng đổ của đế,
 * nên không phải giữ một dòng trống, quả cầu được thêm chỗ (320×568: 167 → ~200px).
 */
const HINT_SPACE = 4;

/** Tỷ lệ "cận cảnh" nhỏ nhất (≥ 2.6) để hình cầu phủ kín màn hình, quanh gốc là tâm cây. */
function coverScale(slot: DOMRect, w: number, availH: number) {
  const h = w * GLOBE_ASPECT;
  const left = slot.left + (slot.width - w) / 2;
  const top = slot.top + (availH - h) / 2;
  const o = { x: left + ORIGIN.x * w, y: top + ORIGIN.y * h };
  const cx = left + SPHERE_CENTER.x * w;
  const cy = top + SPHERE_CENTER.y * h;
  const r = SPHERE_CENTER.r * w;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const corners = [
    [0, 0],
    [vw, 0],
    [0, vh],
    [vw, vh],
  ];
  for (let s = 2.6; s < 7; s += 0.1) {
    const sx = o.x + s * (cx - o.x);
    const sy = o.y + s * (cy - o.y);
    if (corners.every(([x, y]) => Math.hypot(x - sx, y - sy) <= s * r * 0.97)) return s;
  }
  return 7;
}

type Star = { id: number; x: number; y: number; angle: number; length: number; distance: number; duration: number };

export function Scene07Finale(_props: SceneProps) {
  void _props;
  const c = giftConfig.finale;
  const year = String(giftConfig.year);
  const tier = useMotionTier();
  const reduced = tier === "reduced";
  const tl = useTimeline();
  const { restart } = useExperience();

  const [gw, setGw] = useState(0);
  const [slotH, setSlotH] = useState(0);
  const [titleOn, setTitleOn] = useState(false);
  const [yearOn, setYearOn] = useState(false);
  const [dedication, setDedication] = useState(false);
  const [message, setMessage] = useState(false);
  const [credit, setCredit] = useState(false);
  const [replay, setReplay] = useState(false);
  const [hint, setHint] = useState(false);
  const [live, setLive] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [lastShake, setLastShake] = useState(-1e9);
  const [stars, setStars] = useState<Star[]>([]);

  const rigScale = useMotionValue(1);
  const glassOpacity = useMotionValue(reduced ? 1 : 0);
  const baseOpacity = useMotionValue(reduced ? 1 : 0);
  const bulbs = useMotionValue(reduced ? 1 : 0.25);
  const streak = useMotionValue(0);
  const streakX = useMotionValue(-0.6);
  const streakLeft = useTransform(streakX, (v) => `${v * 100}%`);
  const shakeRot = useMotionValue(0);
  const tilt = useSpring(0, { stiffness: 40, damping: 16 });
  const titleSweep = useMotionValue(-0.4);
  const yearSweep = useMotionValue(-0.4);

  const slotRef = useRef<HTMLDivElement>(null);
  const emberRef = useRef<HTMLSpanElement>(null);
  const snow = useRef<GlobeSnowHandle | null>(null);
  const started = useRef(false);
  useEmberAnchor("globe-ember", emberRef);

  function begin() {
    if (reduced) {
      glassOpacity.jump(1);
      baseOpacity.jump(1);
      bulbs.jump(1);
      tl.schedule(() => {
        setTitleOn(true);
        setYearOn(true);
        ember.place("globe-ember");
        ember.setVisual({ opacity: 1, scale: 0.6, glow: 0.85 }, { duration: 1 });
      }, 200);
      tl.schedule(() => setDedication(true), 900);
      tl.schedule(() => setMessage(true), 1500);
      tl.schedule(() => setCredit(true), 2100);
      tl.schedule(() => {
        setReplay(true);
        setLive(true);
      }, 2500);
      tl.schedule(() => setHint(true), 2900);
      tl.schedule(() => setHint(false), 8900);
      return;
    }
    // 0.0: đuôi sao băng quét ngang để lại dải sáng ấm
    tl.track(animate(streakX, [-0.6, 1.1], { duration: 0.9, ease: ease.softIn }));
    tl.track(animate(streak, [0, 0.35, 0], { duration: 1.2, times: [0, 0.35, 1], ease: "easeOut" }));
    // 0.3: đèn bật lại một lượt; tuyết trong cầu xoáy
    tl.schedule(() => {
      tl.track(animate(bulbs, 1, { duration: 0.7, ease: ease.cinema }));
      snow.current?.shake(0.45);
    }, 300);
    // 0.8 → 3.8: kéo máy quay ra
    tl.schedule(() => tl.track(animate(rigScale, 1, { duration: 3, ease: ease.dolly })), 800);
    tl.schedule(() => tl.track(animate(glassOpacity, 1, { duration: 1.4, ease: ease.cinema })), 1600);
    tl.schedule(() => tl.track(animate(baseOpacity, 1, { duration: 1.3, ease: ease.cinema })), 1900);
    tl.schedule(() => setTitleOn(true), 3000);
    tl.schedule(() => setYearOn(true), 3600);
    tl.schedule(() => {
      ember.place("globe-ember");
      ember.setVisual({ opacity: 1, scale: 0.6, glow: 0.85 }, { duration: 1.4 });
    }, 3700);
    tl.schedule(() => setLive(true), 3800);
    tl.schedule(() => tl.track(animate(yearSweep, [-0.4, 1], { duration: 1.3, ease: ease.softIn })), 4800);
    tl.schedule(
      () => tl.track(animate(titleSweep, [-0.4, 1], { duration: 1.5, ease: ease.softIn, repeat: Infinity, repeatDelay: 5.5 })),
      5600,
    );
    tl.schedule(() => setDedication(true), 4400);
    tl.schedule(() => setMessage(true), 5400);
    tl.schedule(() => setCredit(true), 6400);
    tl.schedule(() => setReplay(true), 6900);
    tl.schedule(() => setHint(true), 7400);
    tl.schedule(() => setHint(false), 13400);
    // Sao băng định kỳ
    const every = tier === "full" ? [10000, 16000] : [20000, 20000];
    const shoot = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const id = Math.floor(Math.random() * 1e9);
      const len = Math.min(150, w * 0.36);
      setStars((list) => [
        ...list.slice(-2),
        { id, x: w * (0.45 + Math.random() * 0.5), y: h * (0.04 + Math.random() * 0.14), angle: 148 + Math.random() * 12, length: len, distance: w * 0.42, duration: 1.1 },
      ]);
      tl.schedule(shoot, every[0] + Math.random() * (every[1] - every[0]));
    };
    tl.schedule(shoot, 9000);
  }

  // ── Đo chỗ cho quả cầu; lần đo đầu tính tỷ lệ "cận cảnh" để hình cầu phủ kín màn hình
  useEffect(() => {
    const slot = slotRef.current;
    if (!slot) return;
    const measure = () => {
      const r = slot.getBoundingClientRect();
      const availH = Math.max(0, r.height - HINT_SPACE);
      const w = Math.floor(Math.min(r.width * 0.9, 440, availH / GLOBE_ASPECT));
      if (w <= 0) return;
      if (!started.current) {
        started.current = true;
        if (!reduced) rigScale.jump(coverScale(r, w, availH));
        begin();
      }
      setGw(w);
      setSlotH(r.height);
    };
    const ro = new ResizeObserver(measure);
    ro.observe(slot);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Dọn tốc độ tuyết toàn cảnh nếu còn sót từ S06
  useEffect(() => {
    setAtmosphere({ snowTimeScale: 1 }, { duration: 1 });
  }, []);

  const shake = (stamp: number) => {
    if (!live || stamp - lastShake < 600) return;
    setLastShake(stamp);
    if (!reduced) {
      tl.track(animate(shakeRot, [0, -5, 4, -2, 0], { duration: 0.8, ease: "easeInOut" }));
      snow.current?.shake(1);
    }
    ember.nod();
    audio.chime("globe");
  };

  const onPointerMove = (e: ReactPointerEvent) => {
    if (e.pointerType !== "mouse" || reduced || !live) return;
    tilt.set(((e.clientX / window.innerWidth) - 0.5) * 6);
  };

  const doReplay = () => {
    if (leaving) return;
    setLeaving(true);
    ember.setVisual({ opacity: 0 }, { duration: 0.5 });
    setAtmosphere({ letterbox: 1 }, { duration: 0.9 });
    restart();
  };

  const gh = gw * GLOBE_ASPECT;

  return (
    <div className="absolute inset-0 flex flex-col items-center" onPointerMove={onPointerMove}>
      {/* sao băng định kỳ */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {stars.map((s) => (
          <ShootingStar key={s.id} {...s} thickness={1.2} head={3.2} />
        ))}
      </div>

      {/* Tiêu đề */}
      <header
        className="safe-px relative z-10 w-full shrink-0 text-center"
        style={{ paddingTop: "max(calc(env(safe-area-inset-top) + 34px), 6svh)" }}
      >
        <h1
          className="glow-text font-display font-medium italic leading-[1.05] text-gold"
          // cỡ chữ không vượt bề ngang còn lại khi chừa chỗ hai bên cho nút nhạc (~64px mỗi bên)
          style={{ fontSize: "clamp(1.75rem, min(9.6vw, calc((100vw - 132px) / 6.6)), 4.25rem)" }}
          aria-label={`${c.title} ${year}`}
        >
          <Shimmer sweep={titleSweep} light="#FFF2D2">
            {c.title.split(" ").map((word, i) => (
              <MaskRise key={i} show={titleOn} delay={i * 0.16} instant={reduced}>
                {word}
                {i < c.title.split(" ").length - 1 ? " " : ""}
              </MaskRise>
            ))}
          </Shimmer>
        </h1>
        <p
          aria-hidden
          className="mt-[0.12em] font-display font-medium leading-none tracking-[0.08em]"
          style={{ fontSize: "clamp(2.4rem, 12.5vw, 5.25rem)", color: "transparent", WebkitTextStroke: "1px rgba(232,200,135,0.9)" }}
        >
          <Shimmer sweep={yearSweep} light="#F4DDA8" fill>
            {year.split("").map((d, i) => (
              <MaskRise key={i} show={yearOn} delay={i * 0.12} instant={reduced}>
                {d}
              </MaskRise>
            ))}
          </Shimmer>
        </p>
      </header>

      {/* Quả cầu */}
      <div ref={slotRef} className="relative min-h-0 w-full flex-1">
        <div
          className="absolute left-1/2 top-0"
          style={{ width: gw, height: gh, marginLeft: -gw / 2, marginTop: Math.max(0, (slotH - HINT_SPACE - gh) / 2), visibility: gw > 0 ? "visible" : "hidden" }}
        >
          {/* luôn render (kể cả trước lần đo đầu) để mỏ neo của Đốm Sáng được đăng ký ngay khi vào cảnh */}
          <motion.div
              className="absolute inset-0"
              style={{ scale: rigScale, transformOrigin: `${ORIGIN.x * 100}% ${ORIGIN.y * 100}%`, willChange: "transform" }}
            >
              <motion.div className="absolute inset-0" style={{ rotate: tilt, transformOrigin: "50% 96%" }}>
                <motion.button
                  type="button"
                  aria-label={c.globeHint}
                  onClick={(e) => shake(e.timeStamp)}
                  className="no-callout absolute inset-0 block cursor-pointer"
                  style={{ rotate: shakeRot, transformOrigin: "50% 96%" }}
                >
                  <SnowGlobe
                    className="w-full"
                    glassOpacity={glassOpacity}
                    baseOpacity={baseOpacity}
                    world={
                      <GlobeWorld
                        variant="finale"
                        snowHandle={snow}
                        emberRef={emberRef}
                        breathe={tier === "full"}
                        bulbsOpacity={bulbs}
                        snowCount={tier === "full" ? 55 : 34}
                      />
                    }
                  />
                </motion.button>
              </motion.div>
            </motion.div>
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex h-[18px] items-end justify-center">
          <SoftFade show={hint} instant={reduced} as="p" className="hint text-[0.9375rem] leading-none text-cream-dim">
            {c.globeHint}
          </SoftFade>
        </div>
      </div>

      {/* Lời kết */}
      <footer
        className="safe-px relative z-10 w-full max-w-[30rem] shrink-0 text-center"
        style={{ paddingBottom: "max(18px, calc(env(safe-area-inset-bottom) + 10px))" }}
      >
        {c.dedication && (
          <HandwrittenReveal
            text={c.dedication}
            start={dedication}
            instant={reduced}
            charsPerSecond={22}
            className="mt-2 font-script text-lead text-cream"
          />
        )}
        {c.message && (
          <SoftFade show={message} instant={reduced} as="p" className="mx-auto mt-1.5 max-w-[34ch] text-body text-cream-dim text-pretty max-[360px]:text-[15px]">
            {c.message}
          </SoftFade>
        )}
        {c.credit && (
          <SoftFade show={credit} instant={reduced} as="p" className="caption mt-2.5 uppercase tracking-[0.14em] text-cream-faint text-balance">
            {c.credit}
          </SoftFade>
        )}
        <SoftFade show={replay} instant={reduced} className="mt-2">
          <button
            type="button"
            onClick={doReplay}
            disabled={!replay || leaving}
            className="no-callout inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-[14px] tracking-[0.02em] text-cream-dim transition-colors duration-200 hover:text-cream active:text-gold"
          >
            <RotateCcw aria-hidden className="h-[15px] w-[15px] text-gold" strokeWidth={1.6} />
            {c.replay}
          </button>
        </SoftFade>
      </footer>

      {/* dải sáng ấm của đuôi sao băng, quét ngang lúc vào cảnh */}
      {!reduced && (
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-x-0"
          style={{ top: "24%", height: "26%", opacity: streak }}
        >
          <motion.div
            className="absolute inset-y-0 w-[90%]"
            style={{
              left: streakLeft,
              background: "radial-gradient(closest-side, rgba(255,214,150,0.55), rgba(255,214,150,0))",
            }}
          />
        </motion.div>
      )}
    </div>
  );
}

/** Từng từ/chữ số trồi lên từ dưới mép (kiểu chữ trong poster phim). */
function MaskRise({ show, delay, instant, children }: { show: boolean; delay: number; instant: boolean; children: ReactNode }) {
  return (
    <span className="inline-block overflow-hidden whitespace-pre pb-[0.08em] align-bottom" style={{ marginBottom: "-0.08em" }}>
      <motion.span
        className="inline-block"
        initial={instant ? { opacity: 0 } : { y: "105%" }}
        animate={show ? (instant ? { opacity: 1 } : { y: "0%" }) : undefined}
        transition={{ duration: instant ? 0.6 : 0.8, delay: instant ? 0 : delay, ease: ease.cinema }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/**
 * Vệt sáng chạy qua chữ chỉ bằng transform: một "cửa sổ" hẹp (mask mềm tĩnh) trượt qua,
 * bên trong là bản sao chữ màu sáng dịch ngược lại để luôn trùng khít chữ gốc.
 */
function Shimmer({ sweep, light, fill = false, children }: { sweep: MotionValue<number>; light: string; fill?: boolean; children: ReactNode }) {
  const W = 0.34;
  const winX = useTransform(sweep, (p) => `${(p / W) * 100}%`);
  const innerX = useTransform(sweep, (p) => `${-p * 100}%`);
  return (
    <span className="relative inline-block">
      {children}
      <motion.span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 overflow-hidden"
        style={{
          width: `${W * 100}%`,
          x: winX,
          maskImage: "linear-gradient(90deg, transparent, #000 45%, #000 55%, transparent)",
          WebkitMaskImage: "linear-gradient(90deg, transparent, #000 45%, #000 55%, transparent)",
        }}
      >
        <motion.span
          className="absolute inset-y-0 left-0 whitespace-nowrap"
          style={{
            width: `${100 / W}%`,
            x: innerX,
            color: light,
            WebkitTextStroke: fill ? "0px transparent" : undefined,
          }}
        >
          {children}
        </motion.span>
      </motion.span>
    </span>
  );
}
