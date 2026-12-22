"use client";

import { MotionConfig } from "motion/react";
import { Atmosphere } from "@/components/layers/Atmosphere";
import { Ember } from "@/components/layers/Ember";
import { FxCanvas } from "@/components/layers/FxCanvas";
import { Letterbox } from "@/components/layers/Letterbox";
import { SkyBackdrop } from "@/components/layers/SkyBackdrop";
import { SnowCanvas } from "@/components/layers/SnowCanvas";
import { Hud } from "@/components/ui/Hud";
import { ExperienceProvider } from "./ExperienceProvider";
import { SceneStage } from "./SceneStage";

/**
 * Cây thành phần (IMPLEMENTATION_PLAN.md §2). Các lớp dùng chung không bao giờ unmount;
 * chỉ nội dung trong SceneStage thay đổi.
 */
export function Experience() {
  return (
    <MotionConfig reducedMotion="user">
      <ExperienceProvider>
        <main className="relative h-stage w-full overflow-hidden">
          <SkyBackdrop />
          <SnowCanvas layer="far" />
          <SceneStage />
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
