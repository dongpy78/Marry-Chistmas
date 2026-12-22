export const SCENE_ORDER = [
  "beginning",
  "gift",
  "tree",
  "wishes",
  "letter",
  "wish",
  "finale",
] as const;

export type SceneId = (typeof SCENE_ORDER)[number];

export const sceneIndex = (id: SceneId) => SCENE_ORDER.indexOf(id);

export function nextSceneOf(id: SceneId): SceneId | null {
  const i = sceneIndex(id);
  return SCENE_ORDER[i + 1] ?? null;
}

export function isSceneId(value: unknown): value is SceneId {
  return typeof value === "string" && (SCENE_ORDER as readonly string[]).includes(value);
}
