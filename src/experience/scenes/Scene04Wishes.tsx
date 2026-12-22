"use client";

import { AnimatePresence, animate, motion, useMotionValue, useTransform } from "motion/react";
import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { LitBulbs, TreeBack, TreeFront, TreeGoldRim, TreeWarm } from "@/components/art/ChristmasTree";
import { GiftTagCard, PinnedStar, TAG_HOLE_Y, type TagMotif } from "@/components/art/GiftTag";
import { Snowflake } from "@/components/art/Snowflake";
import { SnowGround } from "@/components/art/SnowGround";
import { WishBoxDreamy, WishBoxGentle, WishBoxPlayful } from "@/components/art/WishBoxes";
import { SoftFade } from "@/components/text/SoftFade";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { TapRipple } from "@/components/ui/TapHint";
import { giftConfig } from "@/config/gift.config";
import { audio } from "@/lib/audio/AudioEngine";
import { TREE_BOTTOM, TREE_VIEW } from "@/lib/art/tree";
import { fx } from "@/lib/canvas/fx";
import { useMotionTier } from "@/lib/device/motionTier";
import { ember } from "@/lib/ember/EmberController";
import { cubicBezierPoint } from "@/lib/math";
import { ease, spring } from "@/lib/motion/tokens";
import { useTimeline } from "@/lib/motion/useTimeline";
import { setAtmosphere } from "@/lib/scene/SceneDirector";
import { useExperience } from "../ExperienceProvider";
import type { SceneProps } from "./types";

/**
 * Scene 04 — Little Wishes (STORYBOARD.md S04, ANIMATION_SPEC.md §6.3).
 * Máy quay đã lia xuống gốc cây: cành dưới cùng (đèn vẫn sáng) ở mép trên, ba hộp quà trên tuyết.
 * Mở hộp theo thứ tự tùy ý; thẻ quà kraft treo từ cành, thả xuống và đung đưa.
 * Mỗi lời chúc có tính cách riêng: #1 tinh nghịch, #2 mơ mộng, #3 dịu dàng.
 * Mở đủ ba: ba thẻ nhỏ treo cạnh nhau, ba hộp cùng sáng một nhịp, rồi nút đi tiếp.
 */

type Idx = 0 | 1 | 2;
const MOTIFS: TagMotif[] = ["sparkle", "star", "snowflake"];
const BOXES = [WishBoxPlayful, WishBoxDreamy, WishBoxGentle] as const;
/** Thẻ bắt đầu thả xuống sau khi hộp mở (giây) */
const TAG_DELAY = [0.3, 0.55, 0.85] as const;
/** Hiệu ứng lần mở đầu kết thúc + thời gian đọc lời chúc cuối (ms), rồi mới gom ba thẻ */
const FINISH_MS = [4300, 6200, 6600] as const;
/**
 * Bộ sưu tập ba thẻ (P8): treo so le như một chùm thẻ, tỷ lệ đủ lớn để chữ ≥ 12px
 * (thay cho ba thẻ 0.4× xếp ngang, chữ chỉ ~7px). Dùng chính dải trống giữa cành cây và hàng hộp.
 */
const SMALL_SCALE = 0.66;
/** Lệch ngang theo bề rộng thẻ, và thứ tự độ dài dây (0 ngắn nhất). */
const SMALL_X = [-0.27, 0.27, 0] as const;
const SMALL_RANK = [0, 1, 2] as const;
/** Vẽ thẻ thấp nhất trước để dây của nó chui sau hai thẻ kia. */
const SMALL_ORDER = [2, 0, 1] as const;
const SMALL_BASE = "(var(--tagtop) - var(--pivot)) * 0.3";
/** Khoảng cách dọc giữa các thẻ: chia đều phần còn lại tới mép trên hàng hộp (trừ chiều cao một thẻ nhỏ). */
const SMALL_STEP = `max(0px, (var(--rowb) - var(--bw) * 1.1667 - 18px - var(--pivot) - ${SMALL_BASE} - var(--tagw) * ${(0.47 * SMALL_SCALE).toFixed(3)}) / 2)`;

