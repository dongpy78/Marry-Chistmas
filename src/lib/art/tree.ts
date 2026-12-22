import { mulberry32 } from "@/lib/math";

/**
 * Hình học cây thông lớn (DESIGN_SYSTEM.md §8.2, ANIMATION_SPEC.md §6.2).
 * Sinh bằng code với seed cố định (2026), chạy một lần khi nạp module, nên server và client
 * cho cùng kết quả. Đầu ra là chuỗi path tĩnh + tọa độ bóng đèn / quả châu.
 *
 * Hệ tọa độ: viewBox 0 0 400 560. Ngọn ở (≈204, 62), chân tán lá ở y = 468, gốc ở y ≈ 494.
 * Cây gồm 6 tầng; mỗi tầng là một "quạt" các chùm cành rủ (bough) có mép dưới là các múi lá
 * và nét lá kim. Ba lớp độ sâu: sau (tối), cạnh, trước (sáng hơn ở mặt trên).
 */

export const TREE_VIEW = { w: 400, h: 560 } as const;
export const TREE_TOP = 62;
export const TREE_BOTTOM = 468;
export const TREE_GROUND = 494;
const H = TREE_BOTTOM - TREE_TOP;
const W_MAX = 128;
const CX = 200;
/** Ngọn nghiêng nhẹ ~2° cho tự nhiên. */
const LEAN = 6;

export const STAR = { x: CX + LEAN, y: 44 } as const;

type P = { x: number; y: number };

const f = (n: number) => n.toFixed(1);

/** Trục cây (x) tại độ cao y: ngọn lệch nhẹ. */
export function axisX(y: number) {
  const t = Math.min(1, Math.max(0, (y - TREE_TOP) / H));
  return CX + LEAN * (1 - t) * (1 - t);
}

/** Nửa bề rộng silhouette tại độ cao y. */
export function halfWidth(y: number) {
  const t = Math.min(1, Math.max(0, (y - TREE_TOP) / H));
  return W_MAX * (0.05 + 0.95 * Math.pow(t, 0.9));
}

type Bough = {
  d: string;
  /** Mép trên (cubic) để vẽ viền ánh trăng / ánh vàng */
  rim: string;
  glint: string;
  /** Tuyết đọng trên mặt cành (có thể rỗng) */
  snow: string;
  needles: string;
};

