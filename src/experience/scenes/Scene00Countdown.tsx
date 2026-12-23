"use client";

import {
  animate,
  AnimatePresence,
  motion,
  useMotionValue,
  useTransform,
  type MotionValue,
  type Variants,
} from "motion/react";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent as ReactMouseEvent } from "react";
import { GiftBox } from "@/components/art/GiftBox";
import { Padlock } from "@/components/art/Padlock";
import { SnowGround } from "@/components/art/SnowGround";
import { SoftFade } from "@/components/text/SoftFade";
import { SoundOptIn } from "@/components/ui/SoundOptIn";
import { giftConfig } from "@/config/gift.config";
import { audio, useAudioState } from "@/lib/audio/AudioEngine";
import { cameraTo } from "@/lib/camera/CameraStore";
import { fx } from "@/lib/canvas/fx";
import { msUntilUnlock, openGate, resyncServerTime, secondsUntilUnlock } from "@/lib/countdown/clock";
import { useMotionTier } from "@/lib/device/motionTier";
import { ember, emberVisual } from "@/lib/ember/EmberController";
import { useEmberAnchor } from "@/lib/ember/useEmberAnchor";
import { ease } from "@/lib/motion/tokens";
import { useRafLoop } from "@/lib/motion/useRafLoop";
import { useTimeline } from "@/lib/motion/useTimeline";
import { flash } from "@/lib/scene/flash";
import { SCENE_SPECS, setAtmosphere } from "@/lib/scene/SceneDirector";

/**
 * Scene 00 — The Christmas Countdown (docs/COUNTDOWN.md).
 * Trước giờ mở quà: hộp quà bí mật (giấy burgundy, ruy băng satin vàng, ổ khóa vàng nhỏ, ánh sáng
 * rò qua khe nắp), Đốm Sáng bay chậm quanh hộp, tuyết rơi nhẹ, đồng hồ đếm ngược 4 đơn vị.
 * Đúng giờ: Đốm Sáng chạm ổ khóa → khóa bật mở → ánh sáng lan ra → lời chúc → máy quay chuyển sang S01.
 * Không có ô nhập, không lưu gì. Mọi câu chữ lấy từ `giftConfig.countdown`.
 */

type Phase = "waiting" | "unlocking" | "revealed" | "leaving";

/** Không khí: đêm trăng dịu, key light ấm đặt vào hộp quà, tuyết thưa. */
const ATMO = {
  snowDensity: 0.38,
  snowWarmth: 0.15,
  bokeh: 0.45,
  keyRadius: 0.3,
  keyIntensity: 0.55,
  keyWarmth: 0.9,
  skyWarm: 0.18,
  horizon: 0.2,
  stars: 0.75,
  moon: 0, // tiêu đề căn giữa: mặt trăng sẽ đè lên chữ
  vignette: 0.85,
  letterbox: 0,
};

/** Vị trí ổ khóa trong khung hộp quà vuông (viewBox 400×400 của GiftBox): treo ngang khe nắp, trên ruy băng. */
const LOCK_BOX: CSSProperties = {
  left: "37.5%",
  top: "44.5%",
  width: "10%",
  height: "13%",
};
const LOCK_POINT = { x: 0.425, y: 0.5275 };
const BOX_CENTER = { x: 0.5, y: 0.61 };
const TEASER_SPACE = 42;

/**
 * Lời nhắn khi chạm hộp: hiện bằng opacity + nhích lên 7px, ẩn bằng mờ dần (không đi theo trục X).
 * custom lúc hiện = reduced; lúc ẩn = "swap" (bị câu mới thay: mờ nhanh) | "hide" (tự ẩn: mờ chậm).
 */
const TEASER_MOTION: Variants = {
  enter: (reduced: unknown) => ({ opacity: 0, y: reduced === true ? 0 : 7 }),
  shown: { opacity: 1, y: 0, transition: { duration: 0.5, ease: ease.cinema } },
  leave: (kind: unknown) => ({
    opacity: 0,
    transition: { duration: kind === "swap" ? 0.2 : 0.45, ease: "easeOut" },
  }),
};

