"use client";

import { AnimatePresence, motion } from "motion/react";
import dynamic from "next/dynamic";
import { useEffect, type ComponentType } from "react";
import { audio } from "@/lib/audio/AudioEngine";
import { cameraTo } from "@/lib/camera/CameraStore";
import { useMotionTier } from "@/lib/device/motionTier";
import { ease } from "@/lib/motion/tokens";
import { SCENE_SPECS, setAtmosphere } from "@/lib/scene/SceneDirector";
import { nextSceneOf, type SceneId } from "@/lib/scene/sceneIds";
import { useExperience } from "./ExperienceProvider";
import { sceneVariants, TRANSITION_DURATION, transitionFor } from "./transitions";
import { Scene01Beginning } from "./scenes/Scene01Beginning";
import { Scene02Gift } from "./scenes/Scene02Gift";
import type { SceneProps } from "./scenes/types";

/** Cảnh 03–07 được tách bundle và prefetch trước một cảnh để không bao giờ phải chờ. */
const loaders: Partial<Record<SceneId, () => Promise<unknown>>> = {
  tree: () => import("./scenes/Scene03Tree"),
  wishes: () => import("./scenes/Scene04Wishes"),
  letter: () => import("./scenes/Scene05Letter"),
  wish: () => import("./scenes/Scene06Wish"),
  finale: () => import("./scenes/Scene07Finale"),
};

const SCENES: Record<SceneId, ComponentType<SceneProps>> = {
  beginning: Scene01Beginning,
  gift: Scene02Gift,
  tree: dynamic(() => import("./scenes/Scene03Tree").then((m) => m.Scene03Tree)),
  wishes: dynamic(() => import("./scenes/Scene04Wishes").then((m) => m.Scene04Wishes)),
  letter: dynamic(() => import("./scenes/Scene05Letter").then((m) => m.Scene05Letter)),
  wish: dynamic(() => import("./scenes/Scene06Wish").then((m) => m.Scene06Wish)),
  finale: dynamic(() => import("./scenes/Scene07Finale").then((m) => m.Scene07Finale)),
};

export function SceneStage() {
  const { state, next, dispatch } = useExperience();
  const tier = useMotionTier();
  const kind = transitionFor(state.prev, state.scene, tier, state.restored);
  const custom = { kind, tier };

  // Áp light rig, color script, camera và lớp nhạc của cảnh mới.
  useEffect(() => {
    const spec = SCENE_SPECS[state.scene];
    const d = TRANSITION_DURATION[kind];
    const instant = kind === "none";
    let zoomBack: ReturnType<typeof setTimeout> | null = null;

    if (kind === "push") {
      cameraTo({ zoom: 1.6 }, { duration: d, ease: ease.dolly });
      zoomBack = setTimeout(() => cameraTo({ zoom: 1 }, { duration: 4 }), d * 1000);
      cameraTo({ y: spec.camera.y, focus: spec.camera.focus ?? 1 }, { duration: d });
    } else {
      cameraTo(
        { y: spec.camera.y, zoom: spec.camera.zoom ?? 1, focus: spec.camera.focus ?? 1 },
        { duration: d || 0.5, instant },
      );
    }
    setAtmosphere(spec.atmosphere, { duration: Math.max(d, 1.5), instant });
    if (state.scene !== "beginning") setAtmosphere({ letterbox: 0 }, { duration: 0.9, instant });
    // Xem lại (run > 0): nhạc không tắt hẳn mà lặng xuống còn giai điệu, để hành trình mới vẫn liền mạch.
    // Hoặc người xem đã bật nhạc từ màn hình đếm ngược (Scene 00): giữ giai điệu khi vào S01.
    if (state.scene === "beginning" && (state.run > 0 || audio.on)) audio.setScene(0, 0.3, 2.5);
    else audio.setScene(spec.musicLayer, spec.musicGain, instant ? 0.6 : 2.5);

    // Prefetch cảnh kế tiếp
    const upcoming = nextSceneOf(state.scene);
    const load = upcoming ? loaders[upcoming] : undefined;
    if (load) void load();

    return () => {
      if (zoomBack) clearTimeout(zoomBack);
    };
    // `kind` được suy ra từ cùng lần render với state.scene
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.scene, state.run]);

  const Scene = SCENES[state.scene];

  return (
    <div className="fixed inset-x-0 top-0 z-20 h-stage overflow-hidden">
      <AnimatePresence custom={custom} initial={false} onExitComplete={() => dispatch({ type: "TRANSITION_DONE" })}>
        <motion.section
          key={`${state.scene}-${state.run}`}
          custom={custom}
          variants={sceneVariants}
          initial="initial"
          animate="enter"
          exit="exit"
          className="absolute inset-0"
          // (S01 tự đặt transform-origin vào đốm sáng trên cây xa trước khi đẩy máy quay vào)
          aria-roledescription="phân cảnh"
        >
          <Scene onComplete={next} />
        </motion.section>
      </AnimatePresence>
    </div>
  );
}
