"use client";

import { animate, motionValue, type MotionValue } from "motion/react";
import { ease } from "@/lib/motion/tokens";
import type { SceneId } from "./sceneIds";

/**
 * SceneDirector: "ánh sáng và không khí" của cảnh hiện tại
 * (light rig, color script, mật độ tuyết… — DESIGN_SYSTEM.md §2.3, §3.1).
 * Các lớp dùng chung đọc các MotionValue này; cảnh chỉ khai báo SceneSpec
 * hoặc gọi setAtmosphere() để thay đổi tạm thời.
 */
export const atmosphere = {
  /** Tuyết */
  snowDensity: motionValue(0.7),
  snowWarmth: motionValue(0),
  snowTimeScale: motionValue(1),
  bokeh: motionValue(0.6),
  /** Key light, tọa độ theo tỷ lệ màn hình (0..1); bán kính theo cạnh dài */
  keyX: motionValue(0.72),
  keyY: motionValue(0.78),
  keyRadius: motionValue(0.18),
  keyIntensity: motionValue(0.6),
  keyWarmth: motionValue(0.8),
  /** Bầu trời: 0 = trăng lạnh, 1 = ấm */
  skyWarm: motionValue(0.15),
  horizon: motionValue(0.15),
  stars: motionValue(0.55),
  moon: motionValue(1),
  vignette: motionValue(0.85),
  letterbox: motionValue(0),
};

export type AtmosphereKey = keyof typeof atmosphere;
export type AtmosphereState = Partial<Record<AtmosphereKey, number>>;

export type SceneSpec = {
  atmosphere: AtmosphereState;
  camera: { y: number; zoom?: number; focus?: number };
  /** Lớp nhạc hộp nhạc: 0 giai điệu, 1 + bass, 2 đầy đủ, 3 đầy đủ + pad; -1 im lặng */
  musicLayer: number;
  musicGain: number;
};

/** Thông số theo cảnh (color script + light rig). */
export const SCENE_SPECS: Record<SceneId, SceneSpec> = {
  beginning: {
    atmosphere: {
      snowDensity: 0.7,
      snowWarmth: 0,
      bokeh: 0.5,
      keyX: 0.74,
      keyY: 0.7,
      keyRadius: 0.16,
      keyIntensity: 0.5,
      keyWarmth: 0.85,
      skyWarm: 0.12,
      horizon: 0.16,
      stars: 0.55,
      moon: 1,
      vignette: 0.85,
    },
    camera: { y: 0, zoom: 1, focus: 1 },
    musicLayer: -1,
    musicGain: 0,
  },
  gift: {
    atmosphere: {
      snowDensity: 0.45,
      snowWarmth: 0.15,
      bokeh: 0.45,
      keyX: 0.5,
      keyY: 0.56,
      keyRadius: 0.32,
      keyIntensity: 0.75,
      keyWarmth: 0.9,
      skyWarm: 0.38,
      horizon: 0.25,
      stars: 0.35,
      moon: 0.55,
      vignette: 0.9,
    },
    camera: { y: 0, zoom: 1, focus: 1 },
    musicLayer: 0,
    musicGain: 0.55,
  },
  tree: {
    atmosphere: {
      snowDensity: 0.55,
      snowWarmth: 0.05,
      bokeh: 0.35,
      keyX: 0.5,
      keyY: 0.2,
      keyRadius: 0.25,
      keyIntensity: 0.5,
      keyWarmth: 0.4,
      skyWarm: 0.22,
      horizon: 0.2,
      stars: 0.65,
      moon: 0.8,
      vignette: 0.85,
    },
    camera: { y: -1, zoom: 1, focus: 1 },
    musicLayer: 0,
    musicGain: 0.6,
  },
  wishes: {
    atmosphere: {
      snowDensity: 0.7,
      snowWarmth: 0.6,
      bokeh: 0.7,
      keyX: 0.5,
      keyY: 0.1,
      keyRadius: 0.45,
      keyIntensity: 0.7,
      keyWarmth: 1,
      skyWarm: 0.65,
      horizon: 0.55,
      stars: 0.4,
      moon: 0,
      vignette: 0.75,
    },
    camera: { y: -0.6, zoom: 1, focus: 1 },
    musicLayer: 2,
    musicGain: 0.65,
  },
  letter: {
    atmosphere: {
      snowDensity: 0.25,
      snowWarmth: 0.7,
      bokeh: 0.5,
      keyX: 0.3,
      keyY: 0.2,
      keyRadius: 0.5,
      keyIntensity: 0.6,
      keyWarmth: 1,
      skyWarm: 0.8,
      horizon: 0.45,
      stars: 0.2,
      moon: 0, // P8: trăng lọt vào giữa khung lúc lia lên S06
      vignette: 0.95,
    },
    camera: { y: -0.6, zoom: 1, focus: 0.3 },
    musicLayer: 0,
    musicGain: 0.45,
  },
  wish: {
    atmosphere: {
      snowDensity: 0.6,
      snowWarmth: 0.1,
      bokeh: 0.25,
      keyX: 0.5,
      keyY: 0.72,
      keyRadius: 0.2,
      keyIntensity: 0.4,
      keyWarmth: 0.5,
      skyWarm: 0.3,
      horizon: 0.1,
      stars: 1,
      moon: 0,
      vignette: 0.8,
    },
    camera: { y: -2.2, zoom: 1, focus: 1 },
    musicLayer: 0,
    musicGain: 0.35,
  },
  finale: {
    atmosphere: {
      snowDensity: 1.2,
      snowWarmth: 0.55,
      bokeh: 0.9,
      keyX: 0.5,
      keyY: 0.5,
      keyRadius: 0.45,
      keyIntensity: 0.7,
      keyWarmth: 1,
      skyWarm: 0.72,
      horizon: 0.65,
      stars: 0.9,
      moon: 0,
      vignette: 0.7,
    },
    camera: { y: -2.2, zoom: 1, focus: 1 },
    musicLayer: 3,
    musicGain: 0.7,
  },
};

const running = new Map<AtmosphereKey, { stop: () => void }>();

export function setAtmosphere(
  state: AtmosphereState,
  opts: { duration?: number; instant?: boolean } = {},
) {
  const { duration = 1.5, instant = false } = opts;
  (Object.keys(state) as AtmosphereKey[]).forEach((key) => {
    const value = state[key];
    if (value === undefined) return;
    const mv: MotionValue<number> = atmosphere[key];
    running.get(key)?.stop();
    if (instant || duration === 0) {
      mv.jump(value);
      return;
    }
    running.set(
      key,
      animate(mv, value, { duration, ease: ease.cinema }),
    );
  });
}