/** Quỹ đạo Đốm Sáng quanh hộp (class thuần, ngoài React state). */
class Orbit {
  angle = -Math.PI / 2;
  speed = 0.62;
  setSpeed(v: number) {
    this.speed = v;
  }
  step(dt: number) {
    this.angle += this.speed * dt;
    return { c: Math.cos(this.angle), s: Math.sin(this.angle) };
  }
}

export function Scene00Countdown() {
  const c = giftConfig.countdown;
  const tier = useMotionTier();
  const reduced = tier === "reduced";
  const tl = useTimeline();
  const { supported, on: audioOn } = useAudioState();

  const [remaining, setRemaining] = useState(secondsUntilUnlock);
  const [phase, setPhase] = useState<Phase>("waiting");
  const [teaser, setTeaser] = useState<{ id: number; text: string } | null>(null);
  const [lastTap, setLastTap] = useState(-1e9);
  const [stage, setStage] = useState<{
    w: number;
    top: number;
    slotY: number;
  } | null>(null);
  const [orbit] = useState(() => new Orbit());

  const rootOpacity = useMotionValue(1);
  const boxRot = useMotionValue(0);
  const lockRot = useMotionValue(0);
  const lockOpen = useMotionValue(0);
  const lockDrop = useMotionValue(0);
  const lockGlow = useMotionValue(0.15);
  const leak = useMotionValue(0.25);
  const bloom = useMotionValue(0);
  const secScale = useMotionValue(1);
  const lockY = useTransform(lockDrop, (v) => `${v * 120}%`);
  const lockDropRot = useTransform(lockDrop, [0, 1], [0, 24]);
  const lockOpacity = useTransform(lockDrop, [0, 0.55, 1], [1, 0.9, 0]);
  const glowOpacity = useTransform(leak, (v) => 0.35 + v * 0.65);

  const slotRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<SVGSVGElement>(null);
  const orbitRef = useRef<HTMLSpanElement>(null);
  const lockRef = useRef<HTMLSpanElement>(null);
  const shownRef = useRef(remaining);
  const flewToLock = useRef(false);
  useEmberAnchor("cd-orbit", orbitRef);
  useEmberAnchor("cd-lock", lockRef, { offsetY: -2 });

  const final60 = remaining > 0 && remaining <= 60;
  const final10 = remaining > 0 && remaining <= 10;

  // ── Vào cảnh: máy quay đứng ở vị trí của S01 (không có cú nhảy khi bàn giao), không khí, nhạc
  useEffect(() => {
    cameraTo({ y: 0, zoom: 1, focus: 1 }, { instant: true });
    setAtmosphere(ATMO, { duration: 1.4 });
    audio.setScene(0, 0.32, 1.5);
    ember.reset();
    return () => {
      setAtmosphere({ snowTimeScale: 1 }, { duration: 0.5 });
    };
  }, []);

  // ── Đo chỗ cho hộp quà; đặt key light vào hộp
  useEffect(() => {
    const slot = slotRef.current;
    if (!slot) return;
    const measure = () => {
      const r = slot.getBoundingClientRect();
      const h = Math.max(0, r.height - TEASER_SPACE);
      // phần hộp nhìn thấy chiếm khoảng 0.21 → 0.92 chiều cao khung vuông
      const w = Math.floor(Math.min(r.width * 0.92, 390, h / 0.74));
      if (w <= 0) return;
      const top = Math.round(h - 0.92 * w);
      setStage({ w, top, slotY: r.top });
      setAtmosphere(
        {
          keyX: (r.left + r.width / 2) / window.innerWidth,
          keyY: (r.top + top + BOX_CENTER.y * w) / window.innerHeight,
        },
        { duration: 1.2 },
      );
    };
    const ro = new ResizeObserver(measure);
    ro.observe(slot);
    return () => ro.disconnect();
  }, []);

  // ── 60 giây và 10 giây cuối: ánh sáng tăng dần theo từng giây, không nhấp nháy
  useEffect(() => {
    if (phase !== "waiting" || remaining <= 0) return;
    if (remaining <= 60) {
      const p = 1 - remaining / 60;
      orbit.setSpeed(reduced ? 0 : 0.62 + 0.75 * p);
      const step = remaining <= 10 ? (10 - remaining) / 10 : 0;
      tl.track(
        animate(lockGlow, 0.35 + 0.35 * p + 0.3 * step, {
          duration: 0.6,
          ease: ease.cinema,
        }),
      );
      tl.track(
        animate(leak, 0.45 + 0.3 * p + 0.25 * step, {
          duration: 0.6,
          ease: ease.cinema,
        }),
      );
    }
    if (remaining <= 10) {
      audio.chime("countTick");
      if (!reduced) tl.track(animate(secScale, [1.1, 1.04], { duration: 0.5, ease: ease.cinema }));
    }
  }, [remaining, phase, reduced, orbit, tl, lockGlow, leak, secScale]);

  // vào phút cuối: không gian ấm dần (một lần, kéo dài tới lúc mở khóa)
  const warmed = final60 || phase !== "waiting";
  useEffect(() => {
    if (!warmed) return;
    setAtmosphere(
      {
        skyWarm: 0.42,
        keyIntensity: 0.75,
        keyWarmth: 1,
        snowWarmth: 0.35,
        keyRadius: 0.36,
      },
      { duration: 20 },
    );
  }, [warmed]);

  // 10 giây cuối: Đốm Sáng rời quỹ đạo, bay tới ổ khóa
  const emberAtLock = final10 || phase !== "waiting";
  const toLock = final10 && stage !== null;
  useEffect(() => {
    if (!toLock || flewToLock.current) return;
    flewToLock.current = true;
    void ember.flyTo("cd-lock", { duration: reduced ? 0.6 : 1.6, bend: 0.3 });
    ember.setVisual({ opacity: 1, scale: 0.9, glow: 1.2 }, { duration: 1 });
  }, [toLock, reduced]);

  // ── Đốm Sáng bay chậm quanh hộp (sau hộp thì nhỏ và mờ hơn); reduced: đứng yên cạnh hộp
  useRafLoop(
    (dt) => {
      const el = orbitRef.current;
      if (!el || !stage) return;
      const { c: cx, s: sy } = orbit.step(dt);
      const w = stage.w;
      el.style.transform = `translate(${cx * 0.56 * w}px, ${sy * 0.12 * w}px)`;
      if (!ember.isPlaced()) {
        ember.place("cd-orbit");
        ember.setVisual({ opacity: 1, glow: 1 }, { duration: 1.4 });
        return;
      }
      const front = (sy + 1) / 2; // 1 = phía trước hộp
      emberVisual.scale.set(0.62 + 0.36 * front);
      if (emberVisual.opacity.get() > 0.3) emberVisual.opacity.set(0.5 + 0.5 * front);
    },
    stage !== null && !emberAtLock && phase === "waiting" && !reduced,
  );
  useEffect(() => {
    if (!reduced || !stage || ember.isPlaced()) return;
    ember.place("cd-orbit");
    ember.setVisual({ opacity: 1, scale: 0.8, glow: 0.9 }, { duration: 1 });
  }, [reduced, stage]);

  /** Đồng hồ về 0. `watching` = người xem đang nhìn những giây cuối ⇒ diễn khoảnh khắc mở khóa. */
  function reachZero(watching: boolean) {
    if (!watching) {
      // Không nhìn lúc đến giờ (tab nền, khóa máy): chuyển thẳng sang món quà, không diễn lại.
      setPhase("leaving");
      tl.track(animate(rootOpacity, 0, { duration: 0.6, ease: ease.softIn }));
      setAtmosphere(
        {
          ...SCENE_SPECS.beginning.atmosphere,
          letterbox: 1,
          snowDensity: 0.12,
        },
        { duration: 0.6 },
      );
      ember.setVisual({ opacity: 0 }, { duration: 0.4 });
      tl.schedule(() => {
        ember.reset();
        openGate();
      }, 700);
      return;
    }
    unlock();
  }

  function unlock() {
    setPhase("unlocking");
    setTeaser(null);
    const box = boxRef.current?.getBoundingClientRect();
    const origin = box
      ? { x: box.left + box.width * 0.5, y: box.top + box.height * 0.45 }
      : { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const S = reduced ? 0.6 : 1; // reduced: rút ngắn, chỉ mờ dần

    // 1. Đốm Sáng chạm vào ổ khóa
    void ember.flyTo("cd-lock", { duration: 0.3 });
    ember.setVisual({ opacity: 1, scale: reduced ? 1 : 1.55, glow: 1.5 }, { duration: 0.3 });
    // 2. Ổ khóa bật mở
    tl.schedule(() => {
      audio.chime("unlock");
      tl.track(animate(lockGlow, 1, { duration: 0.4 }));
      tl.track(
        animate(lockOpen, 1, {
          duration: reduced ? 0.01 : 0.55,
          ease: ease.lift,
        }),
      );
    }, 250 * S);
    // 3. Ổ khóa rơi xuống tuyết; ánh sáng vàng lan ra từ hộp; hạt sáng bay lên
    tl.schedule(() => {
      tl.track(
        animate(lockDrop, 1, {
          duration: reduced ? 0.5 : 0.75,
          ease: ease.softIn,
        }),
      );
      ember.setVisual({ scale: 1, glow: 1.2 }, { duration: 0.6 });
      tl.track(animate(leak, 1, { duration: 0.8, ease: ease.cinema }));
      tl.track(
        animate(bloom, [0, 1, 0.55], {
          duration: 2.2,
          times: [0, 0.4, 1],
          ease: "easeOut",
        }),
      );
      if (!reduced) {
        const column = boxRef.current?.querySelector<SVGGElement>('[data-part="column"]');
        if (column) tl.track(animate(column, { opacity: [0, 0.75, 0.45] }, { duration: 2.2, times: [0, 0.35, 1] }));
        fx.rise({
          x: origin.x,
          y: origin.y,
          count: 26,
          spread: (box?.width ?? 200) * 0.32,
          speed: 110,
        });
        flash({ peak: 0.2, inDur: 0.35, hold: 0.1, outDur: 1.4, origin });
      }
      setAtmosphere({ skyWarm: 0.6, keyIntensity: 0.9, snowWarmth: 0.55, horizon: 0.4 }, { duration: 1.6 });
    }, 800 * S);
    // 4. Đồng hồ mờ đi; 5. lời chúc
    tl.schedule(() => setPhase("revealed"), 900 * S);
    // 6. Đốm Sáng bay lên dẫn đường; máy quay đẩy nhẹ vào
    tl.schedule(() => {
      if (!reduced) {
        void ember.flyTo({ x: window.innerWidth / 2, y: window.innerHeight * 0.16 }, { duration: 1.6, bend: 0.25 });
        ember.setVisual({ scale: 0.8 }, { duration: 1.6 });
        cameraTo({ zoom: 1.07 }, { duration: 1.6, ease: ease.dolly });
      }
    }, 2300 * S);
    // 7. Chuyển sang S01: mọi thứ lắng về đêm, máy quay trở về đúng vị trí của S01
    tl.schedule(() => {
      setPhase("leaving");
      tl.track(animate(rootOpacity, 0, { duration: 0.9, ease: ease.softIn }));
      ember.setVisual({ opacity: 0 }, { duration: 0.7 });
      cameraTo({ y: 0, zoom: 1, focus: 1 }, { duration: 1, ease: ease.dolly });
      setAtmosphere(
        {
          ...SCENE_SPECS.beginning.atmosphere,
          letterbox: 1,
          snowDensity: 0.12,
        },
        { duration: 1 },
      );
    }, 4000 * S);
    tl.schedule(() => {
      ember.reset();
      openGate();
    }, 5000 * S);
  }

  // ── Đồng hồ: luôn tính lại từ mốc tuyệt đối, hẹn giờ tới đúng lần đổi số kế tiếp
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let done = false;
    const tick = () => {
      if (done) return;
      const ms = msUntilUnlock();
      const s = Math.max(0, Math.ceil(ms / 1000));
      const prev = shownRef.current;
      shownRef.current = s;
      setRemaining(s);
      if (ms <= 0) {
        done = true;
        // Chỉ diễn khoảnh khắc mở khóa khi người xem đang nhìn những giây cuối.
        const watching = document.visibilityState === "visible" && prev <= 3;
        reachZero(watching);
        return;
      }
      clearTimeout(timer);
      timer = setTimeout(tick, Math.max(20, ms - (s - 1) * 1000 + 15));
    };
    const wake = () => {
      if (done || document.visibilityState !== "visible") return;
      clearTimeout(timer);
      tick();
      void resyncServerTime().then(() => {
        clearTimeout(timer);
        tick();
      });
    };
    const resyncEvery = setInterval(
      () => {
        if (document.visibilityState === "visible") void resyncServerTime(true);
      },
      10 * 60 * 1000,
    );
    timer = setTimeout(tick, Math.max(20, msUntilUnlock() - (secondsUntilUnlock() - 1) * 1000 + 15));
    document.addEventListener("visibilitychange", wake);
    window.addEventListener("focus", wake);
    window.addEventListener("pageshow", wake);
    return () => {
      done = true;
      clearTimeout(timer);
      clearInterval(resyncEvery);
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("focus", wake);
      window.removeEventListener("pageshow", wake);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Chạm vào hộp khi chưa tới giờ: rung nhẹ, ổ khóa đung đưa, vài hạt sáng, một lời nhắn
  const tapGift = (e: ReactMouseEvent<HTMLButtonElement>) => {
    if (phase !== "waiting" || e.timeStamp - lastTap < 350) return;
    setLastTap(e.timeStamp);
    if (!reduced) {
      tl.track(
        animate(boxRot, [0, -2.2, 1.8, -1, 0], {
          duration: 0.55,
          ease: "easeInOut",
        }),
      );
      tl.track(
        animate(lockRot, [0, -16, 11, -6, 2, 0], {
          duration: 0.9,
          ease: "easeOut",
        }),
      );
    }
    tl.track(
      animate(lockGlow, [lockGlow.get(), 0.9, lockGlow.get()], {
        duration: 0.9,
      }),
    );
    const r = lockRef.current?.getBoundingClientRect();
    if (r)
      fx.rise({
        x: r.left,
        y: r.top,
        count: 6,
        spread: 14,
        speed: 60,
        life: 1.6,
      });
    audio.chime("lockedTap");
    const list = c.teasers;
    if (list.length > 0) {
      const last = teaser ? list.indexOf(teaser.text) : -1;
      let i = Math.floor(Math.random() * list.length);
      if (list.length > 1 && i === last) i = (i + 1) % list.length;
      const id = Math.round(e.timeStamp);
      setTeaser({ id, text: list[i]! });
      tl.schedule(() => setTeaser((t) => (t?.id === id ? null : t)), 2800);
    }
  };

  const toggleSound = (v: boolean) => {
    if (v) {
      audio.setScene(0, 0.32, 1.5);
      audio.enable();
    } else {
      audio.disable();
    }
  };

  const showClock = phase === "waiting" || phase === "unlocking";
  const showWords = phase === "revealed" || phase === "leaving";
  const parts = split(remaining);

  return (
    <motion.div className="absolute inset-0 overflow-hidden" style={{ opacity: rootOpacity }} data-countdown>
      {/* Mặt tuyết dưới hộp quà */}
      {stage && (
        <div className="pointer-events-none absolute inset-x-0 top-0" aria-hidden>
          <SnowGround style={{ top: stage.slotY + stage.top + stage.w * 0.86 }} />
        </div>
      )}

      <div
        className="safe-px relative flex h-full flex-col items-center text-center"
        style={{
          paddingTop: "max(calc(env(safe-area-inset-top) + 26px), 5svh)",
          paddingBottom: "max(14px, calc(env(safe-area-inset-bottom) + 8px))",
        }}
      >
        {/* Tiêu đề */}
        <motion.header
          className="w-full max-w-[30rem] shrink-0"
          animate={{ opacity: showWords ? 0 : 1 }}
          transition={{ duration: 0.8, ease: ease.cinema }}
        >
          {c.eyebrow && (
            <SoftFade as="p" delay={0.2} className="caption uppercase tracking-[0.3em] text-gold/80" lang="en">
              {c.eyebrow}
            </SoftFade>
          )}
          <SoftFade
            as="p"
            delay={0.5}
            className="mt-[1.4svh] font-display font-medium italic leading-[1.15] text-cream text-balance"
          >
            <span style={{ fontSize: "clamp(1.45rem, 6.6vw, 2.5rem)" }}>{c.title}</span>
          </SoftFade>
          {c.subtitle && (
            <SoftFade as="p" delay={0.9} className="mt-[0.8svh] text-cream-dim text-balance">
              <span style={{ fontSize: "clamp(0.9rem, 3.9vw, 1.1rem)" }}>{c.subtitle}</span>
            </SoftFade>
          )}
        </motion.header>

        {/* Hộp quà bí mật */}
        <div ref={slotRef} className="relative min-h-0 w-full flex-1">
          {/* luôn render (ẩn tới khi đo xong) để mỏ neo của Đốm Sáng được đăng ký ngay khi vào cảnh */}
          <div
            className="absolute left-1/2"
            style={{
              width: stage?.w ?? 0,
              height: stage?.w ?? 0,
              marginLeft: -(stage?.w ?? 0) / 2,
              top: stage?.top ?? 0,
              visibility: stage ? "visible" : "hidden",
            }}
          >
            {/* quầng sáng ấm phía sau hộp */}
            <motion.div
              aria-hidden
              className="pointer-events-none absolute"
              style={{
                left: "-30%",
                top: "-10%",
                width: "160%",
                height: "130%",
                opacity: glowOpacity,
                background:
                  "radial-gradient(closest-side, rgba(255,205,130,0.22), rgba(255,205,130,0.07) 55%, rgba(255,205,130,0) 100%)",
              }}
            />
            {/* ánh sáng vàng lan tỏa lúc mở khóa (giới hạn độ sáng) */}
            <motion.div
              aria-hidden
              className="pointer-events-none absolute"
              style={{
                left: "-70%",
                top: "-55%",
                width: "240%",
                height: "220%",
                opacity: bloom,
                background:
                  "radial-gradient(closest-side, rgba(255,222,160,0.42), rgba(255,200,120,0.14) 45%, rgba(255,200,120,0) 100%)",
              }}
            />

            <motion.button
              type="button"
              onClick={tapGift}
              aria-label={c.giftLabel}
              disabled={phase !== "waiting"}
              className="no-callout absolute inset-0 block cursor-pointer rounded-[28px] outline-offset-8"
              style={{ rotate: boxRot, transformOrigin: "50% 90%" }}
            >
              <div className={reduced || phase !== "waiting" ? "" : "gift-breath"}>
                <GiftBox ref={boxRef} tone="burgundy" anchors={{}} idle className="block h-auto w-full" />
              </div>
              {/* ánh sáng rò qua khe nắp, mạnh dần về cuối */}
              <svg
                viewBox="0 0 400 400"
                className="pointer-events-none absolute inset-0 h-full w-full"
                style={{ overflow: "visible" }}
                aria-hidden
              >
                <defs>
                  <radialGradient id="cd-leak">
                    <stop offset="0" stopColor="#FFE3A6" stopOpacity="0.75" />
                    <stop offset="0.5" stopColor="#F6B868" stopOpacity="0.22" />
                    <stop offset="1" stopColor="#F6B868" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <motion.ellipse cx="205" cy="198" rx="165" ry="26" fill="url(#cd-leak)" style={{ opacity: leak }} />
              </svg>
              {/* ổ khóa */}
              <motion.span
                className="pointer-events-none absolute block"
                style={{
                  ...LOCK_BOX,
                  rotate: lockRot,
                  y: lockY,
                  opacity: lockOpacity,
                  transformOrigin: "50% 12%",
                }}
              >
                <motion.span className="absolute inset-0 block" style={{ rotate: lockDropRot }}>
                  <Padlock open={lockOpen} glow={lockGlow} />
                </motion.span>
              </motion.span>
            </motion.button>

            {/* mỏ neo cho Đốm Sáng: ổ khóa và quỹ đạo */}
            <span
              ref={lockRef}
              aria-hidden
              className="pointer-events-none absolute block h-1 w-1"
              style={{
                left: `${LOCK_POINT.x * 100}%`,
                top: `${LOCK_POINT.y * 100}%`,
              }}
            />
            <span
              aria-hidden
              className="pointer-events-none absolute block h-1 w-1"
              style={{
                left: `${BOX_CENTER.x * 100}%`,
                top: `${BOX_CENTER.y * 100}%`,
              }}
            >
              <span
                ref={orbitRef}
                className="absolute left-0 top-0 block h-1 w-1"
                style={{ transform: "translate(0px, -12px)" }}
              />
            </span>
          </div>

          {/* lời nhắn khi chạm hộp.
              Khung cố định dạng grid: mọi lời nhắn (kể cả câu cũ đang mờ đi) nằm chồng trong CÙNG một ô,
              mỗi câu rộng 100% và căn giữa chữ ⇒ không bao giờ xếp cạnh nhau rồi trượt về giữa,
              không phụ thuộc độ dài câu, không đẩy các phần bên dưới. Chỉ animate opacity và y.
              mode="wait": câu cũ mờ hẳn rồi câu mới mới hiện ⇒ không có khung hình hai câu chồng nhau.
              Câu bị thay thì mờ nhanh; câu tự ẩn thì mờ chậm (`custom`). */}
          <div
            className="pointer-events-none absolute -inset-x-3 bottom-0 grid grid-cols-1 grid-rows-1 items-center justify-items-stretch"
            style={{ height: TEASER_SPACE }}
            aria-live="polite"
          >
            <AnimatePresence initial={false} mode="wait" custom={teaser ? "swap" : "hide"}>
              {teaser && (
                <motion.p
                  key={teaser.id}
                  className="col-start-1 row-start-1 w-full px-2 text-center font-display text-[clamp(0.95rem,4.2vw,1.1rem)] italic leading-tight text-cream text-balance [text-shadow:0_1px_8px_rgba(4,11,21,0.9)]"
                  variants={TEASER_MOTION}
                  custom={reduced}
                  initial="enter"
                  animate="shown"
                  exit="leave"
                >
                  {teaser.text}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Đồng hồ + lời nhắn (cùng một chỗ: lời chúc mở quà thay thế đồng hồ) */}
        <div className="relative w-full max-w-[26rem] shrink-0">
          <motion.div
            animate={{
              opacity: showClock ? 1 : 0,
              scale: showClock || reduced ? 1 : 0.96,
            }}
            transition={{ duration: 0.8, ease: ease.cinema }}
            aria-hidden={!showClock}
          >
            <SoftFade as="div" delay={1.1}>
              <div
                role="timer"
                aria-label={`${parts.d} ${c.units.days} ${parts.h} ${c.units.hours} ${parts.m} ${c.units.minutes} ${parts.s} ${c.units.seconds}`}
                className="mt-[1.2svh] flex justify-center gap-[clamp(6px,2.4vw,12px)]"
              >
                <ClockUnit value={parts.d} label={c.units.days} reduced={reduced} />
                <ClockUnit value={parts.h} label={c.units.hours} reduced={reduced} />
                <ClockUnit value={parts.m} label={c.units.minutes} reduced={reduced} />
                <ClockUnit
                  value={parts.s}
                  label={c.units.seconds}
                  reduced={reduced}
                  emphasis={final10}
                  scale={secScale}
                />
              </div>
              {c.secret && (
                <p className="caption mt-[1.4svh] uppercase tracking-[0.22em] text-cream-faint">{c.secret}</p>
              )}
            </SoftFade>
          </motion.div>

          {/* lời chúc lúc mở khóa */}
          <div
            className="pointer-events-none absolute inset-x-0 top-0 flex flex-col items-center justify-center"
            style={{ bottom: 0 }}
          >
            <SoftFade
              as="p"
              show={showWords}
              delay={0.2}
              duration={1.1}
              className="font-display font-medium italic leading-[1.1] text-gold text-balance"
            >
              <span style={{ fontSize: "clamp(1.7rem, 7.6vw, 2.8rem)" }}>{c.unlockedTitle}</span>
            </SoftFade>
            {c.unlockedLine && (
              <SoftFade as="p" show={showWords} delay={0.7} duration={1.1} className="mt-2 text-cream-dim text-balance">
                <span style={{ fontSize: "clamp(0.95rem, 4vw, 1.15rem)" }}>{c.unlockedLine}</span>
              </SoftFade>
            )}
          </div>
        </div>

        {/* Hẹn và ngày giờ + công tắc nhạc */}
        <motion.footer
          className="w-full max-w-[30rem] shrink-0"
          animate={{ opacity: showWords ? 0 : 1 }}
          transition={{ duration: 0.8, ease: ease.cinema }}
        >
          {c.note && (
            <SoftFade as="p" delay={1.4} className="mt-[1.6svh] font-script leading-tight text-cream text-balance">
              <span style={{ fontSize: "clamp(1.2rem, 5.2vw, 1.6rem)" }}>{c.note}</span>
            </SoftFade>
          )}
          {c.dateLabel && (
            <SoftFade as="p" delay={1.6} className="caption mt-[0.6svh] tracking-[0.24em] text-gold/75 lining">
              {c.dateLabel}
            </SoftFade>
          )}
          {supported && (
            <SoftFade as="div" delay={2} className="mt-[0.6svh] flex justify-center">
              <SoundOptIn label={giftConfig.intro.soundOptIn} checked={audioOn} onChange={toggleSound} />
            </SoftFade>
          )}
        </motion.footer>
      </div>
    </motion.div>
  );
}

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function split(total: number) {
  const t = Math.max(0, Math.floor(total));
  return {
    d: pad(Math.floor(t / 86400)),
    h: pad(Math.floor((t % 86400) / 3600)),
    m: pad(Math.floor((t % 3600) / 60)),
    s: pad(t % 60),
  };
}

/** Một ô thời gian: nền midnight navy, viền vàng mảnh, chữ số champagne có độ rộng cố định. */
function ClockUnit({
  value,
  label,
  reduced,
  emphasis = false,
  scale,
}: {
  value: string;
  label: string;
  reduced: boolean;
  emphasis?: boolean;
  scale?: MotionValue<number>;
}) {
  return (
    <div
      className={`relative flex min-w-0 flex-1 basis-0 flex-col items-center rounded-[14px] border px-1 pb-[7px] pt-[6px] transition-colors duration-700 ${
        emphasis ? "border-gold/65" : "border-gold/28"
      }`}
      style={{
        maxWidth: 88,
        background: "linear-gradient(180deg, rgba(14,30,52,0.82), rgba(6,16,30,0.86))",
        boxShadow: "inset 0 1px 0 rgba(242,221,170,0.12), 0 8px 22px rgba(2,6,14,0.45)",
      }}
    >
      <motion.span
        className={`flex font-display font-semibold leading-none tabular-nums lining ${emphasis ? "text-[#FFF1CF]" : "text-[#F2DDAA]"}`}
        style={{ fontSize: "clamp(1.75rem, 8.6vw, 2.75rem)", scale }}
      >
        {value.split("").map((ch, i) => (
          <Digit key={`${value.length}-${i}`} ch={ch} reduced={reduced} />
        ))}
      </motion.span>
      <span className="mt-[3px] text-[10px] uppercase tracking-[0.16em] text-cream-faint">{label}</span>
    </div>
  );
}

/** Một chữ số trong khung cố định; số mới trượt xuống chỗ số cũ (reduced: chỉ mờ chéo). */
function Digit({ ch, reduced }: { ch: string; reduced: boolean }) {
  return (
    <span
      className="relative inline-block overflow-hidden"
      style={{
        width: "0.56em",
        height: "1.12em",
        WebkitMaskImage: "linear-gradient(180deg, transparent 0%, #000 18%, #000 82%, transparent 100%)",
        maskImage: "linear-gradient(180deg, transparent 0%, #000 18%, #000 82%, transparent 100%)",
      }}
    >
      <AnimatePresence initial={false}>
        <motion.span
          key={ch}
          className="absolute inset-0 flex items-center justify-center"
          initial={reduced ? { opacity: 0 } : { y: "-55%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          exit={reduced ? { opacity: 0 } : { y: "55%", opacity: 0 }}
          transition={{ duration: reduced ? 0.3 : 0.5, ease: ease.cinema }}
        >
          {ch}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
