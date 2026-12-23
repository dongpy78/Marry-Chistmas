"use client";

import { useSyncExternalStore } from "react";
import { giftConfig } from "@/config/gift.config";

/**
 * Đồng hồ và "cổng" mở quà của Scene 00 (docs/COUNTDOWN.md).
 *
 * - Thời điểm mở khóa là một mốc TUYỆT ĐỐI (`countdown.unlockAt`), giống nhau với mọi người xem.
 * - Giờ tin cậy = `Date.now() + offset`. `offset` lấy từ giờ máy chủ (`/api/time`, cùng origin,
 *   không cache), bù nửa thời gian khứ hồi. Không đếm lùi tích lũy, nên tab chạy nền, máy khóa
 *   màn hình hay ngủ đều không làm lệch: mỗi lần hiển thị đều tính lại từ mốc tuyệt đối.
 * - Không gọi được máy chủ (mất mạng, chặn) ⇒ dùng đồng hồ thiết bị (offset = 0).
 * - Cổng chỉ đi một chiều: pending → locked → open, hoặc pending → open. Đã mở thì không khóa lại
 *   trong phiên (kể cả khi "Mở lại món quà").
 *
 * Đây là tính năng trải nghiệm, KHÔNG phải cơ chế bảo mật: nội dung món quà vẫn nằm trong mã trang.
 */

export type Gate = "pending" | "locked" | "open";
export type TimeSource = "server" | "device" | "simulated";

const cfg = giftConfig.countdown;
export const UNLOCK_AT = Date.parse(cfg.unlockAt);
const ENABLED = cfg.enabled && Number.isFinite(UNLOCK_AT);

/** Chờ giờ máy chủ tối đa bấy nhiêu trước khi quyết định bằng đồng hồ thiết bị. */
const BOOT_SYNC_TIMEOUT = 1500;
const RESYNC_MIN_GAP = 10_000;

let offset = 0;
let source: TimeSource = "device";
let gate: Gate = ENABLED ? "pending" : "open";
let booted = false;
let lastSyncAt = -Infinity;
const listeners = new Set<() => void>();

function setGate(next: Gate) {
  if (gate === next || gate === "open") return;
  gate = next;
  listeners.forEach((l) => l());
}

/** Giờ tin cậy (ms, epoch). Chỉ gọi trong effect / callback, không gọi lúc render. */
export function trustedNow() {
  return Date.now() + offset;
}

export function msUntilUnlock() {
  return UNLOCK_AT - trustedNow();
}

/** Số giây còn lại để hiển thị (làm tròn lên, nên đúng lúc mở khóa mới về 0). */
export function secondsUntilUnlock() {
  return Math.max(0, Math.ceil(msUntilUnlock() / 1000));
}

export function timeSource(): TimeSource {
  return source;
}

async function fetchServerOffset(timeoutMs: number): Promise<number | null> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const p0 = performance.now();
    const res = await fetch("/api/time", { cache: "no-store", signal: ctrl.signal });
    const p1 = performance.now();
    const d1 = Date.now();
    if (!res.ok) return null;
    const data: unknown = await res.json();
    const server = (data as { now?: unknown } | null)?.now;
    if (typeof server !== "number" || !Number.isFinite(server)) return null;
    // máy chủ ghi giờ khoảng giữa chuyến đi
    return server + (p1 - p0) / 2 - d1;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** Đồng bộ lại với giờ máy chủ (khi quay lại tab, mở máy, focus). Có giãn cách tối thiểu. */
export async function resyncServerTime(force = false): Promise<void> {
  if (source === "simulated") return;
  const now = performance.now();
  if (!force && now - lastSyncAt < RESYNC_MIN_GAP) return;
  lastSyncAt = now;
  const o = await fetchServerOffset(3000);
  if (o !== null) {
    offset = o;
    source = "server";
  }
}

/**
 * Chế độ giả lập — CHỈ ở môi trường development (bị loại bỏ khỏi bản production lúc build):
 *   ?countdown=<số giây còn lại>   ví dụ ?countdown=10, ?countdown=3600, ?countdown=86400
 *   ?countdown=open                 coi như đã qua giờ mở quà
 * Không đổi `unlockAt` chính thức. Kiểm thử bản production dùng cách giả giờ máy chủ (xem COUNTDOWN.md).
 */
function devSimulation(): number | null {
  if (process.env.NODE_ENV === "production") return null;
  const q = new URLSearchParams(window.location.search).get("countdown");
  if (q === null) return null;
  const sec = q === "open" ? -60 : Number(q);
  return Number.isFinite(sec) ? sec : null;
}

/** Gọi một lần khi trang đã mount (Experience). Quyết định khóa / mở trước khi vẽ bất kỳ phân cảnh nào. */
export function bootUnlockGate() {
  if (booted || !ENABLED) return;
  booted = true;
  const sim = devSimulation();
  if (sim !== null) {
    offset = UNLOCK_AT - sim * 1000 - Date.now();
    source = "simulated";
    setGate(sim > 0 ? "locked" : "open");
    return;
  }
  lastSyncAt = performance.now();
  void fetchServerOffset(BOOT_SYNC_TIMEOUT).then((o) => {
    if (o !== null) {
      offset = o;
      source = "server";
    }
    setGate(msUntilUnlock() > 0 ? "locked" : "open");
  });
}

/** Scene 00 gọi khi đã đến giờ (sau khoảnh khắc mở khóa, hoặc ngay nếu người xem không nhìn màn hình lúc đó). */
export function openGate() {
  setGate("open");
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

const SERVER_GATE: Gate = ENABLED ? "pending" : "open";

/** Trạng thái cổng. Server và lần hydrate đầu luôn là "pending" (nếu bật đếm ngược) ⇒ không lệch hydration. */
export function useUnlockGate(): Gate {
  return useSyncExternalStore(
    subscribe,
    () => gate,
    () => SERVER_GATE,
  );
}
