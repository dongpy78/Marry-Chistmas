"use client";

import { useSyncExternalStore } from "react";
import { giftConfig } from "@/config/gift.config";
import { createReverb } from "./musicbox/reverb";
import { PENTATONIC_G } from "./musicbox/score";
import type { MusicBox } from "./musicbox/scheduler";
import { playBell, playPop, playRustle, playTine } from "./musicbox/voice";

/**
 * AudioEngine (IMPLEMENTATION_PLAN.md §2 — Âm thanh).
 *
 * Chính sách (đã chốt):
 * - Mặc định TẮT. AudioContext chỉ được tạo trong handler của một thao tác chạm
 *   khi người nhận chủ động bật âm thanh.
 * - Tắt = im lặng hoàn toàn (cả nhạc nền lẫn chuông).
 * - Không hỗ trợ Web Audio ⇒ ẩn nút, trải nghiệm vẫn đầy đủ.
 *
 * Đồ thị: MusicBox → musicGain ┐
 *         Chime    → chimeGain ┼→ dry + reverb → compressor → master → destination
 */

export type ChimeKind =
  | "tap"
  | "giftAnticipation"
  | "giftLid"
  | "giftReveal"
  | "starIgnite"
  | "ornament"
  | "heart"
  | "wishPop"
  | "wishDream"
  | "wishWarm"
  | "wishPin"
  | "wishMelt"
  | "wishesDone"
  | "seal"
  | "paper"
  | "letterDone"
  | "breath"
  /** Đếm ngược (Scene 00): chạm hộp bị khóa, tích tắc 10 giây cuối, ổ khóa mở. */
  | "lockedTap"
  | "countTick"
  | "unlock"
  | "shootingStar"
  | "globe";

type Graph = {
  ctx: AudioContext;
  master: GainNode;
  music: GainNode;
  chime: GainNode;
  box: MusicBox | null;
};

type AudioSnapshot = { supported: boolean; on: boolean };

let graph: Graph | null = null;
let snapshot: AudioSnapshot = { supported: false, on: false };
let checked = false;
let sceneLayer = -1;
let sceneGain = 0;
const listeners = new Set<() => void>();

function setSnapshot(next: Partial<AudioSnapshot>) {
  snapshot = { ...snapshot, ...next };
  listeners.forEach((l) => l());
}

type WindowWithAudio = Window & { webkitAudioContext?: typeof AudioContext };
type NavigatorWithSession = Navigator & { audioSession?: { type: string } };

function audioCtor(): typeof AudioContext | null {
  if (typeof window === "undefined") return null;
  const w = window as WindowWithAudio;
  if (typeof AudioContext !== "undefined") return AudioContext;
  return w.webkitAudioContext ?? null;
}

function ensureChecked() {
  if (checked || typeof window === "undefined") return;
  checked = true;
  const musicOk = giftConfig.sound.music !== null || giftConfig.sound.chimes;
  snapshot = { supported: Boolean(audioCtor()) && musicOk, on: false };
}

function ramp(param: AudioParam, ctx: AudioContext, value: number, seconds: number) {
  const now = ctx.currentTime;
  param.cancelScheduledValues(now);
  param.setValueAtTime(param.value, now);
  param.linearRampToValueAtTime(value, now + Math.max(0.01, seconds));
}

/** Tạo đồ thị âm thanh. PHẢI được gọi đồng bộ trong handler của thao tác chạm. */
function createGraph(): Graph | null {
  const Ctor = audioCtor();
  if (!Ctor) return null;
  try {
    const nav = navigator as NavigatorWithSession;
    // Safari 17+: cho phép nhạc phát kể cả khi gạt im lặng, vì người nhận đã chủ động bật.
    if (nav.audioSession) nav.audioSession.type = "playback";
  } catch {
    /* không hỗ trợ thì bỏ qua */
  }
  const ctx = new Ctor({ latencyHint: "interactive" });
  // Mở khóa iOS: phát một buffer im lặng ngay trong cử chỉ chạm.
  const silent = ctx.createBuffer(1, 1, ctx.sampleRate);
  const src = ctx.createBufferSource();
  src.buffer = silent;
  src.connect(ctx.destination);
  src.start(0);
  void ctx.resume();

  const master = ctx.createGain();
  master.gain.value = 0;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -16;
  comp.ratio.value = 3;
  comp.attack.value = 0.01;
  comp.release.value = 0.25;
  master.connect(comp).connect(ctx.destination);

  const bus = ctx.createGain();
  const reverb = createReverb(ctx);
  const wet = ctx.createGain();
  wet.gain.value = 0.28;
  bus.connect(master);
  bus.connect(reverb).connect(wet).connect(master);

  const music = ctx.createGain();
  music.gain.value = 0;
  music.connect(bus);
  const chime = ctx.createGain();
  chime.gain.value = giftConfig.sound.chimes ? 0.9 : 0;
  chime.connect(bus);

  return { ctx, master, music, chime, box: null };
}

