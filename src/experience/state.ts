import { isSceneId, nextSceneOf, SCENE_ORDER, type SceneId } from "@/lib/scene/sceneIds";

export type ExperienceState = {
  scene: SceneId;
  prev: SceneId | null;
  /** Chống double-advance: không cho NEXT khi đang chuyển cảnh. */
  transitioning: boolean;
  /** Tăng mỗi lần "Mở lại" ⇒ các cảnh biết đây không phải lần đầu. */
  run: number;
  /** Cảnh được khôi phục sau khi tải lại trang (áp dụng ngay, không animate). */
  restored: boolean;
  treeLit: boolean;
  wishesOpened: [boolean, boolean, boolean];
  letterOpened: boolean;
};

export type ExperienceAction =
  | { type: "NEXT" }
  | { type: "RESTART" }
  | { type: "RESTORE"; scene: SceneId }
  | { type: "TRANSITION_DONE" }
  | { type: "LIGHT_TREE" }
  | { type: "OPEN_WISH"; index: 0 | 1 | 2 }
  | { type: "OPEN_LETTER" };

export const initialState: ExperienceState = {
  scene: SCENE_ORDER[0],
  prev: null,
  transitioning: false,
  run: 0,
  restored: false,
  treeLit: false,
  wishesOpened: [false, false, false],
  letterOpened: false,
};

export function reducer(state: ExperienceState, action: ExperienceAction): ExperienceState {
  switch (action.type) {
    case "NEXT": {
      if (state.transitioning) return state;
      const next = nextSceneOf(state.scene);
      if (!next) return state;
      return { ...state, prev: state.scene, scene: next, transitioning: true, restored: false };
    }
    case "RESTART":
      if (state.transitioning) return state;
      return {
        ...initialState,
        prev: state.scene,
        scene: SCENE_ORDER[0],
        transitioning: true,
        run: state.run + 1,
      };
    case "RESTORE":
      if (!isSceneId(action.scene) || action.scene === state.scene) return state;
      return {
        ...state,
        prev: null,
        scene: action.scene,
        restored: true,
        // các cảnh trước đó coi như đã hoàn thành
        treeLit: SCENE_ORDER.indexOf(action.scene) > SCENE_ORDER.indexOf("tree"),
        wishesOpened:
          SCENE_ORDER.indexOf(action.scene) > SCENE_ORDER.indexOf("wishes") ? [true, true, true] : state.wishesOpened,
        letterOpened: SCENE_ORDER.indexOf(action.scene) > SCENE_ORDER.indexOf("letter"),
      };
    case "TRANSITION_DONE":
      return state.transitioning ? { ...state, transitioning: false } : state;
    case "LIGHT_TREE":
      return { ...state, treeLit: true };
    case "OPEN_WISH": {
      const wishesOpened = [...state.wishesOpened] as [boolean, boolean, boolean];
      wishesOpened[action.index] = true;
      return { ...state, wishesOpened };
    }
    case "OPEN_LETTER":
      return { ...state, letterOpened: true };
  }
}