/** Một chùm cành rủ từ điểm gắn A tới ngọn T, bề dày w. */
function bough(A: P, T: P, w: number, rand: () => number, opts: { rim: "moon" | "none"; snow: boolean }): Bough {
  const dx = T.x - A.x;
  const dy = T.y - A.y;
  const len = Math.hypot(dx, dy) || 1;
  const u = { x: dx / len, y: dy / len };
  // pháp tuyến hướng lên trên (mặt trên của cành)
  let n = { x: -u.y, y: u.x };
  if (n.y > 0) n = { x: -n.x, y: -n.y };

  // cành nhô lên khỏi thân rồi rủ xuống ở ngọn: mép trên cong "vai", không phải đường chéo thẳng
  const C1 = { x: A.x + dx * 0.3 + n.x * len * 0.21, y: A.y + dy * 0.3 + n.y * len * 0.21 };
  const C2 = { x: A.x + dx * 0.72 + n.x * len * 0.11, y: A.y + dy * 0.72 + n.y * len * 0.11 };

  const spine = (s: number): P => {
    const arch = Math.sin(Math.PI * s) * len * 0.09;
    return { x: A.x + dx * s + n.x * arch, y: A.y + dy * s + n.y * arch };
  };
  const width = (s: number) => w * (0.35 + 0.65 * Math.sin(Math.PI * (0.2 + 0.7 * s)));
  // mép dưới: múi lá rủ xuống (pháp tuyến ngược + trọng lực)
  const lower = (s: number, k: number): P => {
    const p = spine(s);
    const ww = width(s) * k;
    return { x: p.x - n.x * ww + u.x * ww * 0.12, y: p.y - n.y * ww + ww * 0.28 };
  };

  const m = Math.max(4, Math.min(9, Math.round(len / 13)));
  let d = `M${f(A.x)},${f(A.y)} C${f(C1.x)},${f(C1.y)} ${f(C2.x)},${f(C2.y)} ${f(T.x)},${f(T.y)}`;
  let needles = "";
  // các múi lá đi từ ngọn về gốc
  let prev = 1;
  for (let i = 1; i <= m; i++) {
    const s = 1 - i / m;
    const mid = (prev + s) / 2;
    const tip = lower(mid, 0.95 + rand() * 0.3);
    const valley = lower(s, 0.55 + rand() * 0.1);
    d += ` Q${f(tip.x)},${f(tip.y)} ${f(valley.x)},${f(valley.y)}`;
    // 2–3 nét lá kim ở đầu múi, xiên xuống và ra ngoài
    const count = 2 + (rand() < 0.5 ? 1 : 0);
    for (let j = 0; j < count; j++) {
      const base = lower(mid, 0.55 + rand() * 0.2);
      const l = 5 + rand() * 5;
      const ang = Math.atan2(-n.y * 0.8 + 0.7, -n.x * 0.8 + u.x * 0.3) + (j - 1) * 0.35 + (rand() - 0.5) * 0.2;
      needles += `M${f(base.x)},${f(base.y)} l${f(Math.cos(ang) * l)},${f(Math.sin(ang) * l)}`;
    }
    prev = s;
  }
  d += ` L${f(A.x)},${f(A.y)} Z`;
  // chùm lá kim ở ngọn cành
  for (let j = -1; j <= 1; j++) {
    const ang = Math.atan2(u.y, u.x) + j * 0.32;
    const l = 6 + rand() * 4;
    needles += `M${f(T.x - u.x * 2)},${f(T.y - u.y * 2)} l${f(Math.cos(ang) * l)},${f(Math.sin(ang) * l)}`;
  }

  // viền sáng: chỉ một đoạn ở phần ngoài mép trên (ánh trăng từ trên-trái chỉ chạm cành hướng trái)
  const rim = opts.rim === "moon" ? segment(A, C1, C2, T, 0.3 + rand() * 0.1, 0.85) : "";
  // viền vàng khi đèn sáng: đoạn ngắn gần ngọn, mọi cành
  const glint = segment(A, C1, C2, T, 0.5 + rand() * 0.1, 0.92);

  // tuyết đọng: dải mảnh bám theo mép trên, dày ở giữa
  let snow = "";
  if (opts.snow) {
    const top: P[] = [];
    const bot: P[] = [];
    const s0 = 0.5 + rand() * 0.08;
    const s1 = 0.7 + rand() * 0.08;
    const th = 1.4 + rand() * 1.6;
    for (let i = 0; i <= 8; i++) {
      const t = s0 + ((s1 - s0) * i) / 8;
      const p = cubic(A, C1, C2, T, t);
      const k = Math.sin((Math.PI * i) / 8);
      top.push({ x: p.x + n.x * 1.1, y: p.y + n.y * 1.1 });
      bot.push({ x: p.x - n.x * th * k, y: p.y - n.y * th * k + th * k * 0.3 });
    }
    snow = `M${top.map((p) => `${f(p.x)},${f(p.y)}`).join(" L")} L${bot
      .reverse()
      .map((p) => `${f(p.x)},${f(p.y)}`)
      .join(" L")} Z`;
  }

  return { d, rim, glint, snow, needles };
}

/** Đoạn [t0, t1] của một đường cubic, dạng path. */
function segment(a: P, b: P, c: P, d: P, t0: number, t1: number) {
  const pts: string[] = [];
  for (let i = 0; i <= 6; i++) {
    const p = cubic(a, b, c, d, t0 + ((t1 - t0) * i) / 6);
    pts.push(`${f(p.x)},${f(p.y)}`);
  }
  return `M${pts.join(" L")}`;
}

function mix(a: P, b: P, t: number): P {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}
function cubic(a: P, b: P, c: P, d: P, t: number): P {
  const ab = mix(a, b, t);
  const bc = mix(b, c, t);
  const cd = mix(c, d, t);
  return mix(mix(ab, bc, t), mix(bc, cd, t), t);
}

/** Khối tối bên trong mỗi tầng: lấp khe giữa các chùm cành, tạo chiều sâu. */
function tierMass(yTop: number, yBot: number, hwB: number) {
  const ax = axisX(yTop);
  const bx = axisX(yBot);
  return `M${f(ax)},${f(yTop)} Q${f(bx - hwB * 0.45)},${f(yTop + (yBot - yTop) * 0.5)} ${f(bx - hwB * 0.9)},${f(yBot)} Q${f(bx)},${f(yBot + (yBot - yTop) * 0.12)} ${f(bx + hwB * 0.9)},${f(yBot)} Q${f(bx + hwB * 0.45)},${f(yTop + (yBot - yTop) * 0.5)} ${f(ax)},${f(yTop)} Z`;
}

