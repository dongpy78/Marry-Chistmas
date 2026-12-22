"use client";

import {
  animate,
  motion,
  useAnimate,
  useMotionValue,
  useSpring,
  type AnimationPlaybackControls,
  type AnimationSequence,
} from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { GiftBox } from "@/components/art/GiftBox";
import { SnowGround } from "@/components/art/SnowGround";
import { HandwrittenReveal } from "@/components/text/HandwrittenReveal";
import { SoftFade } from "@/components/text/SoftFade";
import { TapRipple } from "@/components/ui/TapHint";
import { giftConfig } from "@/config/gift.config";
import { audio } from "@/lib/audio/AudioEngine";
import { fx } from "@/lib/canvas/fx";
import { useMotionTier } from "@/lib/device/motionTier";
import { anchorPoint, ember, emberVisual } from "@/lib/ember/EmberController";
import { useEmberAnchor } from "@/lib/ember/useEmberAnchor";
import { ease, type Bezier } from "@/lib/motion/tokens";
import { CueRunner, type Cue } from "@/lib/motion/cues";
import { useRafLoop } from "@/lib/motion/useRafLoop";
import { useTimeline } from "@/lib/motion/useTimeline";
import { flash } from "@/lib/scene/flash";
import { setAtmosphere } from "@/lib/scene/SceneDirector";
import type { SceneProps } from "./types";

const E = {
  cinema: ease.cinema,
  lift: ease.lift,
  softIn: ease.softIn,
  fall: [0.45, 0, 0.85, 0.4] as Bezier,
};

/** Khoảnh khắc "món quà": tua nhanh luôn dừng ở đây để không bỏ lỡ (ANIMATION_SPEC §6.1). */
const REVEAL_AT = 2.0;

function vibrate() {
  try {
    navigator.vibrate?.(10);
  } catch {
    /* không hỗ trợ */
  }
}

