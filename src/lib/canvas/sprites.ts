"use client";

/**
 * Sprite render sẵn vào canvas phụ, vẽ lại bằng drawImage (rẻ hơn arc + shadowBlur mỗi frame).
 * Tất cả được cache theo khóa.
 */
const cache = new Map<string, HTMLCanvasElement>();

function make(key: string, size: number, draw: (ctx: CanvasRenderingContext2D, s: number) => void) {
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  if (ctx) draw(ctx, size);
  cache.set(key, c);
  return c;
}

const rgba = (rgb: string, a: number) => `rgba(${rgb},${a})`;

/** Chấm mềm: lõi sáng, rìa mờ. `hardness` 0..1 (1 = mép rõ). */
export function softDot(rgb: string, hardness = 0.35, size = 64) {
  return make(`dot:${rgb}:${hardness}:${size}`, size, (ctx, s) => {
    const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, rgba(rgb, 1));
    g.addColorStop(hardness, rgba(rgb, 0.85));
    g.addColorStop(Math.min(1, hardness + 0.35), rgba(rgb, 0.25));
    g.addColorStop(1, rgba(rgb, 0));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  });
}

/** Bokeh quang học: đĩa gần đều, mép hơi sáng hơn, tắt nhanh ở rìa. */
export function bokehDisc(rgb: string, size = 128) {
  return make(`bokeh:${rgb}:${size}`, size, (ctx, s) => {
    const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, rgba(rgb, 0.55));
    g.addColorStop(0.72, rgba(rgb, 0.62));
    g.addColorStop(0.86, rgba(rgb, 0.8));
    g.addColorStop(0.94, rgba(rgb, 0.3));
    g.addColorStop(1, rgba(rgb, 0));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  });
}

/** Lấp lánh 4 cánh (kiểu ánh sao qua ống kính). */
export function sparkStar(rgb: string, size = 64) {
  return make(`spark:${rgb}:${size}`, size, (ctx, s) => {
    const c = s / 2;
    const halo = ctx.createRadialGradient(c, c, 0, c, c, c * 0.55);
    halo.addColorStop(0, rgba(rgb, 0.9));
    halo.addColorStop(0.3, rgba(rgb, 0.35));
    halo.addColorStop(1, rgba(rgb, 0));
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = rgba(rgb, 0.95);
    const w = s * 0.045;
    for (const [dx, dy] of [
      [1, 0],
      [0, 1],
    ] as const) {
      ctx.beginPath();
      ctx.moveTo(c - dx * c, c - dy * c);
      ctx.quadraticCurveTo(c + dy * w, c + dx * w, c + dx * c, c + dy * c);
      ctx.quadraticCurveTo(c - dy * w, c - dx * w, c - dx * c, c - dy * c);
      ctx.fill();
    }
    ctx.fillStyle = "rgba(255,250,240,1)";
    ctx.beginPath();
    ctx.arc(c, c, s * 0.04, 0, Math.PI * 2);
    ctx.fill();
  });
}

/** Tinh thể tuyết 6 cánh (hero flake). */
export function crystal(size = 64) {
  return make(`crystal:${size}`, size, (ctx, s) => {
    const c = s / 2;
    const glow = ctx.createRadialGradient(c, c, 0, c, c, c);
    glow.addColorStop(0, "rgba(255,248,236,0.35)");
    glow.addColorStop(1, "rgba(255,248,236,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = "rgba(255,248,236,0.95)";
    ctx.lineCap = "round";
    ctx.lineWidth = s * 0.035;
    const arm = c * 0.78;
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const cos = Math.cos(a);
      const sin = Math.sin(a);
      ctx.beginPath();
      ctx.moveTo(c, c);
      ctx.lineTo(c + cos * arm, c + sin * arm);
      ctx.stroke();
      // nhánh phụ
      for (const k of [0.45, 0.7]) {
        const bx = c + cos * arm * k;
        const by = c + sin * arm * k;
        const len = arm * (k === 0.45 ? 0.26 : 0.18);
        for (const side of [-1, 1]) {
          const b = a + side * 0.75;
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.lineTo(bx + Math.cos(b) * len, by + Math.sin(b) * len);
          ctx.stroke();
        }
      }
    }
  });
}

export const RGB = {
  cream: "255,245,230",
  snowCool: "236,243,250",
  snowWarm: "255,226,170",
  gold: "232,200,135",
  goldGlow: "255,217,138",
  berry: "217,80,93",
  white: "255,250,240",
} as const;
