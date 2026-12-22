"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ElementType } from "react";
import { splitWords } from "@/lib/text/splitGraphemes";

/**
 * Hiện chữ kiểu viết tay (ANIMATION_SPEC.md §7.3).
 * 1) Render từng từ để đo dòng thực tế sau khi font đã tải (đo lại khi đổi kích thước).
 * 2) Mỗi dòng được quét bằng mask gradient (biến --p đăng ký qua @property),
 *    thời lượng tỷ lệ với số ký tự (~55 ký tự/giây).
 * Fallback: clip-path khi không có CSS.registerProperty.
 * Chữ đầy đủ luôn có trong DOM (sr-only) cho trình đọc màn hình.
 */

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function HandwrittenReveal({
  text,
  delay = 0,
  charsPerSecond = 55,
  minLineDur = 0.5,
  start = true,
  instant = false,
  as = "p",
  className = "",
  lang,
  onDone,
}: {
  text: string;
  delay?: number;
  charsPerSecond?: number;
  /** Thời lượng tối thiểu của một dòng (giây). */
  minLineDur?: number;
  start?: boolean;
  instant?: boolean;
  as?: ElementType;
  className?: string;
  lang?: string;
  onDone?: () => void;
}) {
  const Comp = as;
  const measureRef = useRef<HTMLSpanElement>(null);
  const [lines, setLines] = useState<string[] | null>(null);
  const [fallback, setFallback] = useState(false);
  const words = splitWords(text);
  const doneRef = useRef(onDone);
  useEffect(() => {
    doneRef.current = onDone;
  }, [onDone]);

  useIsoLayoutEffect(() => {
    setFallback(!(typeof CSS !== "undefined" && "registerProperty" in CSS));
  }, []);

  // Đo dòng
  useEffect(() => {
    let cancelled = false;
    const measure = () => {
      const host = measureRef.current;
      if (!host) return;
      const spans = Array.from(host.querySelectorAll<HTMLSpanElement>("[data-w]"));
      const out: string[] = [];
      let top: number | null = null;
      let current: string[] = [];
      for (const s of spans) {
        const t = s.offsetTop;
        if (top !== null && Math.abs(t - top) > 4) {
          out.push(current.join(" "));
          current = [];
        }
        top = t;
        current.push(s.textContent ?? "");
      }
      if (current.length) out.push(current.join(" "));
      if (!cancelled) setLines((prev) => (prev && prev.join("|") === out.join("|") ? prev : out));
    };
    const ready = document.fonts?.ready ?? Promise.resolve();
    void ready.then(() => requestAnimationFrame(measure));
    const host = measureRef.current?.parentElement;
    const ro = host ? new ResizeObserver(() => measure()) : null;
    if (host && ro) ro.observe(host);
    return () => {
      cancelled = true;
      ro?.disconnect();
    };
  }, [text]);

  // Lịch quét từng dòng
  const timings = (() => {
    if (!lines) return [];
    let t = delay;
    return lines.map((line) => {
      const d = Math.max(minLineDur, line.length / charsPerSecond);
      const timing = { delay: t, dur: d };
      t += d;
      return timing;
    });
  })();
  const total = timings.length ? (timings[timings.length - 1]!.delay + timings[timings.length - 1]!.dur) : 0;

  useEffect(() => {
    if (!start || !lines) return;
    if (instant) {
      doneRef.current?.();
      return;
    }
    const id = setTimeout(() => doneRef.current?.(), total * 1000);
    return () => clearTimeout(id);
  }, [start, instant, lines, total]);

  return (
    <Comp className={`relative ${className}`} lang={lang}>
      <span className="sr-only">{text}</span>
      {/* Bản đo (vô hình, cùng kiểu chữ và độ rộng) */}
      <span ref={measureRef} aria-hidden className="pointer-events-none invisible absolute inset-x-0 top-0">
        {words.map((w, i) => (
          <span key={`${i}-${w}`} data-w>
            {w}
            {i < words.length - 1 ? " " : ""}
          </span>
        ))}
      </span>
      {/* flex-col: margin âm của .hw-line không bị gộp (margin collapse) giữa các dòng */}
      <span aria-hidden className={`flex flex-col ${fallback ? "hw-fallback" : ""}`} style={{ visibility: lines ? "visible" : "hidden" }}>
        {(lines ?? [text]).map((line, i) => (
          <span
            key={`${i}-${line}`}
            className="hw-line"
            data-run={start && !instant ? "true" : "false"}
            data-done={instant && start ? "true" : "false"}
            style={
              {
                "--hw-delay": `${timings[i]?.delay ?? 0}s`,
                "--hw-dur": `${timings[i]?.dur ?? 1}s`,
              } as CSSProperties
            }
          >
            {line}
          </span>
        ))}
      </span>
    </Comp>
  );
}
