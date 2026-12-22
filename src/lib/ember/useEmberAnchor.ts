"use client";

import { useEffect, type RefObject } from "react";
import { registerAnchor, unregisterAnchor } from "./EmberController";

/** Khai báo một mỏ neo cho Đốm Sáng. Tự hủy đăng ký khi unmount. */
export function useEmberAnchor(
  name: string,
  ref: RefObject<HTMLElement | SVGElement | null>,
  opts: { offsetX?: number; offsetY?: number } = {},
) {
  const { offsetX, offsetY } = opts;
  useEffect(() => {
    const el = ref.current as HTMLElement | null;
    if (!el) return;
    registerAnchor(name, el, { offsetX, offsetY });
    return () => unregisterAnchor(name, el);
  }, [name, ref, offsetX, offsetY]);
}
