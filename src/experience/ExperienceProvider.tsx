"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  type Dispatch,
  type ReactNode,
} from "react";
import { useUnlockGate } from "@/lib/countdown/clock";
import { isSceneId } from "@/lib/scene/sceneIds";
import { initialState, reducer, type ExperienceAction, type ExperienceState } from "./state";

const STORAGE_KEY = "alcfy:scene";
const DEBOUNCE_MS = 400;

type ExperienceContextValue = {
  state: ExperienceState;
  dispatch: Dispatch<ExperienceAction>;
  /** Sang cảnh kế tiếp (có debounce và chặn double-advance). */
  next: () => void;
  restart: () => void;
};

const ExperienceContext = createContext<ExperienceContextValue | null>(null);

export function ExperienceProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const lastAdvance = useRef(0);

  const gate = useUnlockGate();
  const gateDecided = useRef(false);

  // Khôi phục cảnh khi lỡ tải lại trang (chỉ sessionStorage, chỉ khóa phân cảnh).
  // Ở môi trường dev có thể mở thẳng một cảnh bằng ?scene=gift để kiểm thử.
  // Chờ cổng Scene 00 quyết định: nếu màn đếm ngược hiện ra thì hành trình luôn bắt đầu từ S01.
  useEffect(() => {
    if (gate === "pending" || gateDecided.current) return;
    gateDecided.current = true;
    if (gate === "locked") return;
    let target: string | null = null;
    try {
      target = sessionStorage.getItem(STORAGE_KEY);
    } catch {
      /* chế độ riêng tư chặn storage: bỏ qua */
    }
    if (process.env.NODE_ENV !== "production") {
      const q = new URLSearchParams(window.location.search).get("scene");
      if (q) target = q;
    }
    if (isSceneId(target) && target !== "beginning") {
      dispatch({ type: "RESTORE", scene: target });
    }
  }, [gate]);

  useEffect(() => {
    if (!gateDecided.current) return;
    try {
      sessionStorage.setItem(STORAGE_KEY, state.scene);
    } catch {
      /* bỏ qua */
    }
  }, [state.scene, gate]);

  const next = useCallback(() => {
    const now = performance.now();
    if (now - lastAdvance.current < DEBOUNCE_MS) return;
    lastAdvance.current = now;
    dispatch({ type: "NEXT" });
  }, []);

  const restart = useCallback(() => {
    const now = performance.now();
    if (now - lastAdvance.current < DEBOUNCE_MS) return;
    lastAdvance.current = now;
    dispatch({ type: "RESTART" });
  }, []);

  const value = useMemo(() => ({ state, dispatch, next, restart }), [state, next, restart]);
  return <ExperienceContext.Provider value={value}>{children}</ExperienceContext.Provider>;
}

export function useExperience() {
  const ctx = useContext(ExperienceContext);
  if (!ctx) throw new Error("useExperience phải nằm trong <ExperienceProvider>");
  return ctx;
}
