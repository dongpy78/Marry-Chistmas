import { mulberry32 } from "@/lib/math";

/**
 * Sinh dáng cây thông silhouette (các tầng cành rủ, mép răng cưa mềm),
 * dùng seed cố định nên server và client cho cùng kết quả.
 */
export type PineShape = { body: string; caps: string[] };

export function pineShape(cx: number, baseY: number, h: number, w: number, tiers: number, seed: number): PineShape {
  const rand = mulberry32(seed);
  const topY = baseY - h;
  const parts: string[] = [];
  const caps: string[] = [];
  for (let k = 0; k < tiers; k++) {
    const t0 = k / tiers;
    const t1 = (k + 1) / tiers;
    const yTop = topY + h * (k === 0 ? 0 : t0 * 0.92 - 0.04);
    const yBot = topY + h * Math.min(1, t1 * 0.95 + 0.02);
    const hw = (w / 2) * (0.28 + 0.72 * t1) * (0.92 + rand() * 0.12);
    const lean = (rand() - 0.5) * hw * 0.08;
    const tipL = cx - hw + lean;
    const tipR = cx + hw + lean;
    const droop = (yBot - yTop) * 0.18;
    const scallops = 3 + Math.floor(rand() * 2);
    let d = `M${cx.toFixed(1)},${yTop.toFixed(1)}`;
    d += ` Q${(cx - hw * 0.35).toFixed(1)},${(yTop + (yBot - yTop) * 0.55).toFixed(1)} ${tipL.toFixed(1)},${(yBot + droop).toFixed(1)}`;
    // mép dưới: các vệt cành rủ
    for (let s = 1; s <= scallops; s++) {
      const x = tipL + ((tipR - tipL) * s) / scallops;
      const xm = x - (tipR - tipL) / scallops / 2;
      const up = (yBot - yTop) * (0.14 + rand() * 0.08);
      const dn = s === scallops ? droop : droop * (0.3 + rand() * 0.5);
      d += ` Q${xm.toFixed(1)},${(yBot - up).toFixed(1)} ${x.toFixed(1)},${(yBot + dn).toFixed(1)}`;
    }
    d += ` Q${(cx + hw * 0.35).toFixed(1)},${(yTop + (yBot - yTop) * 0.55).toFixed(1)} ${cx.toFixed(1)},${yTop.toFixed(1)} Z`;
    parts.push(d);

    // tuyết đọng trên mép trái-trên mỗi tầng (ánh trăng từ trên-trái)
    const cy0 = yTop + (yBot - yTop) * 0.22;
    const cy1 = yBot + droop * 0.6;
    caps.push(
      `M${(cx - 1).toFixed(1)},${(yTop + 2).toFixed(1)} Q${(cx - hw * 0.4).toFixed(1)},${cy0.toFixed(1)} ${(tipL + hw * 0.15).toFixed(1)},${cy1.toFixed(1)} Q${(cx - hw * 0.3).toFixed(1)},${(cy0 + (yBot - yTop) * 0.12).toFixed(1)} ${(cx - 1).toFixed(1)},${(yTop + 6).toFixed(1)} Z`,
    );
  }
  // thân
  parts.push(
    `M${(cx - w * 0.035).toFixed(1)},${(baseY - h * 0.04).toFixed(1)} h${(w * 0.07).toFixed(1)} v${(h * 0.08).toFixed(1)} h${(-w * 0.07).toFixed(1)} Z`,
  );
  return { body: parts.join(" "), caps };
}
