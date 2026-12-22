"use client";

import { animate, motion, useMotionValue, useTransform, type AnimationPlaybackControls } from "motion/react";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import {
  MiniGifts,
  OrnamentArt,
  OrnamentGlow,
  StarFlare,
  StarGlass,
  StarLit,
  TreeBack,
  TreeFront,
  TreeGoldRim,
  TreeWarm,
  ornamentBox,
  starBox,
} from "@/components/art/ChristmasTree";
import { SnowGround } from "@/components/art/SnowGround";
import { HandwrittenReveal } from "@/components/text/HandwrittenReveal";
import { SoftFade } from "@/components/text/SoftFade";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { TapRipple } from "@/components/ui/TapHint";
import { giftConfig } from "@/config/gift.config";
import { audio } from "@/lib/audio/AudioEngine";
import { STAR, TREE, TREE_VIEW, strandAt, type Ornament } from "@/lib/art/tree";
import { fx } from "@/lib/canvas/fx";
import { fitCanvas } from "@/lib/canvas/resize";
import { softDot } from "@/lib/canvas/sprites";
import { useMotionTier } from "@/lib/device/motionTier";
import { ember } from "@/lib/ember/EmberController";
import { useEmberAnchor } from "@/lib/ember/useEmberAnchor";
import { ease, spring, type Bezier } from "@/lib/motion/tokens";
import { useRafLoop } from "@/lib/motion/useRafLoop";
import { useTimeline } from "@/lib/motion/useTimeline";
import { flash } from "@/lib/scene/flash";
import { setAtmosphere } from "@/lib/scene/SceneDirector";
import { useExperience } from "../ExperienceProvider";
import type { SceneProps } from "./types";

/**
 * Scene 03 — Cây thông (STORYBOARD.md S03, ANIMATION_SPEC.md §6.2).
 * Dưới ánh trăng → chạm Đốm Sáng / ngôi sao → sao bừng sáng → dòng sáng chảy dọc dây đèn
 * xoắn ốc từ ngọn xuống gốc → đèn "thở" thành sóng chậm → lời nhắn viết tay → "Đi tiếp nào".
 *
 * Bóng đèn được vẽ trên 2 canvas (sau / trước tán lá), tán lá là SVG tĩnh: khi đèn chạy,
 * SVG không phải vẽ lại.
 */

/**
 * Khung cây: rộng theo màn hình nhưng không cao quá; tỷ lệ 400:560.
 * Gốc cây nằm ở `TREE_BASE`, chừa chỗ cho nút ở đáy; trên màn thấp, cây thu nhỏ để
 * ngôi sao không chạm lời nhắn phía trên.
 */
const TREE_W = "min(112vw, 49svh, 540px, calc((100svh - 300px) * 0.85))";
const TREE_BASE = "min(86svh, calc(100svh - 112px))";
const BULB = "255,217,160";
const BULB_GOLD = "255,205,120";
const CORE = "255,248,236";
const HEAD_RGB = "255,214,150";
const FLOW: Bezier = [0.42, 0.05, 0.58, 0.95];

const LIT_ATMOSPHERE = {
  snowDensity: 0.95,
  snowWarmth: 0.6,
  bokeh: 0.45,
  keyIntensity: 0.85,
  keyWarmth: 1,
  keyRadius: 0.42,
  skyWarm: 0.5,
  horizon: 0.42,
  stars: 0.5,
  moon: 0.55,
  vignette: 0.8,
};

function vibrate() {
  try {
    navigator.vibrate?.(10);
  } catch {
    /* không hỗ trợ */
  }
}

type Phase = "dark" | "lighting" | "lit";