const TIER_TOP = [0, 0.09, 0.2, 0.33, 0.47, 0.62, 0.77];
const TIER_BOT = [0.15, 0.28, 0.41, 0.55, 0.69, 0.84, 1.0];
const TIER_BOUGHS = [5, 6, 7, 8, 9, 10, 10];

export type TreeGeometry = {
  /** Mỗi chùm cành một path, để gradient sáng/tối áp theo từng chùm */
  back: string[];
  mass: string;
  side: string[];
  front: string[];
  /** Hợp toàn bộ tán lá (để phủ ánh ấm lên cây khi thắp) */
  silhouette: string;
  needles: string;
  rim: string;
  glint: string;
  snow: string;
  trunk: string;
  wireFront: string;
  wireBack: string;
  /** Các điểm của dây (để tìm "đầu sáng" theo chiều dài) */
  strand: { x: number; y: number; l: number }[];
  bulbs: Bulb[];
  ornaments: Ornament[];
};

/** `l`: vị trí theo chiều dài dây (0 = ngọn, 1 = gốc). */
export type Bulb = { x: number; y: number; l: number; front: boolean; gold: boolean };
export type OrnamentKind = "berry" | "gold" | "glass" | "heart";
export type Ornament = { x: number; y: number; r: number; kind: OrnamentKind; s: number };