async function startMusic(g: Graph) {
  if (giftConfig.sound.music?.kind !== "musicbox" || g.box) return;
  const { MusicBox } = await import("./musicbox/scheduler");
  if (!graph || graph !== g) return;
  g.box = new MusicBox(g.ctx, g.music);
  applyScene(0.1);
}

function applyScene(fade = 2.5) {
  const g = graph;
  if (!g) return;
  if (g.box) {
    g.box.layer = sceneLayer;
    if (sceneLayer >= 0 && snapshot.on && !g.box.running) g.box.start();
  }
  ramp(g.music.gain, g.ctx, sceneLayer >= 0 ? sceneGain : 0, fade);
}

function onVisibility() {
  const g = graph;
  if (!g || !snapshot.on) return;
  if (document.hidden) {
    ramp(g.master.gain, g.ctx, 0, 0.3);
    setTimeout(() => {
      if (document.hidden) {
        g.box?.stop();
        void g.ctx.suspend();
      }
    }, 320);
  } else {
    void g.ctx.resume().then(() => {
      if (sceneLayer >= 0) g.box?.start();
      ramp(g.master.gain, g.ctx, 1, 0.6);
    });
  }
}

export const audio = {
  get supported() {
    ensureChecked();
    return snapshot.supported;
  },
  get on() {
    return snapshot.on;
  },

  /** Bật âm thanh. Gọi đồng bộ trong onClick/onPointerUp. */
  enable() {
    ensureChecked();
    if (!snapshot.supported) return;
    if (!graph) {
      graph = createGraph();
      if (!graph) {
        setSnapshot({ supported: false });
        return;
      }
      document.addEventListener("visibilitychange", onVisibility);
    } else {
      void graph.ctx.resume();
    }
    setSnapshot({ on: true });
    const g = graph;
    ramp(g.master.gain, g.ctx, 1, 0.8);
    void startMusic(g);
    applyScene(2.5);
  },

  /** Tắt hoàn toàn (fade rồi tạm dừng context). */
  disable() {
    const g = graph;
    setSnapshot({ on: false });
    if (!g) return;
    ramp(g.master.gain, g.ctx, 0, 0.5);
    setTimeout(() => {
      if (snapshot.on) return;
      g.box?.stop();
      void g.ctx.suspend();
    }, 550);
  },

  toggle() {
    if (snapshot.on) audio.disable();
    else audio.enable();
  },

  /** Lớp nhạc theo cảnh (SceneSpec.musicLayer / musicGain). */
  setScene(layer: number, gain: number, fade = 2.5) {
    sceneLayer = layer;
    sceneGain = gain;
    applyScene(fade);
  },

  /** Tiếng chuông đúng gam, lượng tử hóa nhẹ vào nhịp (≤ 80ms). */
  chime(kind: ChimeKind) {
    const g = graph;
    if (!g || !snapshot.on || !giftConfig.sound.chimes) return;
    const now = g.ctx.currentTime + 0.005;
    const grid = g.box?.nextGridTime();
    const t0 = grid !== null && grid !== undefined && grid - now <= 0.08 ? grid : now;
    const [G5, A5, B5, D6, E6, G6] = PENTATONIC_G;
    const out = g.chime;
    switch (kind) {
      case "tap":
        playTine(g.ctx, out, now, D6, 0.35);
        break;
      case "giftAnticipation":
        playBell(g.ctx, out, t0, G5, 0.8);
        break;
      case "giftLid":
        playBell(g.ctx, out, t0, B5, 0.75);
        break;
      case "giftReveal":
        [G5, B5, D6].forEach((m, i) => playBell(g.ctx, out, t0 + i * 0.035, m, 0.7));
        playBell(g.ctx, out, t0 + 0.12, G6, 0.35);
        break;
      case "starIgnite":
        [G5, B5, D6, G6].forEach((m, i) => playBell(g.ctx, out, t0 + i * 0.09, m, 0.65));
        break;
      case "ornament": {
        const pick = PENTATONIC_G[Math.floor(Math.random() * PENTATONIC_G.length)] ?? A5;
        playTine(g.ctx, out, t0, pick, 0.6);
        break;
      }
      case "heart":
        // hợp âm nhỏ (bất ngờ của quả châu trái tim)
        [G5, B5, D6].forEach((m, i) => playTine(g.ctx, out, t0 + i * 0.06, m, 0.45));
        playBell(g.ctx, out, t0 + 0.2, G6, 0.3);
        break;
      case "wishPop":
        // tinh nghịch: "bụp" nhỏ + hai nốt nảy
        playPop(g.ctx, out, now, 0.7);
        playTine(g.ctx, out, t0 + 0.04, D6, 0.55);
        playTine(g.ctx, out, t0 + 0.16, G6, 0.4);
        break;
      case "wishDream":
        // mơ mộng: rải hợp âm đi lên
        [G5, B5, D6, G6].forEach((m, i) => playTine(g.ctx, out, t0 + i * 0.12, m, 0.42 - i * 0.04));
        break;
      case "wishWarm":
        // dịu dàng: chuông trầm, chậm
        playBell(g.ctx, out, t0, G5 - 12, 0.45);
        playBell(g.ctx, out, t0 + 0.28, D6 - 12, 0.35);
        break;
      case "wishPin":
        playTine(g.ctx, out, t0, E6, 0.4);
        break;
      case "wishMelt":
        playBell(g.ctx, out, t0, B5, 0.32);
        playTine(g.ctx, out, t0 + 0.18, G6, 0.18);
        break;
      case "wishesDone":
        [G5, B5, D6].forEach((m) => playBell(g.ctx, out, t0, m, 0.5));
        playBell(g.ctx, out, t0 + 0.22, G6, 0.32);
        break;
      case "seal":
        playPop(g.ctx, out, now, 1);
        break;
      case "paper":
        playRustle(g.ctx, out, now, 0.4, 1);
        break;
      case "letterDone":
        playBell(g.ctx, out, t0, D6, 0.3);
        playBell(g.ctx, out, t0 + 0.2, G6, 0.22);
        break;
      case "breath":
        playBell(g.ctx, out, t0, G5 - 12, 0.25);
        break;
      case "shootingStar":
        [G6, E6, D6, B5, G5].forEach((m, i) => playBell(g.ctx, out, t0 + i * 0.07, m, 0.5 - i * 0.05));
        break;
      case "globe":
        playTine(g.ctx, out, t0, E6, 0.5);
        playTine(g.ctx, out, t0 + 0.12, B5, 0.45);
        break;
      case "lockedTap":
        // "cạch" khẽ của ổ khóa + một nốt nhỏ
        playPop(g.ctx, out, now, 0.35);
        playTine(g.ctx, out, t0 + 0.05, B5, 0.3);
        break;
      case "countTick":
        // tích tắc rất nhẹ, không lượng tử hóa để khớp đúng giây
        playTine(g.ctx, out, now, D6, 0.22);
        break;
      case "unlock":
        playPop(g.ctx, out, now, 0.5);
        [G5, B5, D6, G6].forEach((m, i) => playBell(g.ctx, out, now + 0.1 + i * 0.11, m, 0.6));
        break;
    }
  },

  dispose() {
    document.removeEventListener("visibilitychange", onVisibility);
    if (graph) {
      graph.box?.stop();
      void graph.ctx.close();
    }
    graph = null;
    setSnapshot({ on: false });
  },
};

function subscribe(l: () => void) {
  ensureChecked();
  listeners.add(l);
  return () => listeners.delete(l);
}

const SERVER_SNAPSHOT: AudioSnapshot = { supported: false, on: false };

export function useAudioState(): AudioSnapshot {
  return useSyncExternalStore(
    subscribe,
    () => {
      ensureChecked();
      return snapshot;
    },
    () => SERVER_SNAPSHOT,
  );
}