/** Bố cục (CSS): dải cành cây ở trên, thẻ treo ở giữa, hàng hộp trên tuyết, nút ở đáy. */
const LAYOUT = {
  "--band": "clamp(92px, 17svh, 170px)",
  "--foot": "calc(max(28px, calc(env(safe-area-inset-bottom) + 16px)) + 52px + 30px)",
  "--bw": "min(29vw, 150px, 17svh)",
  "--tagw": "min(72vw, 300px)",
  "--treew": "min(max(150vw, 640px), 1500px)",
  "--rowb": "calc(100svh - var(--foot))",
  "--pivot": "calc(var(--band) * 0.6)",
  "--tagtop": "calc(var(--band) + max(8px, (100svh - var(--band) - var(--foot) - var(--bw) * 1.1667 - 175px) * 0.58))",
} as Record<string, string>;

/** Khung cây: dịch lên để mép dưới tán lá (TREE_BOTTOM) nằm đúng ở --band. */
const TREE_FRAME: CSSProperties = {
  left: "50%",
  width: "var(--treew)",
  height: "calc(var(--treew) * 1.4)",
  marginLeft: "calc(var(--treew) / -2)",
  top: `calc(var(--band) - var(--treew) * 1.4 * ${(TREE_BOTTOM / TREE_VIEW.h).toFixed(4)})`,
  WebkitMaskImage: "linear-gradient(180deg, #000 78%, transparent 86%)",
  maskImage: "linear-gradient(180deg, #000 78%, transparent 86%)",
};

type BigTag = { key: string; index: Idx; first: boolean };