function build(): TreeGeometry {
  const rand = mulberry32(2026);
  const back: string[] = [];
  const mass: string[] = [];
  const side: string[] = [];
  const front: string[] = [];
  let needles = "";
  let rim = "";
  let glint = "";
  let snow = "";

  // ── Lớp sau: các chùm cành tối ló ra giữa các chùm phía trước (vẽ từ dưới lên)
  for (let k = TIER_TOP.length - 1; k >= 0; k--) {
    const yT = TREE_TOP + H * TIER_TOP[k]!;
    const yB = TREE_TOP + H * TIER_BOT[k]!;
    const th = yB - yT;
    const hwB = halfWidth(yB) * 1.05;
    const n = TIER_BOUGHS[k]! - 1;
    for (let i = 0; i < n; i++) {
      const uu = -1 + (2 * (i + 0.5)) / n + (rand() - 0.5) * 0.1;
      const ax = axisX(yT) + uu * hwB * 0.15;
      const A = { x: ax, y: yT + th * (0.1 + 0.15 * (1 - Math.abs(uu))) };
      const T = { x: axisX(yB) + uu * hwB, y: yB + th * (0.02 + 0.1 * Math.pow(Math.abs(uu), 1.5)) - th * 0.06 };
      const b = bough(A, T, th * (0.22 + rand() * 0.08), rand, { rim: "none", snow: false });
      back.push(b.d);
    }
  }

  // ── Lớp trước: mỗi tầng = khối tối + quạt chùm cành (ngoài trước, giữa sau cùng)
  for (let k = TIER_TOP.length - 1; k >= 0; k--) {
    const yT = TREE_TOP + H * TIER_TOP[k]!;
    const yB = TREE_TOP + H * TIER_BOT[k]!;
    const th = yB - yT;
    const hwB = halfWidth(yB);
    mass.push(tierMass(yT + th * 0.05, yB - th * 0.08, hwB));
    const n = TIER_BOUGHS[k]!;
    const us: number[] = [];
    for (let i = 0; i < n; i++) {
      const base = -1 + (2 * i) / (n - 1);
      const jitter = i === 0 || i === n - 1 ? 0 : (rand() - 0.5) * 0.16;
      us.push(Math.max(-1, Math.min(1, base + jitter)) * 0.98);
    }
    us.sort((a, b) => Math.abs(b) - Math.abs(a));
    for (const uu of us) {
      const au = Math.abs(uu);
      const reach = au > 0.6 ? 0.84 + rand() * 0.16 : 0.92 + rand() * 0.08;
      const A = {
        x: axisX(yT) + uu * hwB * 0.18,
        y: yT + th * (0.16 + 0.26 * (1 - au)) + (rand() - 0.5) * th * 0.08,
      };
      const T = {
        x: axisX(yB) + uu * hwB * reach,
        y: yB + th * (0.02 + 0.15 * Math.pow(au, 1.6)) + (rand() - 0.5) * th * 0.07,
      };
      const w = th * (0.2 + 0.13 * (1 - au)) * (0.9 + rand() * 0.2);
      const b = bough(A, T, w, rand, { rim: uu < 0.1 ? "moon" : "none", snow: rand() < 0.22 });
      (au > 0.62 ? side : front).push(b.d);
      needles += b.needles;
      rim += b.rim;
      glint += b.glint;
      snow += b.snow;
    }
  }

  // ── Thân
  const trunk = `M${CX - 11},${TREE_BOTTOM - 22} L${CX - 13},${TREE_GROUND + 2} Q${CX},${TREE_GROUND + 6} ${CX + 13},${TREE_GROUND + 2} L${CX + 11},${TREE_BOTTOM - 22} Z`;

  // ── Dây đèn xoắn ốc (từ ngọn xuống gốc)
  const N = 520;
  const pts: { x: number; y: number; c: number }[] = [];
  for (let i = 0; i <= N; i++) {
    const s = i / N;
    const y0 = TREE_TOP + H * (0.1 + 0.84 * s);
    const r = halfWidth(y0) * 0.86;
    const th = 0.5 + Math.PI * 2 * 3.25 * s;
    const c = Math.cos(th);
    // nhìn hơi từ trên xuống: điểm phía trước thấp hơn, dây võng nhẹ giữa hai vòng
    const y = y0 + r * 0.17 * c + Math.sin(th * 2) * 1.2;
    pts.push({ x: axisX(y0) + r * Math.sin(th), y, c });
  }
  let wireFront = "";
  let wireBack = "";
  let open: "f" | "b" | null = null;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i]!;
    const side2 = p.c >= 0 ? "f" : "b";
    const cmd = open === side2 ? "L" : "M";
    if (side2 === "f") wireFront += `${cmd}${f(p.x)},${f(p.y)}`;
    else wireBack += `${cmd}${f(p.x)},${f(p.y)}`;
    open = side2;
  }

  // Bóng đèn rải đều theo chiều dài dây
  const cum: number[] = [0];
  for (let i = 1; i < pts.length; i++) {
    cum.push(cum[i - 1]! + Math.hypot(pts[i]!.x - pts[i - 1]!.x, pts[i]!.y - pts[i - 1]!.y));
  }
  const total = cum[cum.length - 1]!;
  const BULBS = 46;
  const bulbs: Bulb[] = [];
  let j = 0;
  for (let b = 0; b < BULBS; b++) {
    const target = total * (0.015 + (0.97 * b) / (BULBS - 1));
    while (j < cum.length - 1 && cum[j + 1]! < target) j++;
    const p = pts[j]!;
    bulbs.push({ x: p.x, y: p.y, l: target / total, front: p.c >= -0.08, gold: b % 8 === 3 });
  }

  // ── Quả châu: vị trí chọn tay (theo tỷ lệ chiều cao t và tỷ lệ bề rộng u), tránh dây đèn
  const spec: [number, number, OrnamentKind, number][] = [
    [0.24, -0.42, "berry", 8.5],
    [0.31, 0.5, "gold", 7.5],
    [0.43, -0.58, "glass", 9],
    [0.47, 0.12, "berry", 9.5],
    [0.6, -0.22, "gold", 9],
    [0.53, 0.56, "heart", 8.5],
    [0.74, -0.62, "berry", 10],
    [0.8, 0.28, "glass", 10],
    [0.9, -0.1, "gold", 10],
  ];
  const ornaments: Ornament[] = spec.map(([t, uu, kind, r]) => {
    const y = TREE_TOP + H * t;
    return { x: axisX(y) + uu * halfWidth(y), y, r, kind, s: t };
  });

  return {
    back,
    mass: mass.join(" "),
    side,
    front,
    silhouette: [...side, ...front].join(" "),
    needles,
    rim,
    glint,
    snow,
    trunk,
    wireFront,
    wireBack,
    strand: pts.map((p, i) => ({ x: p.x, y: p.y, l: cum[i]! / total })),
    bulbs,
    ornaments,
  };
}

export const TREE: TreeGeometry = build();

/** Vị trí "đầu sáng" trên dây tại tỷ lệ chiều dài l (0..1): tốc độ đều trên màn hình. */
export function strandAt(l: number): P {
  const pts = TREE.strand;
  const x = Math.min(1, Math.max(0, l));
  let lo = 0;
  let hi = pts.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (pts[mid]!.l < x) lo = mid;
    else hi = mid;
  }
  const a = pts[lo]!;
  const b = pts[hi]!;
  const t = b.l > a.l ? (x - a.l) / (b.l - a.l) : 0;
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}
