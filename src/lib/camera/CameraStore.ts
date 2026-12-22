"use client";

import { animate, motionValue } from "motion/react";
import { ease, type Bezier } from "@/lib/motion/tokens";

/**
 * World Camera (ANIMATION_SPEC.md §3).
 * Một hệ tọa độ máy quay dùng chung, nằm ngoài React state:
 * - y:     vị trí dọc của máy quay, đơn vị = chiều cao màn hình. Âm = ngước lên trời.
 * - zoom:  độ đẩy vào của lớp nền (1 = góc rộng).
 * - focus: độ sâu trường ảnh (1 = trung cảnh nét, thấp hơn = nền mờ).
 * Lớp nền và tuyết đọc các giá trị này để tạo parallax liên tục giữa các cảnh.
 */
export const camera = {
  y: motionValue(0),
  zoom: motionValue(1),
  focus: motionValue(1),
};

type Controls = { stop: () => void };
const running = new Map<keyof typeof camera, Controls>();

export type CameraTarget = Partial<Record<keyof typeof camera, number>>;

export function cameraTo(
  target: CameraTarget,
  opts: { duration?: number; ease?: Bezier; instant?: boolean } = {},
) {
  const { duration = 1.2, instant = false } = opts;
  const easing = opts.ease ?? ease.cinema;
  (Object.keys(target) as (keyof typeof camera)[]).forEach((key) => {
    const value = target[key];
    if (value === undefined) return;
    running.get(key)?.stop();
    if (instant) {
      camera[key].jump(value);
      return;
    }
    running.set(key, animate(camera[key], value, { duration, ease: easing }));
  });
}

export function resetCamera() {
  running.forEach((c) => c.stop());
  running.clear();
  camera.y.jump(0);
  camera.zoom.jump(1);
  camera.focus.jump(1);
}
