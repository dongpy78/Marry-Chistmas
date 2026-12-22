"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";

type Stoppable = { stop: () => void };

/**
 * Gom mọi timeout và animation của một chuỗi để hủy cùng lúc
 * (khi unmount, khi tua nhanh, hoặc khi chuyển cảnh).
 */
export function useTimeline() {
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());
  const anims = useRef(new Set<Stoppable>());

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = setTimeout(() => {
      timers.current.delete(id);
      fn();
    }, ms);
    timers.current.add(id);
    return id;
  }, []);

  const track = useCallback(<T extends Stoppable>(anim: T): T => {
    anims.current.add(anim);
    return anim;
  }, []);

  const clear = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current.clear();
    anims.current.forEach((a) => a.stop());
    anims.current.clear();
  }, []);

  useEffect(() => clear, [clear]);

  return useMemo(() => ({ schedule, track, clear }), [schedule, track, clear]);
}