export function Scene02Gift({ onComplete }: SceneProps) {
  const c = giftConfig.gift;
  const tier = useMotionTier();
  const tl = useTimeline();
  const [scope, animateScope] = useAnimate<HTMLDivElement>();

  const seamRef = useRef<SVGCircleElement>(null);
  const insideRef = useRef<SVGCircleElement>(null);
  const revealRef = useRef<SVGCircleElement>(null);
  const boxRef = useRef<HTMLButtonElement>(null);
  useEmberAnchor("gift-seam", seamRef);
  useEmberAnchor("gift-inside", insideRef);
  useEmberAnchor("gift-reveal", revealRef);

  const [greet, setGreet] = useState(false);
  const [line, setLine] = useState(false);
  const [hint, setHint] = useState(false);
  const [opened, setOpened] = useState(false);
  const [instantText, setInstantText] = useState(false);

  const seqRef = useRef<AnimationPlaybackControls | null>(null);
  const [cues] = useState(() => new CueRunner());
  const [running, setRunning] = useState(false);

  // Nghiêng nhẹ theo con trỏ trên desktop
  const tiltX = useMotionValue(0);
  /** Mặt tuyết mờ đi ngay khi máy quay bắt đầu lia lên, để không có hai đường chân trời cùng lúc (P8). */
  const groundOpacity = useMotionValue(1);
  const tiltY = useMotionValue(0);
  const rotX = useSpring(tiltX, { stiffness: 80, damping: 18 });
  const rotY = useSpring(tiltY, { stiffness: 80, damping: 18 });

  /** Key light theo vị trí hộp quà (tuyết rơi qua spotlight sẽ sáng lên). */
  const syncKeyLight = useCallback(() => {
    const r = boxRef.current?.getBoundingClientRect();
    if (!r) return;
    setAtmosphere(
      { keyX: (r.left + r.width / 2) / window.innerWidth, keyY: (r.top + r.height * 0.45) / window.innerHeight },
      { duration: 0.8 },
    );
  }, []);

  // Vào cảnh: Đốm Sáng chui vào khe nắp, chữ hiện dần
  useEffect(() => {
    const fromPrevious = ember.isPlaced() && emberVisual.opacity.get() > 0.2;
    if (fromPrevious) {
      void ember.flyTo("gift-seam", { duration: 1.5, bend: 0.22 }).then(() => {
        ember.setVisual({ opacity: 0, scale: 0.4 }, { duration: 0.35 });
        const seam = scope.current?.querySelector("[data-part=seam]");
        if (seam) animate(seam, { opacity: [0.3, 1, 0.3] }, { duration: 1.1, ease: "easeInOut" });
      });
    } else {
      ember.place("gift-seam");
      ember.setVisual({ opacity: 0, scale: 0.4 }, { instant: true });
    }
    const t0 = fromPrevious ? 1.1 : 0.3;
    tl.schedule(() => setGreet(true), t0 * 1000);
    tl.schedule(() => setLine(true), (t0 + 0.9) * 1000);
    tl.schedule(() => setHint(true), (t0 + 1.7) * 1000);
    tl.schedule(syncKeyLight, 700);
    window.addEventListener("resize", syncKeyLight);
    return () => window.removeEventListener("resize", syncKeyLight);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Hạt sáng rò ra từ khe nắp mỗi ~3s khi đang chờ
  useEffect(() => {
    if (opened || tier === "reduced") return;
    const id = setInterval(() => {
      const p = anchorPoint("gift-seam");
      const r = boxRef.current?.getBoundingClientRect();
      if (p && r) fx.rise({ x: r.left + r.width * 0.5, y: p.y, count: 2, spread: r.width * 0.22, speed: 34, life: 2.4 });
    }, 3000);
    return () => clearInterval(id);
  }, [opened, tier]);

  // Chạy các "cue" (âm thanh, hạt, Đốm Sáng) theo đồng hồ của chuỗi animation
  useRafLoop(() => {
    const seq = seqRef.current;
    if (seq) cues.tick(seq.time);
  }, running);

  const openingCenter = () => {
    const p = anchorPoint("gift-inside");
    const r = boxRef.current?.getBoundingClientRect();
    return { x: p?.x ?? window.innerWidth / 2, y: p?.y ?? window.innerHeight / 2, w: r?.width ?? 240 };
  };

  const revealEmber = () => {
    ember.place("gift-inside");
    ember.setVisual({ opacity: 0, scale: 0.5, glow: 1 }, { instant: true });
    ember.setVisual({ opacity: 1, scale: 1.15 }, { duration: 0.5 });
    void ember.flyTo("gift-reveal", { duration: 0.65, bend: 0.08 });
    audio.chime("giftReveal");
  };

  const leave = () => {
    ember.setVisual({ scale: 1 }, { duration: 0.6 });
    void ember.flyTo({ x: window.innerWidth * 0.5, y: -90 }, { duration: 1.1, bend: 0.25 });
    tl.schedule(() => {
      tl.track(animate(groundOpacity, 0, { duration: 0.8, ease: ease.softIn }));
      onComplete();
    }, 250);
  };

  const open = () => {
    if (opened) {
      // Chạm lần hai: tua tới khoảnh khắc Đốm Sáng nổi lên
      const seq = seqRef.current;
      if (seq && seq.time < REVEAL_AT) {
        cues.skipTo(REVEAL_AT);
        seq.time = REVEAL_AT;
      }
      return;
    }
    setOpened(true);
    setHint(false);
    vibrate();

    const reduced = tier === "reduced";
    const sequence: AnimationSequence = reduced
      ? [
          ["[data-part=bow-l], [data-part=bow-r], [data-part=knot], [data-part=tail-l], [data-part=tail-r]", { opacity: 0 }, { duration: 0.4, at: 0 }],
          ["[data-part=ribbon-lid], [data-part=ribbon-body], [data-part=lid-shadow]", { opacity: 0 }, { duration: 0.4, at: 0.1 }],
          ["[data-part=lid]", { opacity: 0 }, { duration: 0.5, at: 0.3 }],
          ["[data-part=inside]", { opacity: 1 }, { duration: 0.4, at: 0.3 }],
          ["[data-part=column]", { opacity: 0.7 }, { duration: 0.6, at: 0.4 }],
          ["[data-part=seam]", { opacity: 0 }, { duration: 0.4, at: 0.4 }],
          ["[data-spot]", { opacity: 0.5 }, { duration: 0.8, at: 0.4 }],
          ["[data-pool]", { opacity: 1 }, { duration: 0.8, at: 0.4 }],
          ["[data-cam]", { opacity: 1 }, { duration: 1.4, at: 0.6 }],
        ]
      : [
          // 1. Kỳ vọng
          ["[data-part=box]", { scaleY: [1, 0.955, 1.02, 1], scaleX: [1, 1.03, 0.99, 1] }, { duration: 0.5, at: 0, ease: "easeOut" }],
          ["[data-part=seam]", { opacity: 1 }, { duration: 0.3, at: 0 }],
          // 2. Cởi nơ
          ["[data-part=bow-l]", { scale: 0.35, rotate: -38, x: -30, y: 12, opacity: 0 }, { duration: 0.55, at: 0.2, ease: E.softIn }],
          ["[data-part=bow-r]", { scale: 0.35, rotate: 38, x: 30, y: 12, opacity: 0 }, { duration: 0.55, at: 0.24, ease: E.softIn }],
          ["[data-part=knot]", { scale: 0.2, opacity: 0 }, { duration: 0.35, at: 0.42 }],
          ["[data-part=tail-l]", { y: 26, rotate: 14, opacity: 0 }, { duration: 0.5, at: 0.34 }],
          ["[data-part=tail-r]", { y: 26, rotate: -14, opacity: 0 }, { duration: 0.5, at: 0.38 }],
          // Ruy băng trên nắp ở lại với nắp (đã cởi nơ); chỉ dải trên thân tuột xuống
          ["[data-part=ribbon-body]", { opacity: 0, y: 16 }, { duration: 0.6, at: 0.62, ease: E.softIn }],
          // 3. Rò sáng + máy quay đẩy nhẹ
          ["[data-part=column]", { opacity: 0.4 }, { duration: 0.45, at: 0.9 }],
          ["[data-cam]", { scale: 1.06 }, { duration: 0.9, at: 0.9, ease: E.cinema }],
          // 4. Mở nắp: nhấc lên, nghiêng ra sau, rồi đặt xuống tuyết phía trước bên phải
          ["[data-part=lid]", { y: -50, rotate: -14 }, { duration: 0.45, at: 1.3, ease: E.lift }],
          ["[data-spot]", { opacity: 0.45 }, { duration: 0.9, at: 1.35 }],
          ["[data-pool]", { opacity: 1 }, { duration: 0.8, at: 1.4 }],
          ["[data-part=lid-shadow]", { opacity: 0 }, { duration: 0.3, at: 1.3 }],
          ["[data-part=seam]", { opacity: 0 }, { duration: 0.35, at: 1.35 }],
          ["[data-part=inside]", { opacity: 1 }, { duration: 0.4, at: 1.32 }],
          ["[data-part=column]", { opacity: 1, scaleY: [0.35, 1] }, { duration: 0.85, at: 1.4, ease: E.cinema }],
          ["[data-part=lid]", { x: 118, y: 162, rotate: -2 }, { duration: 0.6, at: 1.75, ease: E.fall }],
          ["[data-part=lid-ground]", { opacity: 1 }, { duration: 0.35, at: 2.2 }],
          ["[data-part=lid]", { y: [162, 155, 162], rotate: [-2, -3.5, -2] }, { duration: 0.32, at: 2.35, ease: "easeOut" }],
          // kéo về chậm hơn một chút; chuỗi kết thúc ở 3.65s để cue rời cảnh (3.6s) chạy đúng giờ
          ["[data-cam]", { scale: 1 }, { duration: 1.45, at: 2.2, ease: E.cinema }],
        ];

    const list: Cue[] = reduced
      ? [
          { at: 0.7, essential: true, run: revealEmber },
          { at: 1.9, essential: true, run: leave },
        ]
      : [
          { at: 0, run: () => audio.chime("giftAnticipation") },
          { at: 1.3, run: () => audio.chime("giftLid") },
          {
            at: 1.42,
            run: () => {
              const o = openingCenter();
              fx.rise({ x: o.x, y: o.y, count: 90, spread: o.w * 0.28, speed: 120, life: 2.8 });
              flash({ peak: 0.24, inDur: 0.4, hold: 0.1, outDur: 1.2, origin: { x: o.x, y: o.y } });
            },
          },
          {
            at: 1.5,
            run: () => setAtmosphere({ keyIntensity: 1, keyRadius: 0.42, snowWarmth: 0.45, skyWarm: 0.5, horizon: 0.4 }, { duration: 1.2 }),
          },
          { at: REVEAL_AT, essential: true, run: revealEmber },
          {
            at: 2.85,
            run: () => {
              animate(emberVisual.glow, [1, 1.6, 1], { duration: 0.6, ease: "easeInOut" });
              const p = anchorPoint("gift-reveal");
              if (p) fx.rise({ x: p.x, y: p.y + 10, count: 10, spread: 14, speed: 30, life: 1.4 });
            },
          },
          // Giữ Đốm Sáng ở miệng hộp thêm ~0.35s cho khoảnh khắc "món quà" (P8)
          { at: 3.6, essential: true, run: leave },
        ];

    cues.load(list);
    const seq = animateScope(sequence);
    seqRef.current = seq;
    setRunning(true);
    // Đảm bảo các cue còn lại chạy ngay cả khi rAF bị tạm dừng (tab ẩn)
    void seq.then(() => cues.flushEssential());
  };

  return (
    <div
      ref={scope}
      className="relative h-full w-full overflow-hidden"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || tier === "reduced" || opened) return;
        tiltY.set(((e.clientX / window.innerWidth) * 2 - 1) * 4);
        tiltX.set(-((e.clientY / window.innerHeight) * 2 - 1) * 3);
      }}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest("button")) return;
        setInstantText(true);
        setGreet(true);
        setLine(true);
      }}
    >
      {/* Chữ: căn trái */}
      <motion.div
        className="relative z-10 mx-auto w-full max-w-[560px] safe-px"
        style={{ paddingTop: "max(13svh, calc(env(safe-area-inset-top) + 64px))" }}
        animate={opened ? { opacity: 0, y: -16 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: E.cinema }}
      >
        <HandwrittenReveal
          as="h2"
          text={c.greeting}
          start={greet}
          instant={instantText}
          charsPerSecond={14}
          className="font-script text-title font-semibold text-gold glow-text"
        />
        <SoftFade show={line} instant={instantText} className="mt-3 max-w-[24ch] text-body text-cream-dim text-pretty">
          {c.line}
        </SoftFade>
      </motion.div>

      {/* Sân khấu hộp quà */}
      <div
        className="absolute left-1/2 -translate-x-[54%]"
        style={{ top: "clamp(170px, 37svh, 44svh)", width: "min(70vw, 400px, 50svh)" }}
      >
        {/* Spotlight từ trên + vũng sáng trên tuyết */}
        <div
          aria-hidden
          data-spot
          className="pointer-events-none absolute bottom-[4%] left-1/2 h-[150svh] w-[300%] -translate-x-1/2"
          style={{
            // Nón sáng mép mềm: conic-gradient từ đỉnh phía trên màn hình, mờ dần ở phần trên
            background:
              "conic-gradient(from 180deg at 50% 0%, rgba(255,214,160,0.13) 0deg, rgba(255,214,160,0.085) 5deg, rgba(255,214,160,0) 11deg, rgba(255,214,160,0) 349deg, rgba(255,214,160,0.085) 355deg, rgba(255,214,160,0.13) 360deg)",
            WebkitMaskImage: "linear-gradient(180deg, transparent 0%, #000 60%)",
            maskImage: "linear-gradient(180deg, transparent 0%, #000 60%)",
          }}
        />
        {/* Mặt tuyết */}
        <motion.div aria-hidden className="pointer-events-none absolute inset-0" style={{ opacity: groundOpacity }}>
          <SnowGround className="top-[72%]" />
        </motion.div>
        {/* Vũng sáng trên tuyết: sáng hơn khi hộp mở */}
        <div
          aria-hidden
          data-pool
          className="pointer-events-none absolute left-1/2 top-[74%] h-[46%] w-[190%] -translate-x-1/2"
          style={{
            opacity: 0.55,
            background: "radial-gradient(50% 50% at 50% 40%, rgba(255,214,150,0.2) 0%, rgba(255,214,150,0) 100%)",
          }}
        />

        <motion.div data-cam style={{ transformOrigin: "50% 60%", rotateX: rotX, rotateY: rotY, transformPerspective: 900 }}>
          <div className={opened || tier === "reduced" ? "" : "gift-breath"}>
            <button
              ref={boxRef}
              type="button"
              onClick={open}
              aria-label="Mở hộp quà"
              className="no-callout relative block w-full cursor-pointer rounded-[28px] outline-offset-8"
            >
              <GiftBox anchors={{ seam: seamRef, inside: insideRef, reveal: revealRef }} idle={!opened} className="block h-auto w-full" />
              <span className="absolute left-1/2 top-[52%] block h-0 w-0">
                <TapRipple show={hint && !opened} delay={2.5} size={88} />
              </span>
            </button>
          </div>
        </motion.div>
      </div>

      {/* Gợi ý chạm */}
      <div className="absolute inset-x-0 bottom-0 flex justify-center safe-pb">
        <SoftFade show={hint && !opened} as="p" className="hint py-3 text-cream-dim">
          {c.hint}
        </SoftFade>
      </div>
    </div>
  );
}