export function Scene04Wishes({ onComplete }: SceneProps) {
  const c = giftConfig.wishes;
  const tier = useMotionTier();
  const reduced = tier === "reduced";
  const tl = useTimeline();
  const { dispatch } = useExperience();

  const [opened, setOpened] = useState<[boolean, boolean, boolean]>([false, false, false]);
  const [big, setBig] = useState<BigTag | null>(null);
  const [collection, setCollection] = useState(0); // 0 = ẩn; >0 = khóa của lần hiện
  const [allDone, setAllDone] = useState(false);
  const [cta, setCta] = useState(false);
  const [entered, setEntered] = useState(false);

  const g0 = useMotionValue(0);
  const g1 = useMotionValue(0);
  const g2 = useMotionValue(0);
  const glows = [g0, g1, g2] as const;
  const b0 = useRef<HTMLButtonElement>(null);
  const b1 = useRef<HTMLButtonElement>(null);
  const b2 = useRef<HTMLButtonElement>(null);
  const boxRefs = [b0, b1, b2] as const;
  const [lastTap, setLastTap] = useState(-1000);

  // Đốm Sáng đang là ngôi sao trên đỉnh cây (ngoài khung): giữ ẩn trong cảnh này.
  useEffect(() => {
    ember.setVisual({ opacity: 0 }, { duration: 0.4 });
    tl.schedule(() => setEntered(true), 900);
    return () => setAtmosphere({ snowTimeScale: 1 }, { duration: 0.6 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** `stamp` (event.timeStamp) làm khóa: mỗi lần thả là một thẻ mới. */
  const showBig = (index: Idx, first: boolean, stamp: number) => {
    setCollection(0);
    setBig({ key: `${index}-${Math.round(stamp)}`, index, first });
  };

  // chỉ được lên lịch một lần: lúc hộp cuối cùng được mở lần đầu
  const finish = (stamp: number) => {
    setBig(null);
    setCollection(Math.round(stamp) + 1);
    setAllDone(true);
    tl.schedule(() => {
      audio.chime("wishesDone");
      glows.forEach((g, i) =>
        tl.track(animate(g, [g.get(), 1, 0.55], { duration: reduced ? 0.6 : 1.6, delay: reduced ? 0 : i * 0.08, ease: ease.breath })),
      );
    }, reduced ? 200 : 650);
    tl.schedule(() => setCta(true), reduced ? 900 : 2100);
  };

  const tapBox = (i: Idx, stamp: number) => {
    if (stamp - lastTap < 320) return; // chạm dồn dập: bỏ qua nhịp quá sát
    setLastTap(stamp);

    if (opened[i]) {
      showBig(i, false, stamp);
      audio.chime("tap");
      return;
    }

    const next = opened.map((v, j) => v || j === i) as [boolean, boolean, boolean];
    setOpened(next);
    dispatch({ type: "OPEN_WISH", index: i });
    showBig(i, true, stamp);

    const r = boxRefs[i].current?.getBoundingClientRect();
    if (i === 0) {
      audio.chime("wishPop");
      if (r && !reduced) tl.schedule(() => fx.confetti({ x: r.left + r.width * 0.54, y: r.top + r.height * 0.3, count: 24, range: 80 }), 110);
    } else if (i === 1) {
      tl.schedule(() => audio.chime("wishDream"), reduced ? 0 : 420);
    } else {
      audio.chime("wishWarm");
      setAtmosphere({ snowTimeScale: 0.7 }, { duration: 0.8 });
      tl.schedule(() => setAtmosphere({ snowTimeScale: 1 }, { duration: 1.4 }), 3000);
    }
    tl.track(
      animate(glows[i], 0.8, {
        duration: reduced ? 0.4 : 1.1,
        delay: reduced ? 0 : [0.25, 0.6, 0.95][i],
        ease: ease.cinema,
      }),
    );
    if (!reduced && r && i !== 0) {
      tl.schedule(() => fx.rise({ x: r.left + r.width / 2, y: r.top + r.height * 0.62, count: 8, spread: r.width * 0.25, speed: 40, life: 1.6 }), i === 1 ? 750 : 1100);
    }

    if (next.every(Boolean)) tl.schedule(() => finish(stamp), reduced ? 3200 : FINISH_MS[i]);
  };

  /** Chạm thẻ lớn: khi đã mở đủ thì quay về bộ ba thẻ nhỏ. */
  const tapBigTag = (stamp: number) => {
    if (!allDone) return false;
    setBig(null);
    setCollection(Math.round(stamp) + 1);
    return true;
  };

  const anyOpened = opened.some(Boolean);

  return (
    <div className="relative h-full w-full overflow-hidden" style={LAYOUT}>
      {/* Ánh ấm hắt xuống từ cây, và vũng sáng sau hàng hộp */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[55%]"
        style={{ background: "radial-gradient(70% 60% at 50% 0%, rgba(255,200,130,0.14), rgba(255,200,130,0) 100%)" }}
      />
      <SnowGround style={{ top: "calc(var(--rowb) - 34px - 3.5svh)" }} />
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 h-[30svh] w-[130vw] -translate-x-1/2"
        style={{
          top: "calc(var(--rowb) - var(--bw) * 1.1667 - 6svh)",
          background: "radial-gradient(45% 50% at 50% 60%, rgba(255,205,140,0.16), rgba(255,205,140,0) 100%)",
        }}
      />

      {/* Cành dưới cùng: lớp sau (thẻ treo nằm giữa lớp sau và lớp trước, nên dây "chui" vào tán lá) */}
      <div aria-hidden className="pointer-events-none absolute" style={TREE_FRAME}>
        <TreeBack />
        <LitBulbs layer="back" minY={300} />
      </div>

      {/* Tiêu đề khi chưa mở hộp nào */}
      <div className="absolute inset-x-0 z-10 safe-px text-center" style={{ top: "calc(var(--tagtop) + 6px)" }}>
        <SoftFade show={!anyOpened} delay={0.6} className="mx-auto max-w-[18ch] font-display text-lead italic text-cream text-balance">
          {c.title}
        </SoftFade>
        {c.hint ? (
          <SoftFade show={!anyOpened} delay={1.4} className="caption mt-4 text-cream-dim">
            {c.hint}
          </SoftFade>
        ) : null}
      </div>

      {/* Thẻ quà treo */}
      <div className="absolute inset-0 z-10">
        <AnimatePresence>
          {big ? (
            <HangingTag
              key={`big-${big.key}`}
              index={big.index}
              text={c.items[big.index] ?? ""}
              first={big.first}
              reduced={reduced}
              boxRef={boxRefs[big.index]}
              onTap={tapBigTag}
            />
          ) : null}
          {collection
            ? SMALL_ORDER.map((i) => (
                <HangingTag
                  key={`small-${collection}-${i}`}
                  index={i}
                  text={c.items[i] ?? ""}
                  first={false}
                  small
                  reduced={reduced}
                  delay={0.35 + SMALL_RANK[i] * 0.14}
                  boxRef={boxRefs[i]}
                  onTap={(stamp) => {
                    showBig(i, false, stamp);
                    return true;
                  }}
                />
              ))
            : null}
        </AnimatePresence>
      </div>

      {/* Cành dưới cùng: lớp trước, ánh ấm, đèn "thở" */}
      <div aria-hidden className="pointer-events-none absolute z-20" style={TREE_FRAME}>
        <TreeFront />
        <TreeWarm />
        <TreeGoldRim />
        <div className={`absolute inset-0 ${reduced ? "" : "bulb-wave"}`}>
          <LitBulbs layer="front" phase={0} minY={300} />
        </div>
        <div className={`absolute inset-0 ${reduced ? "" : "bulb-wave-late"}`}>
          <LitBulbs layer="front" phase={1} minY={300} />
        </div>
      </div>

      {/* Ba hộp quà */}
      <div
        className="absolute inset-x-0 z-10 flex items-end justify-center gap-[clamp(6px,3.5vw,40px)]"
        style={{ top: "calc(var(--rowb) - var(--bw) * 1.1667)" }}
      >
        {BOXES.map((Box, k) => {
          const i = k as Idx;
          return (
            <motion.button
              key={i}
              ref={boxRefs[i]}
              type="button"
              aria-label={opened[i] ? `Xem lại lời chúc thứ ${i + 1}` : `Mở món quà thứ ${i + 1}`}
              onClick={(e) => tapBox(i, e.timeStamp)}
              whileTap={reduced ? undefined : { scale: 0.96 }}
              transition={spring.press}
              className="no-callout relative block cursor-pointer"
              style={{ width: "var(--bw)", aspectRatio: "120 / 140", transformOrigin: "50% 92%" }}
            >
              <Box open={opened[i]} reduced={reduced} glow={glows[i]} />
              {i === 1 ? (
                <span aria-hidden className="absolute left-1/2 top-[70%] block h-0 w-0">
                  <TapRipple show={entered && !anyOpened} delay={2.6} size={70} />
                </span>
              ) : null}
            </motion.button>
          );
        })}
      </div>

      {/* Chấm đếm */}
      <div
        aria-hidden
        className="absolute inset-x-0 z-10 flex justify-center gap-[10px]"
        style={{ top: "calc(var(--rowb) + 12px)" }}
      >
        {opened.map((o, i) => (
          <span
            key={i}
            className="block h-[6px] w-[6px] rounded-full transition-[background-color,box-shadow,opacity] duration-700"
            style={{
              background: o ? "#E8C887" : "transparent",
              boxShadow: o ? "0 0 8px rgba(255,217,138,0.7)" : "inset 0 0 0 1px rgba(255,245,230,0.4)",
            }}
          />
        ))}
      </div>

      {/* Nút đi tiếp */}
      <motion.div
        className="absolute inset-x-0 bottom-0 z-30 flex justify-center safe-pb"
        initial={false}
        animate={cta ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
        transition={{ duration: 0.8, ease: ease.cinema }}
        style={{ pointerEvents: cta ? "auto" : "none" }}
      >
        <PrimaryButton onPress={onComplete} disabled={!cta}>
          {c.next}
        </PrimaryButton>
      </motion.div>
    </div>
  );
}

/* ───────────────────────── Thẻ quà treo trên dây ───────────────────────── */

function HangingTag({
  index,
  text,
  first,
  small = false,
  reduced,
  delay,
  boxRef,
  onTap,
}: {
  index: Idx;
  text: string;
  first: boolean;
  small?: boolean;
  reduced: boolean;
  delay?: number;
  boxRef: RefObject<HTMLButtonElement | null>;
  /** Trả về true nếu cảnh đã xử lý (không cần đung đưa). */
  onTap: (stamp: number) => boolean;
}) {
  const tl = useTimeline();
  const play = first && !reduced && !small;
  const [dim, setDim] = useState(index === 1 && play);
  const [pinned, setPinned] = useState(index === 1 && !play);
  const [flight, setFlight] = useState<{ dx: number; dy: number } | null>(null);
  const [flake, setFlake] = useState<{ state: "fall" | "melt"; startY: number } | null>(null);
  const backlight = useMotionValue(index === 2 && !play ? 0.6 : 0);
  const swing = useMotionValue(0);
  const dir = useRef(1);
  const pinRef = useRef<HTMLSpanElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const d = delay ?? TAG_DELAY[index];
  const string = small ? `calc(${SMALL_BASE} + ${SMALL_RANK[index]} * ${SMALL_STEP})` : "calc(var(--tagtop) - var(--pivot))";

  // Hiệu ứng riêng của lần mở đầu
  useEffect(() => {
    if (!play) return;
    if (index === 1) {
      // ngôi sao nhỏ bay từ hộp lên, ghim vào góc thẻ
      tl.schedule(() => {
        const pin = pinRef.current?.getBoundingClientRect();
        const box = boxRef.current?.getBoundingClientRect();
        if (!pin || !box) {
          setPinned(true);
          setDim(false);
          return;
        }
        setFlight({ dx: box.left + box.width * 0.52 - pin.left, dy: box.top + box.height * 0.7 - pin.top });
      }, (d + 0.4) * 1000);
    } else if (index === 2) {
      tl.schedule(() => {
        // rơi từ phía trên mép màn hình xuống tâm thẻ
        const r = cardRef.current?.getBoundingClientRect();
        setFlake({ state: "fall", startY: -((r ? r.top + r.height / 2 : 300) + 70) });
      }, (d + 0.15) * 1000);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onStarArrive = () => {
    setFlight(null);
    setPinned(true);
    audio.chime("wishPin");
    const p = pinRef.current?.getBoundingClientRect();
    if (p) fx.tapSparkle(p.left, p.top);
    tl.schedule(() => setDim(false), 120);
  };

  const onFlakeLand = () => {
    setFlake((f) => (f ? { ...f, state: "melt" } : f));
    audio.chime("wishMelt");
    const r = cardRef.current?.getBoundingClientRect();
    if (r) fx.rise({ x: r.left + r.width / 2, y: r.top + r.height / 2, count: 20, spread: r.width * 0.22, speed: 36, life: 2 });
    tl.track(animate(backlight, 0.6, { duration: 1.4, ease: ease.cinema }));
  };

  const tap = (stamp: number) => {
    if (onTap(stamp)) return;
    if (reduced) return;
    dir.current = -dir.current;
    tl.track(animate(swing, 0, { ...spring.pendulum, velocity: dir.current * 40 }));
    audio.chime("tap");
  };

  const ySpring =
    index === 0 && first
      ? { ...spring.pop, delay: d }
      : index === 2 && first
        ? { type: "spring" as const, stiffness: 70, damping: 15, mass: 1, delay: d }
        : { type: "spring" as const, stiffness: 150, damping: 18, mass: 1, delay: d };
  const startAngle = small ? 5 : index === 2 ? 5 : 8;

  return (
    <motion.div
      className="absolute"
      style={{
        top: "var(--pivot)",
        left: small ? `calc(50% + ${SMALL_X[index]} * var(--tagw))` : "50%",
        width: "var(--tagw)",
        marginLeft: "calc(var(--tagw) / -2)",
        transformOrigin: "50% 0",
      }}
      initial={reduced ? { opacity: 0 } : { y: "-150%", rotate: startAngle, opacity: 1 }}
      animate={
        reduced
          ? { opacity: 1, transition: { duration: 0.5, delay: Math.min(d, 0.4) } }
          : { y: "0%", rotate: 0, opacity: 1, transition: { y: ySpring, rotate: { ...spring.pendulum, delay: d } } }
      }
      exit={
        reduced
          ? { opacity: 0, transition: { duration: 0.3 } }
          : { y: "-150%", transition: { duration: 0.5, ease: ease.softIn } }
      }
    >
      <motion.div style={{ rotate: swing, transformOrigin: "50% 0" }}>
        {/* sợi dây: từ cành xuống tới lỗ xỏ */}
        <div
          aria-hidden
          className="absolute left-1/2 top-0 w-px -translate-x-1/2"
          style={{
            height: `calc(${string} + ${TAG_HOLE_Y - 5}px)`,
            background: "linear-gradient(180deg, rgba(201,176,138,0.25), rgba(214,190,150,0.85) 30%, rgba(214,190,150,0.9))",
          }}
        />
        <div style={{ paddingTop: string }}>
          <button
            type="button"
            onClick={(e) => tap(e.timeStamp)}
            aria-label={text}
            className="no-callout relative block w-full cursor-pointer text-left"
            style={small ? { transform: `scale(${SMALL_SCALE})`, transformOrigin: `50% ${TAG_HOLE_Y}px` } : undefined}
          >
            <GiftTagCard
              index={index}
              text={text}
              motif={MOTIFS[index]!}
              dimWords={dim}
              starPinned={pinned}
              backlight={index === 2 ? backlight : undefined}
              pinRef={pinRef}
              cardRef={cardRef}
              pinSlot={flight ? <FlyingStar dx={flight.dx} dy={flight.dy} onArrive={onStarArrive} /> : null}
              centerSlot={flake ? <FallingFlake state={flake.state} startY={flake.startY} onLand={onFlakeLand} /> : null}
            />
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

/** Ngôi sao nhỏ bay theo đường cong từ hộp tới điểm ghim (tọa độ cục bộ tại điểm ghim). */
function FlyingStar({ dx, dy, onArrive }: { dx: number; dy: number; onArrive: () => void }) {
  const p = useMotionValue(0);
  const ref = useRef<HTMLSpanElement>(null);
  const x = useTransform(p, (t) => cubicBezierPoint(dx, dx, 70, 0, t));
  const y = useTransform(p, (t) => cubicBezierPoint(dy, dy * 0.2, -80, 0, t));
  const arrive = useRef(onArrive);
  useEffect(() => {
    arrive.current = onArrive;
  }, [onArrive]);

  useEffect(() => {
    let last = 0;
    const unsub = p.on("change", () => {
      const now = performance.now();
      if (now - last < 34 || !ref.current) return;
      last = now;
      const r = ref.current.getBoundingClientRect();
      fx.dust({ x: r.left + r.width / 2, y: r.top + r.height / 2, count: 2, spread: 2 });
    });
    const a = animate(p, 1, { duration: 1.05, ease: [0.45, 0, 0.3, 1], onComplete: () => arrive.current() });
    return () => {
      unsub();
      a.stop();
    };
  }, [p]);

  return (
    <motion.span ref={ref} className="absolute -left-[11px] -top-[11px] block h-[22px] w-[22px]" style={{ x, y }}>
      <PinnedStar className="h-full w-full" />
    </motion.span>
  );
}

/** Bông tuyết lớn rơi chậm xuống tâm thẻ rồi tan thành ánh vàng (tọa độ cục bộ tại tâm thẻ). */
function FallingFlake({ state, startY, onLand }: { state: "fall" | "melt"; startY: number; onLand: () => void }) {
  const land = useRef(onLand);
  useEffect(() => {
    land.current = onLand;
  }, [onLand]);

  return (
    <motion.span
      className="absolute -left-[28px] -top-[28px] block h-[56px] w-[56px]"
      initial={{ y: startY, rotate: 0, scale: 1, opacity: 0 }}
      animate={
        state === "fall"
          ? {
              y: 0,
              rotate: 90,
              scale: 1.5,
              opacity: [0, 1, 1],
              transition: { duration: 1.8, ease: [0.3, 0, 0.35, 1], opacity: { duration: 1.8, times: [0, 0.15, 1] } },
            }
          : { y: 0, rotate: 100, scale: 1.75, opacity: 0, transition: { duration: 0.55, ease: "easeOut" } }
      }
      onAnimationComplete={() => {
        if (state === "fall") land.current();
      }}
    >
      <Snowflake className="h-full w-full" />
    </motion.span>
  );
}
