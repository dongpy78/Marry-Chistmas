"use client";

import { MotionConfig } from "motion/react";
import dynamic from "next/dynamic";
import { useEffect } from "react";
import { Atmosphere } from "@/components/layers/Atmosphere";
import { Ember } from "@/components/layers/Ember";
import { FxCanvas } from "@/components/layers/FxCanvas";
import { Letterbox } from "@/components/layers/Letterbox";
import { SkyBackdrop } from "@/components/layers/SkyBackdrop";
import { SnowCanvas } from "@/components/layers/SnowCanvas";
import { Hud } from "@/components/ui/Hud";
import { bootUnlockGate, useUnlockGate } from "@/lib/countdown/clock";
import { ExperienceProvider } from "./ExperienceProvider";
import { SceneStage } from "./SceneStage";

/** Scene 00 tách bundle riêng: người xem sau Giáng sinh không phải tải nó. */
const loadCountdown = () => import("./scenes/Scene00Countdown");
const Scene00Countdown = dynamic(() => loadCountdown().then((m) => m.Scene00Countdown));

/**
 * Cây thành phần (IMPLEMENTATION_PLAN.md §2). Các lớp dùng chung không bao giờ unmount;
 * chỉ nội dung trong SceneStage thay đổi.
 */
export function Experience() {
  // Cổng thời gian (Scene 00): "pending" lúc server render và hydrate ⇒ chưa vẽ phân cảnh nào,
  // nên không bao giờ lộ màn hình đếm ngược sau giờ mở quà, hay lộ S01 trước giờ mở quà.
  const gate = useUnlockGate();
  useEffect(() => {
    bootUnlockGate();
  }, []);
  useEffect(() => {
    if (gate !== "open") void loadCountdown();
  }, [gate]);

  return (
    <MotionConfig reducedMotion="user">
      <ExperienceProvider>
        <main className="relative h-stage w-full overflow-hidden">
          <SkyBackdrop />
          <SnowCanvas layer="far" />
          {gate === "open" ? <SceneStage /> : gate === "locked" ? <Scene00Countdown /> : null}
          <Ember />
          <SnowCanvas layer="near" />
          <FxCanvas />
          <Atmosphere />
          <Letterbox />
          <Hud />
        </main>
      </ExperienceProvider>
    </MotionConfig>
  );
}