export function Scene03Tree({ onComplete }: SceneProps) {
  const c = giftConfig.tree;
  const tier = useMotionTier();
  const reduced = tier === "reduced";
  const tl = useTimeline();
  const { dispatch, state: xp } = useExperience();
  /** Vào từ S02 bằng cú lia lên: mặt tuyết chỉ hiện ở nửa sau cú lia (không chồng với mặt tuyết S02). */
  const [groundLate] = useState(() => xp.prev === "gift" && !xp.restored && tier !== "reduced");

  const stageRef = useRef<HTMLDivElement>(null);
  const starRef = useRef<HTMLSpanElement>(null);
  const backCanvasRef = useRef<HTMLCanvasElement>(null);
  const spillCanvasRef = useRef<HTMLCanvasElement>(null);
  const frontCanvasRef = useRef<HTMLCanvasElement>(null);
  useEmberAnchor("tree-star", starRef);

  const [phase, setPhase] = useState<Phase>("dark");
  const [hint, setHint] = useState(false);
  const [boost, setBoost] = useState(false);
  const [message, setMessage] = useState(false);
  const [instantText, setInstantText] = useState(false);
  const [cta, setCta] = useState(false);
  /** Khi rời cảnh: nút và chữ tắt nhanh để không thành "bóng ma" giữa khung lúc chuyển (P8). */
  const [leaving, setLeaving] = useState(false);
  const [settled, setSettled] = useState(false);
  const [ornLit, setOrnLit] = useState<boolean[]>(() => TREE.ornaments.map(() => false));

  // Giá trị điều khiển các lớp (MotionValue → chỉ đổi transform/opacity)
  const head = useMotionValue(-1); // vị trí "đầu sáng" theo chiều dài dây (0..1)
  const reveal = useMotionValue(0); // mép dưới vùng đã sáng (0..1 theo chiều cao khung)
  const starOn = useMotionValue(0);
  const bloom = useMotionValue(0);
  const pool = useMotionValue(0);
  const moonWash = useMotionValue(1);
  const treeRot = useMotionValue(0);
  const outerY = useTransform(reveal, (r) => `${(r - 1) * 100}%`);
  const innerY = useTransform(reveal, (r) => `${(1 - r) * 100}%`);
  const starScale = useTransform(starOn, (v) => 0.6 + 0.4 * v);
  const poolScale = useTransform(pool, (v) => 0.6 + 0.4 * v);
  const glassOpacity = useTransform(starOn, (v) => 1 - v);

  // Trạng thái vẽ đèn (ngoài React)
  const draw = useRef({
    litAt: new Float64Array(TREE.bulbs.length).fill(-1),
    live: false,
    ornLit: TREE.ornaments.map(() => false),
    sizes: { w: 1, h: 1, dpr: 1 },
    settledAt: 0,
    lastDust: 0,
    lastPaint: 0,
    /** Ánh loang đã vẽ xong và đứng yên (không vẽ lại mỗi frame) */
    spillFrozen: false,
  });
  const flowRef = useRef<AnimationPlaybackControls | null>(null);

  /** Đổi tọa độ cây (viewBox) sang tọa độ màn hình. */
  const toScreen = useCallback((x: number, y: number) => {
    const r = stageRef.current?.getBoundingClientRect();
    if (!r) return { x: window.innerWidth / 2, y: window.innerHeight / 2, k: 1 };
    const k = r.width / TREE_VIEW.w;
    return { x: r.left + x * k, y: r.top + y * k, k };
  }, []);

  // ── Vào cảnh: Đốm Sáng bay tới đỉnh cây, gợi ý chạm
  useEffect(() => {
    const fromPrevious = ember.isPlaced();
    ember.setVisual({ opacity: 1, scale: 1, glow: 1 }, { duration: fromPrevious ? 0.6 : 0.01 });
    if (fromPrevious) void ember.flyTo("tree-star", { duration: 1.5, bend: 0.2 });
    else ember.place("tree-star");
    tl.schedule(() => {
      const s = toScreen(STAR.x, STAR.y);
      setAtmosphere(
        { keyX: s.x / window.innerWidth, keyY: s.y / window.innerHeight, keyRadius: 0.2, keyIntensity: 0.55 },
        { duration: 1.2 },
      );
    }, 1300);
    tl.schedule(() => setHint(true), 1800);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Vẽ toàn bộ bóng đèn cho thời điểm t (giây). */
  const paint = (t: number, forceSpill = false) => {
    const fc = frontCanvasRef.current?.getContext("2d");
    const bc = backCanvasRef.current?.getContext("2d");
    const sc = spillCanvasRef.current?.getContext("2d");
    if (!fc || !bc || !sc) return;
    const st = draw.current;
    const { w, dpr } = st.sizes;
    const k = (w / TREE_VIEW.w) * dpr;
    const W = frontCanvasRef.current!.width;
    const Hh = frontCanvasRef.current!.height;
    fc.clearRect(0, 0, W, Hh);
    bc.clearRect(0, 0, W, Hh);
    // Ánh loang lớn chỉ vẽ trong lúc thắp; khi đèn đã "sống" thì để yên một lớp tĩnh
    const drawSpill = forceSpill || !st.spillFrozen;
    if (drawSpill) sc.clearRect(0, 0, W, Hh);
    sc.globalCompositeOperation = "lighter";
    let allSettled = true;
    const now = performance.now();
    const h = head.get();

    fc.globalCompositeOperation = "lighter";
    bc.globalCompositeOperation = "lighter";
    const halo = softDot(BULB, 0.12);
    const haloGold = softDot(BULB_GOLD, 0.12);
    const core = softDot(CORE, 0.6);
    const spill = softDot(HEAD_RGB, 0.05);

    TREE.bulbs.forEach((b, i) => {
      if (st.litAt[i]! < 0 && h >= b.l) st.litAt[i] = now;
      const at = st.litAt[i]!;
      if (at < 0) return;
      const age = (now - at) / 1000;
      if (age < 0.6) allSettled = false;
      // nảy 0.6 → 1.25 → 1 khi vừa bật
      let pop = 1;
      if (!reduced && age < 0.36) pop = age < 0.18 ? 0.6 + (0.65 * age) / 0.18 : 1.25 - (0.25 * (age - 0.18)) / 0.18;
      const appear = reduced ? Math.min(1, age / 0.6) : Math.min(1, age / 0.12);
      const wave = st.live && !reduced ? 0.78 + 0.22 * Math.sin(t * 1.4 - b.l * 6) : 1;
      const a = appear * wave;
      const ctx = b.front ? fc : bc;
      const depth = b.front ? 1 : 0.42;
      // ánh đèn loang lên lá xung quanh (lớp tĩnh, không theo sóng)
      if (drawSpill && b.front) {
        const S = 30 * k;
        sc.globalAlpha = appear * 0.36;
        sc.drawImage(spill, b.x * k - S, b.y * k - S, S * 2, S * 2);
      }
      const R = (b.gold ? 12 : 10.5) * pop * k;
      ctx.globalAlpha = a * depth;
      ctx.drawImage(b.gold ? haloGold : halo, b.x * k - R, b.y * k - R, R * 2, R * 2);
      const r = 3 * pop * k;
      ctx.globalAlpha = a * depth;
      ctx.drawImage(core, b.x * k - r, b.y * k - r, r * 2, r * 2);
    });

    // "Đầu sáng" chạy dọc dây
    if (h >= 0 && h < 1 && !reduced) {
      const p = strandAt(h);
      const R = 26 * k;
      fc.globalAlpha = 0.85;
      fc.drawImage(softDot(HEAD_RGB, 0.2), p.x * k - R, p.y * k - R, R * 2, R * 2);
      const r = 4 * k;
      fc.globalAlpha = 1;
      fc.drawImage(core, p.x * k - r, p.y * k - r, r * 2, r * 2);
      // vùng sáng và quả châu bám theo đầu sáng
      reveal.set(Math.min(1, (p.y + 60) / TREE_VIEW.h));
      // bụi sáng rơi theo đầu sáng
      if (tier === "full" && now - st.lastDust > 70) {
        st.lastDust = now;
        const sp = toScreen(p.x, p.y);
        fx.dust({ x: sp.x, y: sp.y, count: 2, spread: 4 * sp.k });
      }
      TREE.ornaments.forEach((o, i) => {
        if (st.ornLit[i]) return;
        if (Math.hypot(o.x - p.x, o.y - p.y) < 46 || p.y > o.y + 30) {
          st.ornLit[i] = true;
          setOrnLit((prev) => prev.map((v, j) => (j === i ? true : v)));
        }
      });
    }
    fc.globalAlpha = 1;
    bc.globalAlpha = 1;
    sc.globalAlpha = 1;
    if (st.live && h >= 1 && allSettled) st.spillFrozen = true;
  };

  // ── Canvas đèn: kích thước theo khung cây
  useEffect(() => {
    const back = backCanvasRef.current;
    const front = frontCanvasRef.current;
    const spillC = spillCanvasRef.current;
    if (!back || !front || !spillC) return;
    const maxDpr = tier === "full" ? 2 : 1.5;
    const fit = () => {
      draw.current.sizes = fitCanvas(front, maxDpr);
      fitCanvas(back, maxDpr);
      fitCanvas(spillC, maxDpr);
      paint(performance.now() / 1000, true);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(front);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tier]);

  // Vòng vẽ: chạy khi đang thắp và khi đèn "sống"; reduced chỉ chạy tới khi đèn sáng hẳn
  useRafLoop((_, t) => {
    // khi đèn đã "sống", sóng sáng rất chậm: 30 lần/giây là đủ mượt
    const st = draw.current;
    if (st.live && st.spillFrozen && t - st.lastPaint < 0.032) return;
    st.lastPaint = t;
    paint(t);
    if (reduced && head.get() >= 1 && !draw.current.settledAt) {
      draw.current.settledAt = performance.now();
      // để bóng đèn kịp hiện hết (0.6s) rồi mới dừng vòng vẽ
      tl.schedule(() => setSettled(true), 800);
    }
  }, phase !== "dark" && !settled);

  const lightOrnamentsAll = () => {
    draw.current.ornLit = draw.current.ornLit.map(() => true);
    setOrnLit(TREE.ornaments.map(() => true));
  };

  // ── Thắp sáng
  const light = () => {
    if (phase !== "dark") {
      skip();
      return;
    }
    setPhase("lighting");
    setHint(false);
    vibrate();
    dispatch({ type: "LIGHT_TREE" });
    ember.nod();

    const s = toScreen(STAR.x, STAR.y);
    tl.schedule(() => {
      ember.setVisual({ opacity: 0, scale: 0.6 }, { duration: 0.35 });
      audio.chime("starIgnite");
      animate(starOn, 1, { duration: reduced ? 0.6 : 0.9, ease: ease.cinema });
      if (!reduced) {
        fx.rise({ x: s.x, y: s.y, count: 18, spread: 10 * s.k, speed: 40, life: 1.6 });
        flash({ peak: 0.16, inDur: 0.3, hold: 0.05, outDur: 1, origin: { x: s.x, y: s.y } });
      }
    }, 250);

    if (reduced) {
      tl.schedule(() => {
        head.set(1);
        animate(reveal, 1, { duration: 0.8 });
        lightOrnamentsAll();
      }, 400);
    } else {
      tl.schedule(() => {
        flowRef.current = animate(head, 1, {
          duration: 1.9,
          ease: FLOW,
          onComplete: () => {
            reveal.set(1);
            lightOrnamentsAll();
          },
        });
      }, 500);
    }

    tl.schedule(() => {
      const mid = toScreen(200, 300);
      setAtmosphere(
        { ...LIT_ATMOSPHERE, keyX: mid.x / window.innerWidth, keyY: mid.y / window.innerHeight },
        { duration: 2.4 },
      );
      animate(bloom, 1, { duration: 2.2, ease: ease.cinema });
      animate(pool, 1, { duration: 1.8, ease: ease.cinema });
      animate(moonWash, 0.25, { duration: 2, ease: ease.cinema });
    }, 600);
    tl.schedule(() => audio.setScene(2, 0.62, 2), 2000);
    tl.schedule(() => {
      draw.current.live = true;
      setPhase("lit");
    }, 2600);
    // Nút "đi tiếp" chỉ hiện khi lời nhắn đã viết xong (onDone của HandwrittenReveal), P8
    tl.schedule(() => setMessage(true), 2800);
  };

  /** Chạm lần nữa khi đang thắp: hoàn tất ngay, hiện lời nhắn. */
  const skip = () => {
    if (message && cta) return;
    if (flowRef.current && head.get() < 1) flowRef.current.complete();
    reveal.set(1);
    lightOrnamentsAll();
    draw.current.live = true;
    setPhase("lit");
    setInstantText(true);
    setMessage(true);
  };

  const messageDone = () => tl.schedule(() => setCta(true), 400);

  // ── Chạm vào cây trước khi thắp: cây rung khẽ, tuyết rơi, gợi ý mạnh hơn
  const shake = () => {
    if (phase !== "dark") {
      skip();
      return;
    }
    if (!reduced) {
      animate(treeRot, [0, 1.1, -0.9, 0.5, -0.2, 0], { duration: 0.9, ease: "easeOut" });
      const r = stageRef.current?.getBoundingClientRect();
      if (r) fx.snowFall({ x: r.left + r.width / 2, y: r.top + r.height * 0.42, count: 14, spreadX: r.width * 0.22, spreadY: r.height * 0.2 });
    }
    audio.chime("tap");
    setBoost(true);
    setHint(true);
  };

  const pressNext = () => {
    setLeaving(true);
    onComplete();
  };

  const stageStyle: CSSProperties & Record<"--tw", string> = {
    "--tw": TREE_W,
    width: "var(--tw)",
    height: "calc(var(--tw) * 1.4)",
    top: `calc(${TREE_BASE} - var(--tw) * 1.4 * 0.882)`,
  };

  return (
    <div className="relative h-full w-full overflow-hidden">
      {/* Chữ: câu hỏi, rồi lời nhắn viết tay ở cùng vị trí */}
      <motion.div
        className="relative z-20 mx-auto w-full max-w-[560px] safe-px text-center"
        style={{ paddingTop: "max(11svh, calc(env(safe-area-inset-top) + 60px))" }}
        initial={false}
        animate={{ opacity: leaving ? 0 : 1 }}
        transition={{ duration: 0.35, ease: ease.softIn }}
      >
        <div className="relative">
          <motion.p
            className="mx-auto max-w-[20ch] font-display text-lead italic text-cream text-balance"
            initial={{ opacity: 0, y: 8 }}
            animate={message ? { opacity: 0, y: -8 } : { opacity: 1, y: 0 }}
            transition={{ duration: message ? 0.5 : 1, delay: message ? 0 : 0.9, ease: ease.cinema }}
          >
            {c.prompt}
          </motion.p>
          {message ? (
            <div className="absolute inset-x-0 top-0">
              <HandwrittenReveal
                text={c.message}
                start
                instant={instantText}
                delay={0.2}
                charsPerSecond={34}
                onDone={messageDone}
                className="mx-auto max-w-[24ch] font-display text-lead italic text-gold glow-text"
              />
            </div>
          ) : null}
        </div>
      </motion.div>

      {/* Sân khấu cây thông */}
      <div ref={stageRef} className="absolute left-1/2 -translate-x-1/2" style={stageStyle}>
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          initial={{ opacity: groundLate ? 0 : 1 }}
          animate={{ opacity: 1 }}
          transition={{ delay: groundLate ? 0.55 : 0, duration: groundLate ? 0.75 : 0, ease: ease.cinema }}
        >
          <SnowGround className="top-[82%]" />
        </motion.div>

        {/* Ánh trăng lạnh từ trên-trái (dịu đi khi cây sáng) */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute -left-[30%] -top-[10%] h-[80%] w-[110%]"
          style={{
            opacity: moonWash,
            background: "radial-gradient(50% 50% at 40% 40%, rgba(169,190,211,0.10) 0%, rgba(169,190,211,0) 100%)",
          }}
        />
        {/* Quầng ấm phía sau cây */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-[8%] h-[95%] w-[170%] -translate-x-1/2"
          style={{
            opacity: bloom,
            background: "radial-gradient(42% 46% at 50% 52%, rgba(255,196,120,0.22) 0%, rgba(255,196,120,0.08) 55%, rgba(255,196,120,0) 100%)",
          }}
        />
        {/* Ánh vàng hắt trên mặt tuyết dưới gốc */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-[80%] h-[22%] w-[150%] -translate-x-1/2"
          style={{
            opacity: pool,
            scale: poolScale,
            background: "radial-gradient(50% 50% at 50% 45%, rgba(255,205,140,0.3) 0%, rgba(255,205,140,0.1) 45%, rgba(255,205,140,0) 100%)",
          }}
        />

        <motion.div className="absolute inset-0" style={{ rotate: treeRot, transformOrigin: "50% 88%" }}>
          <TreeBack />
          <canvas ref={backCanvasRef} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />
          <TreeFront />
          <canvas ref={spillCanvasRef} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />

          {/* Ánh ấm + viền vàng lan từ trên xuống theo đầu sáng */}
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-0 overflow-hidden"
            style={{
              y: outerY,
              WebkitMaskImage: "linear-gradient(180deg, #000 calc(100% - 70px), transparent 100%)",
              maskImage: "linear-gradient(180deg, #000 calc(100% - 70px), transparent 100%)",
            }}
          >
            <motion.div className="absolute inset-0" style={{ y: innerY }}>
              <TreeWarm />
              <TreeGoldRim />
            </motion.div>
          </motion.div>

          <canvas ref={frontCanvasRef} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />

          {/* Vùng chạm thân cây (rung cây) — không phải nút chính */}
          <div
            aria-hidden
            className="absolute left-[22%] top-[16%] h-[68%] w-[56%] cursor-pointer"
            onPointerDown={(e) => {
              e.stopPropagation();
              shake();
            }}
          />

          {TREE.ornaments.map((o, i) => (
            <OrnamentButton key={i} o={o} lit={ornLit[i]!} treeLit={phase !== "dark"} reduced={reduced} toScreen={toScreen} onDark={shake} />
          ))}

          <MiniGifts />

          {/* Ngôi sao */}
          <div className="absolute" style={starBox}>
            <motion.div className="absolute inset-0" style={{ opacity: glassOpacity }}>
              <StarGlass />
            </motion.div>
            <motion.div className="absolute inset-0" style={{ opacity: starOn, scale: starScale }}>
              <StarLit />
              <div className={`absolute inset-0 ${reduced ? "" : "star-spin"}`}>
                <StarFlare />
              </div>
            </motion.div>
            <span ref={starRef} aria-hidden className="absolute left-1/2 top-1/2 block h-0 w-0">
              <TapRipple show={hint && phase === "dark"} delay={boost ? 0 : 2.2} size={boost ? 96 : 76} />
            </span>
            <button
              type="button"
              onClick={light}
              aria-label="Thắp sáng ngôi sao"
              className="no-callout absolute left-1/2 top-1/2 h-[88px] w-[88px] -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full"
            />
          </div>
        </motion.div>
      </div>

      {/* Gợi ý chạm / nút đi tiếp */}
      <div className="absolute inset-x-0 bottom-0 z-20 flex justify-center safe-pb">
        <SoftFade show={hint && phase === "dark"} as="p" className="hint py-3 text-cream-dim">
          {c.hint}
        </SoftFade>
      </div>
      <motion.div
        className="absolute inset-x-0 bottom-0 z-30 flex justify-center safe-pb"
        initial={false}
        animate={cta && !leaving ? { opacity: 1, y: 0 } : { opacity: 0, y: leaving ? 0 : 12 }}
        transition={{ duration: leaving ? 0.25 : 0.8, ease: ease.cinema }}
        style={{ pointerEvents: cta && !leaving ? "auto" : "none" }}
      >
        <PrimaryButton onPress={pressNext} disabled={!cta || leaving}>
          {c.next}
        </PrimaryButton>
      </motion.div>

      {/* Chạm vào nền trong lúc thắp: hoàn tất nhanh */}
      {phase === "lighting" ? (
        <div aria-hidden className="absolute inset-0 z-[15]" onPointerDown={skip} />
      ) : null}
    </div>
  );
}

/** Một quả châu: treo ở móc, đung đưa khi chạm (sau khi cây sáng). */
function OrnamentButton({
  o,
  lit,
  treeLit,
  reduced,
  toScreen,
  onDark,
}: {
  o: Ornament;
  lit: boolean;
  treeLit: boolean;
  reduced: boolean;
  toScreen: (x: number, y: number) => { x: number; y: number; k: number };
  onDark: () => void;
}) {
  const rot = useMotionValue(0);
  const glow = useMotionValue(0);
  const dir = useRef(1);

  useEffect(() => {
    if (!lit) return;
    const a = animate(glow, [0, 1, 0.75], { duration: 0.9, ease: "easeOut" });
    return () => a.stop();
  }, [lit, glow]);

  const tap = () => {
    if (!treeLit) {
      onDark();
      return;
    }
    dir.current = -dir.current;
    if (!reduced) animate(rot, 0, { ...spring.pendulum, velocity: dir.current * 150 });
    if (o.kind === "heart") {
      audio.chime("heart");
      const p = toScreen(o.x, o.y);
      fx.dust({ x: p.x, y: p.y, count: 10, spread: 8 });
    } else {
      audio.chime("ornament");
    }
  };

  return (
    <motion.div className="absolute" style={{ ...ornamentBox(o), rotate: rot, transformOrigin: "50% 0%" }}>
      <motion.div className="absolute inset-0" style={{ opacity: glow }}>
        <OrnamentGlow />
      </motion.div>
      <OrnamentArt kind={o.kind} />
      <button
        type="button"
        aria-label={o.kind === "heart" ? "Quả châu trái tim" : "Quả châu"}
        tabIndex={treeLit ? 0 : -1}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={tap}
        className="no-callout absolute left-1/2 top-[57%] h-11 w-11 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full"
      />
    </motion.div>
  );
}
