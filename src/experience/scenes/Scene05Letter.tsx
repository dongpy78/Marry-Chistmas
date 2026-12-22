"use client";

import { animate, motion, useMotionValue, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import {
  Crease,
  DECKLE,
  EnvelopeBack,
  EnvelopeFlapFront,
  EnvelopeFlapInner,
  EnvelopePocket,
  FLAP_TIP_Y,
  PaperFibres,
  SIGNATURE_TAIL,
  WaxSeal,
  paperBackground,
} from "@/components/art/Envelope";
import { HandwrittenReveal } from "@/components/text/HandwrittenReveal";
import { SoftFade } from "@/components/text/SoftFade";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { TapRipple } from "@/components/ui/TapHint";
import { giftConfig } from "@/config/gift.config";
import { audio } from "@/lib/audio/AudioEngine";
import { fx } from "@/lib/canvas/fx";
import { useMotionTier } from "@/lib/device/motionTier";
import { ember } from "@/lib/ember/EmberController";
import { useEmberAnchor } from "@/lib/ember/useEmberAnchor";
import { ease } from "@/lib/motion/tokens";
import { useTimeline } from "@/lib/motion/useTimeline";
import { useExperience } from "../ExperienceProvider";
import type { SceneProps } from "./types";

/**
 * Scene 05 — A Letter for You (STORYBOARD.md S05, ANIMATION_SPEC.md §6.4).
 * Đốm Sáng rơi xuống, lặn vào con dấu sáp → chạm: con dấu nhấc ra nguyên vẹn → nắp lật lộ lớp lót →
 * thư (gấp ba) trượt lên → phong bì lui xuống → thư mở từng nếp → con dấu dán vào góc thư như con tem →
 * chữ hiện từng đoạn → chữ ký "Anh" có nét gạch đuôi → nút "Em đọc xong rồi".
 *
 * Chữ thân thư dùng Cormorant (dễ đọc), chỉ lời chào, dòng kết và chữ ký dùng nét viết tay.
 * Mọi chuyển động 3D chỉ là rotateX trên từng phần tử riêng (không lồng preserve-3d) cho Safari ổn định.
 */

const LAYOUT = {
  "--top": "max(64px, calc(env(safe-area-inset-top) + 56px))",
  "--foot": "calc(max(28px, calc(env(safe-area-inset-bottom) + 16px)) + 52px + 20px)",
  "--lw": "min(86vw, 440px)",
  "--lh": "min(calc(100svh - var(--top) - var(--foot)), 660px, calc(var(--lw) * 1.75))",
  "--ltop": "calc(var(--top) + (100svh - var(--top) - var(--foot) - var(--lh)) / 2)",
  "--cy": "calc(var(--ltop) + var(--lh) / 2)",
  "--ew": "min(92vw, 470px)",
  "--eh": "calc(var(--ew) * 0.62)",
  "--seal": "calc(var(--ew) * 0.2)",
} as Record<string, string>;

const ENV_BOX: CSSProperties = {
  left: "50%",
  width: "var(--ew)",
  height: "var(--eh)",
  marginLeft: "calc(var(--ew) / -2)",
  top: "calc(var(--cy) - var(--eh) / 2)",
};
const LETTER_BOX: CSSProperties = {
  left: "50%",
  width: "var(--lw)",
  height: "var(--lh)",
  marginLeft: "calc(var(--lw) / -2)",
  top: "var(--ltop)",
};
const STAMP_SCALE = 0.62;
/**
 * Nhịp viết thư (P8): toàn bộ chữ hiện trong khoảng 7s thay vì ~10.5s.
 * Thân thư vẫn chậm hơn tốc độ đọc nên người đọc luôn đi sau ngòi bút; chữ ký giữ nhịp chậm.
 */
const WRITE = { bodyCps: 75, scriptCps: 40, minLine: 0.32, gap: 280, lastGap: 400, ctaAfterSign: 1000 } as const;
const STAMP_ROT = -8;
const TILT = -3;

type Phase = "sealed" | "opening" | "open" | "closing";

export function Scene05Letter({ onComplete }: SceneProps) {
  const c = giftConfig.letter;
  const tier = useMotionTier();
  const reduced = tier === "reduced";
  const tl = useTimeline();
  const { dispatch } = useExperience();
  const paragraphs = c.paragraphs;
  const n = paragraphs.length;

  const [phase, setPhase] = useState<Phase>("sealed");
  const [hint, setHint] = useState(false);
  const [unfolded, setUnfolded] = useState(false);
  const [stamped, setStamped] = useState(false);
  const [stampGone, setStampGone] = useState(false);
  const [writing, setWriting] = useState(-1);
  const [instant, setInstant] = useState(false);
  const [signed, setSigned] = useState(false);
  const [cta, setCta] = useState(false);
  /** Vị trí cuộn của thư lúc gấp lại, để chữ trên các tấm gấp khớp đúng chỗ đang đọc. */
  const [foldScroll, setFoldScroll] = useState(0);

  // ── MotionValue của từng bộ phận
  const tilt = useMotionValue(TILT);
  const envY = useMotionValue(0);
  const envOpacity = useMotionValue(1);
  const flap = useMotionValue(0);
  const letterY = useMotionValue(0);
  const letterRot = useMotionValue(TILT);
  const letterOpacity = useMotionValue(1);
  const letterScale = useMotionValue(1);
  const topFold = useMotionValue(-180);
  const bottomFold = useMotionValue(180);
  const contentOpacity = useMotionValue(1);
  const sealX = useMotionValue(0);
  const sealY = useMotionValue(0);
  const sealRot = useMotionValue(0);
  const sealScale = useMotionValue(1);
  const sealOpacity = useMotionValue(1);
  const sealLift = useMotionValue(0); // 0 nằm trên giấy, 1 đã nhấc lên
  const sealGlow = useMotionValue(0);

  const flapFrontOpacity = useTransform(flap, (v) => (v < 90 ? 1 : 0));
  const flapBackOpacity = useTransform(flap, (v) => (v < 90 ? 0 : 1));
  const flapBulge = useTransform(flap, [0, 90, 180], [1, 1.04, 1]);
  const shadowY = useTransform(sealLift, [0, 1], [2, 14]);
  const shadowScale = useTransform(sealLift, [0, 1], [1, 1.3]);
  const shadowOpacity = useTransform(sealLift, [0, 1], [0.55, 0.22]);

  const sealRef = useRef<HTMLDivElement>(null);
  const sealAnchorRef = useRef<HTMLSpanElement>(null);
  const stampAnchorRef = useRef<HTMLSpanElement>(null);
  const envRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const userScrolled = useRef(false);
  const emberHome = useRef(false);
  useEmberAnchor("seal", sealAnchorRef);

  // ── Vào cảnh: Đốm Sáng rơi từ trên xuống thành vệt mảnh, lặn vào con dấu
  useEffect(() => {
    const swayAnim = reduced
      ? null
      : animate(tilt, [TILT - 0.6, TILT + 0.6], { duration: 3.2, repeat: Infinity, repeatType: "mirror", ease: ease.breath });
    if (swayAnim) tl.track(swayAnim);
    const glowOn = () => tl.track(animate(sealGlow, 1, { duration: 1.2, ease: ease.cinema }));
    if (reduced) {
      ember.setVisual({ opacity: 0 }, { duration: 0.3 });
      glowOn();
    } else {
      ember.place({ x: window.innerWidth / 2, y: -40 });
      ember.setVisual({ opacity: 1, scale: 0.75, glow: 1.1 }, { duration: 0.3 });
      tl.schedule(() => {
        void ember.flyTo("seal", { duration: 1.25, bend: 0.06 }).then(() => {
          emberHome.current = true;
          ember.setVisual({ opacity: 0, scale: 0.5 }, { duration: 0.45 });
          glowOn();
        });
      }, 200);
    }
    tl.schedule(() => setHint(true), 1900);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Tự cuộn theo đoạn đang viết; người nhận tự cuộn thì dừng hẳn
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const stop = () => {
      userScrolled.current = true;
    };
    el.addEventListener("wheel", stop, { passive: true });
    el.addEventListener("touchmove", stop, { passive: true });
    el.addEventListener("keydown", stop);
    return () => {
      el.removeEventListener("wheel", stop);
      el.removeEventListener("touchmove", stop);
      el.removeEventListener("keydown", stop);
    };
  }, [unfolded]);

  useEffect(() => {
    if (writing < 0 || instant || userScrolled.current) return;
    const el = scrollRef.current;
    const target = el?.querySelector<HTMLElement>(`[data-para="${Math.min(writing, n)}"]`);
    if (!el || !target) return;
    // chừa chỗ cho con tem ở góc dưới-phải và viền mờ của vùng cuộn
    const bottom = target.offsetTop + target.offsetHeight + 78;
    if (bottom > el.scrollTop + el.clientHeight) {
      el.scrollTo({ top: bottom - el.clientHeight, behavior: reduced ? "auto" : "smooth" });
    }
  }, [writing, instant, n, reduced]);

  /** Bay con dấu tới góc thư (đổi khoảng cách màn hình sang hệ tọa độ đang nghiêng của "giá" con dấu). */
  const flySealToStamp = () => {
    const s = sealRef.current?.getBoundingClientRect();
    const a = stampAnchorRef.current?.getBoundingClientRect();
    if (!s || !a) {
      setStamped(true);
      sealOpacity.set(0);
      return;
    }
    const dx = a.left - (s.left + s.width / 2);
    const dy = a.top - (s.top + s.height / 2);
    const r = (-tilt.get() * Math.PI) / 180;
    const lx = dx * Math.cos(r) - dy * Math.sin(r);
    const ly = dx * Math.sin(r) + dy * Math.cos(r);
    const d = 0.55;
    tl.track(animate(sealX, sealX.get() + lx, { duration: d, ease: ease.cinema }));
    tl.track(animate(sealY, sealY.get() + ly, { duration: d, ease: [0.5, 0, 0.3, 1] }));
    tl.track(animate(sealRot, STAMP_ROT - tilt.get(), { duration: d, ease: ease.cinema }));
    tl.track(animate(sealLift, 0, { duration: d, ease: ease.cinema }));
    tl.track(
      animate(sealScale, STAMP_SCALE, {
        duration: d,
        ease: ease.cinema,
        onComplete: () => {
          setStamped(true);
          sealOpacity.set(0);
          audio.chime("seal");
        },
      }),
    );
  };

  const startWriting = (delayMs: number) => {
    tl.schedule(() => setWriting(0), delayMs);
  };

  // ── Mở thư (3.0s)
  const open = () => {
    if (phase !== "sealed") return;
    setPhase("opening");
    setHint(false);
    dispatch({ type: "OPEN_LETTER" });
    tl.clear();
    // chạm quá sớm khi Đốm Sáng chưa kịp vào con dấu: cho nó tan vào con dấu luôn
    if (!emberHome.current) {
      ember.setVisual({ opacity: 0, scale: 0.5 }, { duration: 0.35 });
      sealGlow.set(1);
    }
    tl.track(animate(tilt, TILT, { duration: 0.4 }));
    audio.chime("seal");

    if (reduced) {
      tl.track(animate(envOpacity, 0, { duration: 0.5 }));
      tl.track(animate(sealOpacity, 0, { duration: 0.3 }));
      letterRot.set(0);
      topFold.set(0);
      bottomFold.set(0);
      tl.schedule(() => {
        setUnfolded(true);
        setStamped(true);
        setPhase("open");
        startWriting(300);
      }, 450);
      return;
    }

    const eh = envRef.current?.offsetHeight ?? 220;
    const ew = envRef.current?.offsetWidth ?? 360;
    // 0.0 con dấu phồng lên, bóc khỏi giấy, bay lên góc trên-phải rồi đứng chờ
    tl.track(animate(sealScale, 1.08, { duration: 0.2, ease: "easeOut" }));
    tl.track(animate(sealLift, 1, { duration: 0.8, ease: ease.lift }));
    tl.schedule(() => {
      tl.track(animate(sealX, ew * 0.27, { duration: 0.6, ease: ease.lift }));
      tl.track(animate(sealY, -eh * 0.62, { duration: 0.6, ease: ease.lift }));
      tl.track(animate(sealRot, 12, { duration: 0.6, ease: ease.lift }));
      tl.track(animate(sealScale, 1, { duration: 0.6, ease: ease.lift }));
    }, 200);
    // 0.4 nắp lật lên (giấy hơi phồng giữa chừng)
    tl.schedule(() => {
      audio.chime("paper");
      tl.track(animate(flap, 180, { duration: 0.7, ease: ease.cinema }));
    }, 400);
    // 1.0 thư trượt lên khỏi phong bì
    tl.schedule(() => {
      tl.track(animate(letterY, -eh * 0.74, { duration: 0.8, ease: ease.lift }));
      tl.track(animate(letterRot, TILT + 1.5, { duration: 0.8, ease: ease.lift }));
    }, 1000);
    // 1.6 phong bì lui xuống và mờ; thư về giữa
    tl.schedule(() => {
      tl.track(animate(envY, eh * 0.9, { duration: 0.8, ease: ease.softIn }));
      tl.track(animate(envOpacity, 0, { duration: 0.7, ease: ease.softIn }));
      tl.track(animate(letterY, 0, { duration: 0.75, ease: ease.cinema }));
      tl.track(animate(letterRot, 0, { duration: 0.75, ease: ease.cinema }));
    }, 1600);
    // 1.8 mở gấp: nếp trên rồi nếp dưới
    tl.schedule(() => {
      audio.chime("paper");
      tl.track(animate(topFold, 0, { duration: 0.45, ease: ease.cinema }));
    }, 1900);
    tl.schedule(() => {
      tl.track(animate(bottomFold, 0, { duration: 0.45, ease: ease.cinema }));
    }, 2300);
    tl.schedule(() => setUnfolded(true), 2750);
    // 2.7 con dấu dán vào góc thư
    tl.schedule(flySealToStamp, 2700);
    tl.schedule(() => setPhase("open"), 3000);
    startWriting(3050);
  };

  /** Chạm trong lúc mở: tua tới lúc thư đã mở, bắt đầu viết ngay. */
  const finishOpening = () => {
    if (phase !== "opening") return;
    tl.clear();
    tilt.set(TILT);
    envOpacity.set(0);
    flap.set(180);
    letterY.set(0);
    letterRot.set(0);
    topFold.set(0);
    bottomFold.set(0);
    sealOpacity.set(0);
    setUnfolded(true);
    setStamped(true);
    setPhase("open");
    startWriting(200);
  };

  /** Chạm vào thư: hiện ngay toàn bộ phần còn lại. */
  const showAll = () => {
    if (phase !== "open" || cta) return;
    if (instant) return;
    setInstant(true);
    setWriting(n + 1);
    setSigned(true);
    tl.schedule(() => setCta(true), 900);
  };

  const onParagraphDone = (k: number) => {
    if (instant || k !== writing) return;
    tl.schedule(() => setWriting(k + 1), k === n - 1 ? WRITE.lastGap : WRITE.gap);
  };

  const onSignatureDone = () => {
    if (instant) return;
    setSigned(true);
    audio.chime("letterDone");
    tl.schedule(() => setCta(true), WRITE.ctaAfterSign);
  };

  // ── Đọc xong: thư gấp lại, Đốm Sáng thoát khỏi con dấu và bay thẳng lên trời
  const done = () => {
    if (phase !== "open") return;
    setPhase("closing");
    tl.clear();
    if (reduced) {
      tl.track(animate(letterOpacity, 0, { duration: 0.5 }));
      tl.schedule(onComplete, 350);
      return;
    }
    // con dấu tan ra: Đốm Sáng thoát khỏi lớp sáp
    ember.place("seal");
    ember.setVisual({ opacity: 1, scale: 1, glow: 1.25 }, { duration: 0.3 });
    const a = stampAnchorRef.current?.getBoundingClientRect();
    if (a) fx.rise({ x: a.left, y: a.top, count: 12, spread: 10, speed: 50, life: 1.4 });
    setStampGone(true);
    // thư gấp lại hai nếp, chữ vẫn nằm trên giấy (không còn khối giấy trơn)
    setFoldScroll(scrollRef.current?.scrollTop ?? 0);
    setUnfolded(false);
    audio.chime("paper");
    tl.track(animate(bottomFold, 180, { duration: 0.42, ease: ease.softIn }));
    tl.schedule(() => tl.track(animate(topFold, -180, { duration: 0.42, ease: ease.softIn })), 280);
    // Đốm Sáng bay thẳng lên trời, thư hạ xuống và mờ dần
    tl.schedule(() => {
      void ember.flyTo({ x: window.innerWidth / 2, y: -90 }, { duration: 1.5, bend: 0.1 });
    }, 450);
    // thư đã gấp hạ xuống khỏi khung (máy quay ngước lên), giữ nguyên độ đậm rồi mới tắt nhanh,
    // để không có khoảnh khắc "tấm giấy xám" mờ dần trên nền tối
    tl.schedule(() => {
      tl.track(animate(letterY, 150, { duration: 0.6, ease: ease.softIn }));
      tl.track(animate(letterScale, 0.86, { duration: 0.6, ease: ease.softIn }));
      tl.track(animate(letterOpacity, [1, 1, 0], { duration: 0.5, times: [0, 0.45, 1], ease: "easeIn" }));
    }, 600);
    tl.schedule(onComplete, 1150);
  };

  return (
    <div
      className="relative h-full w-full overflow-hidden"
      style={LAYOUT}
      onClick={phase === "opening" ? finishOpening : undefined}
    >
      {/* Ánh nến ấm phía sau */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 h-[80svh] w-[150vw] -translate-x-1/2"
        style={{
          top: "calc(var(--cy) - 40svh)",
          // P8: ánh nến rõ hơn để cảnh thư thật sự là cảnh ấm nhất (color script lạnh 20 / ấm 80)
          background:
            "radial-gradient(42% 44% at 40% 44%, rgba(255,178,104,0.24), rgba(255,170,98,0.08) 55%, rgba(255,170,98,0) 100%), radial-gradient(90% 40% at 50% 100%, rgba(120,58,24,0.28), rgba(120,58,24,0) 100%)",
        }}
      />

      {/* Caption */}
      <div className="absolute inset-x-0 safe-px text-center" style={{ top: "calc(var(--cy) - var(--eh) / 2 - 72px)" }}>
        <SoftFade show={phase === "sealed"} delay={0.9} className="hint mx-auto max-w-[26ch] text-[1.125rem] text-gold/85 text-balance">
          {c.hint}
        </SoftFade>
      </div>

      {/* Lòng phong bì + nắp khi đã lật (nằm sau thư) */}
      <motion.div aria-hidden className="pointer-events-none absolute" style={{ ...ENV_BOX, rotate: tilt, y: envY, opacity: envOpacity }}>
        <div className="absolute inset-0" style={{ boxShadow: "0 18px 40px rgba(2,6,14,0.45), 0 3px 10px rgba(2,6,14,0.3)", borderRadius: 4 }} />
        <EnvelopeBack />
        <motion.div
          className="absolute inset-0"
          style={{ rotateX: flap, scaleY: flapBulge, transformPerspective: 900, transformOrigin: "50% 0%", opacity: flapBackOpacity }}
        >
          <EnvelopeFlapInner />
        </motion.div>
      </motion.div>

      {/* Lá thư */}
      <motion.div className="absolute" style={{ ...LETTER_BOX, y: letterY, rotate: letterRot, scale: letterScale, opacity: letterOpacity }}>
        {unfolded ? (
          <LetterPage
            scrollRef={scrollRef}
            contentOpacity={contentOpacity}
            onTap={showAll}
          >
            {paragraphs.map((p, k) => {
              const first = k === 0;
              const last = k === n - 1 && n > 1;
              return (
                <div key={k} data-para={k} className={first ? "mb-3" : last ? "mt-5" : "mt-3"}>
                  <HandwrittenReveal
                    text={p}
                    start={writing >= k}
                    instant={instant || reduced}
                    charsPerSecond={first || last ? WRITE.scriptCps : WRITE.bodyCps}
                    minLineDur={first || last ? 0.45 : WRITE.minLine}
                    onDone={() => onParagraphDone(k)}
                    className={
                      first
                        ? "font-script text-[1.32em] font-semibold leading-snug text-ink"
                        : last
                          ? "font-script text-[1.2em] font-semibold leading-snug text-berry text-balance"
                          : "font-display font-medium text-ink text-pretty"
                    }
                  />
                </div>
              );
            })}
            {c.signature ? (
              <div data-para={n} className="mt-4 flex flex-col items-end pr-1">
                <HandwrittenReveal
                  text={c.signature}
                  start={writing >= n}
                  instant={instant || reduced}
                  charsPerSecond={6}
                  onDone={onSignatureDone}
                  className="font-script text-[1.7em] font-semibold leading-none text-ink"
                />
                <svg viewBox="0 0 132 34" className="-mt-1 h-[22px] w-[86px]" style={{ overflow: "visible" }} aria-hidden>
                  <motion.path
                    d={SIGNATURE_TAIL}
                    fill="none"
                    stroke="#3A2A22"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={signed ? { pathLength: 1, opacity: 0.85 } : { pathLength: 0, opacity: 0 }}
                    transition={{ duration: instant || reduced ? 0 : 0.8, ease: ease.cinema }}
                  />
                </svg>
              </div>
            ) : null}
          </LetterPage>
        ) : (
          <FoldedPanels
            top={topFold}
            bottom={bottomFold}
            scrollTop={foldScroll}
            content={phase === "closing" ? <StaticLetterBody paragraphs={paragraphs} signature={c.signature} /> : null}
          />
        )}
        {stamped && !stampGone ? <StampSeal /> : null}
        <span ref={stampAnchorRef} aria-hidden className="pointer-events-none absolute bottom-[38px] right-[38px] block h-0 w-0">
          {stamped && !stampGone ? <StampAnchor /> : null}
        </span>
      </motion.div>

      {/* Túi trước + nắp khi đóng + nút mở */}
      <motion.div ref={envRef} className="absolute" style={{ ...ENV_BOX, rotate: tilt, y: envY, opacity: envOpacity }}>
        <EnvelopePocket />
        <p
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-[70%] text-center font-script text-[clamp(1.4rem,6.4vw,2rem)] font-semibold text-ink/85"
          style={{ transform: "rotate(-2deg)" }}
        >
          {c.envelopeLabel}
        </p>
        <motion.div
          className="pointer-events-none absolute inset-0"
          style={{ rotateX: flap, scaleY: flapBulge, transformPerspective: 900, transformOrigin: "50% 0%", opacity: flapFrontOpacity }}
        >
          <EnvelopeFlapFront />
        </motion.div>
        <button
          type="button"
          onClick={open}
          disabled={phase !== "sealed"}
          aria-label="Mở lá thư"
          className="no-callout absolute inset-0 cursor-pointer disabled:pointer-events-none"
        />
      </motion.div>

      {/* "Giá" con dấu: nghiêng theo phong bì, nhưng không lui theo phong bì */}
      <motion.div aria-hidden className="pointer-events-none absolute" style={{ ...ENV_BOX, rotate: tilt }}>
        <motion.div
          ref={sealRef}
          className="absolute"
          style={{
            left: "50%",
            top: `${(FLAP_TIP_Y - 0.035) * 100}%`,
            width: "var(--seal)",
            height: "var(--seal)",
            marginLeft: "calc(var(--seal) / -2)",
            marginTop: "calc(var(--seal) / -2)",
            x: sealX,
            y: sealY,
            rotate: sealRot,
            scale: sealScale,
            opacity: sealOpacity,
          }}
        >
          <SealGlow glow={sealGlow} reduced={reduced} />
          <motion.span
            className="absolute inset-[6%] rounded-full"
            style={{
              y: shadowY,
              scale: shadowScale,
              opacity: shadowOpacity,
              background: "radial-gradient(closest-side, rgba(40,6,12,0.9), rgba(40,6,12,0) 100%)",
            }}
          />
          <WaxSeal className="absolute inset-0 h-full w-full" />
          <span ref={sealAnchorRef} className="absolute left-1/2 top-1/2 block h-0 w-0">
            <TapRipple show={hint && phase === "sealed"} delay={0.4} size={84} />
          </span>
        </motion.div>
      </motion.div>

      {/* Nút đọc xong */}
      <motion.div
        className="absolute inset-x-0 bottom-0 z-30 flex justify-center safe-pb"
        initial={false}
        animate={cta && phase === "open" ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
        transition={{ duration: 0.8, ease: ease.cinema }}
        style={{ pointerEvents: cta && phase === "open" ? "auto" : "none" }}
      >
        <PrimaryButton onPress={done} disabled={!cta || phase !== "open"}>
          {c.next}
        </PrimaryButton>
      </motion.div>
    </div>
  );
}

/** Quầng sáng con dấu "thở" chậm (Đốm Sáng đang ở bên trong). */
function SealGlow({ glow, reduced }: { glow: MotionValue<number>; reduced: boolean }) {
  return (
    <motion.span className="absolute -inset-[70%] block" style={{ opacity: glow }}>
      <span
        className={`absolute inset-0 block ${reduced ? "" : "seal-glow"}`}
        style={{ background: "radial-gradient(closest-side, rgba(255,190,150,0.42), rgba(255,170,120,0.12) 50%, rgba(255,170,120,0) 100%)" }}
      />
    </motion.span>
  );
}

/** Độ đậm của vết mực in xuyên sang mặt sau tờ giấy. */
const SHOW_THROUGH = 0.13;

/** Ba tấm giấy của thư gấp ba. Lúc mở: giấy trơn (chữ hiện sau). Lúc gấp lại: mỗi tấm giữ phần chữ của nó. */
function FoldedPanels({
  top,
  bottom,
  content,
  scrollTop = 0,
}: {
  top: MotionValue<number>;
  bottom: MotionValue<number>;
  content?: ReactNode;
  scrollTop?: number;
}) {
  const topShade = useTransform(top, [-180, -90, 0], [0.16, 0.34, 0]);
  const bottomShade = useTransform(bottom, [0, 90, 180], [0, 0.3, 0.1]);
  // mặt chữ chỉ thấy rõ khi tấm giấy chưa lật quá 90°; lật qua thì chỉ còn vết mực in xuyên qua giấy
  const topText = useTransform(top, (v): number => (v > -90 ? 1 : SHOW_THROUGH));
  const bottomText = useTransform(bottom, (v): number => (v < 90 ? 1 : SHOW_THROUGH));
  const panelShadow = "0 10px 26px rgba(2,6,14,0.35), 0 2px 6px rgba(2,6,14,0.25)";
  const text = (k: number, opacity?: MotionValue<number>) =>
    content ? (
      <motion.div className="absolute inset-0 overflow-hidden" style={opacity ? { opacity } : undefined}>
        <div
          className="absolute inset-x-0 px-[clamp(22px,7.5%,42px)] pt-[clamp(26px,7%,44px)] text-letter"
          style={{ top: `calc(${-k * 100}% - ${scrollTop}px)` }}
        >
          {content}
        </div>
      </motion.div>
    ) : null;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <div className="absolute inset-x-0 top-1/3 h-1/3" style={{ ...paperBackground("mid"), boxShadow: panelShadow }}>
        <PaperFibres />
        {text(1)}
      </div>
      <motion.div
        className="absolute inset-x-0 top-2/3 h-1/3"
        style={{ ...paperBackground("bottom"), rotateX: bottom, transformPerspective: 1700, transformOrigin: "50% 0%", boxShadow: panelShadow }}
      >
        {text(2, bottomText)}
        <motion.div className="absolute inset-0" style={{ opacity: bottomShade, background: "linear-gradient(180deg, rgba(90,62,30,0.9), rgba(90,62,30,0.2))" }} />
      </motion.div>
      <motion.div
        className="absolute inset-x-0 top-0 h-1/3"
        style={{ ...paperBackground("top"), rotateX: top, transformPerspective: 1700, transformOrigin: "50% 100%", boxShadow: panelShadow }}
      >
        {text(0, topText)}
        <motion.div className="absolute inset-0" style={{ opacity: topShade, background: "linear-gradient(0deg, rgba(90,62,30,0.9), rgba(90,62,30,0.2))" }} />
      </motion.div>
    </div>
  );
}

/** Bản chữ tĩnh của thư (cùng kiểu chữ và cách xuống dòng với trang thư) dùng khi gấp thư lại. */
function StaticLetterBody({ paragraphs, signature }: { paragraphs: readonly string[]; signature: string }) {
  const n = paragraphs.length;
  return (
    <>
      {paragraphs.map((p, k) => {
        const first = k === 0;
        const last = k === n - 1 && n > 1;
        return (
          <div key={k} className={first ? "mb-3" : last ? "mt-5" : "mt-3"}>
            <p
              className={
                first
                  ? "font-script text-[1.32em] font-semibold leading-snug text-ink"
                  : last
                    ? "font-script text-[1.2em] font-semibold leading-snug text-berry text-balance"
                    : "font-display font-medium text-ink text-pretty"
              }
            >
              {p}
            </p>
          </div>
        );
      })}
      {signature ? (
        <div className="mt-4 flex flex-col items-end pr-1">
          <p className="font-script text-[1.7em] font-semibold leading-none text-ink">{signature}</p>
          <svg viewBox="0 0 132 34" className="-mt-1 h-[22px] w-[86px]" style={{ overflow: "visible" }}>
            <path d={SIGNATURE_TAIL} fill="none" stroke="#3A2A22" strokeWidth="1.6" strokeLinecap="round" opacity={0.85} />
          </svg>
        </div>
      ) : null}
    </>
  );
}

/** Trang thư đã mở: giấy mép răng cưa, 2 nếp gấp mờ, vùng chữ cuộn được có viền mờ. */
function LetterPage({
  children,
  scrollRef,
  contentOpacity,
  onTap,
}: {
  children: ReactNode;
  scrollRef: RefObject<HTMLDivElement | null>;
  contentOpacity: MotionValue<number>;
  onTap: () => void;
}) {
  return (
    <div className="absolute inset-0" style={{ boxShadow: "0 22px 50px rgba(2,6,14,0.5), 0 4px 12px rgba(2,6,14,0.3)" }} onClick={onTap}>
      <div className="absolute inset-0 overflow-hidden" style={{ clipPath: DECKLE, ...paperBackground() }}>
        <PaperFibres />
        <Crease at={1 / 3} />
        <Crease at={2 / 3} />
        <motion.div
          ref={scrollRef}
          tabIndex={0}
          aria-label="Lá thư"
          className="letter-scroll absolute inset-0 overflow-y-auto overscroll-contain px-[clamp(22px,7.5%,42px)] pb-[76px] pt-[clamp(26px,7%,44px)] text-letter outline-none"
          style={{ opacity: contentOpacity }}
        >
          {children}
        </motion.div>
      </div>
    </div>
  );
}

/** Con dấu đã dán làm "tem" ở góc dưới-phải. */
function StampSeal() {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute block"
      style={{
        right: 38,
        bottom: 38,
        width: `calc(var(--seal) * ${STAMP_SCALE})`,
        height: `calc(var(--seal) * ${STAMP_SCALE})`,
        transform: `translate(50%, 50%) rotate(${STAMP_ROT}deg)`,
      }}
    >
      <span
        className="absolute inset-[8%] block rounded-full"
        style={{ transform: "translateY(2px)", background: "radial-gradient(closest-side, rgba(60,20,16,0.55), rgba(60,20,16,0) 100%)" }}
      />
      <WaxSeal className="absolute inset-0 h-full w-full" />
    </span>
  );
}

/** Mỏ neo "seal" cho Đốm Sáng khi con dấu đã thành tem (lúc rời cảnh Đốm Sáng thoát ra từ đây). */
function StampAnchor() {
  const ref = useRef<HTMLSpanElement>(null);
  useEmberAnchor("seal", ref);
  return <span ref={ref} className="absolute block h-0 w-0" />;
}
