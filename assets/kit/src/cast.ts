/**
 * Герой и предметы ролика.
 * 1) Картинку положить в img/, вырезать: python scripts/cutout.py img/hero_stand.png public/people/hero_stand.png
 * 2) Вписать сюда размер, который напечатал cutout.py (w×h), и добавить ключ в POSE_READY / OBJ_READY.
 * Пока ключа нет в READY, в кадре стоит пунктирная заглушка с именем файла — ролик можно собирать до картинок.
 */
type PoseDef = { file: string; w: number; h: number; flip?: boolean; shadow?: number };

const POSE_DEFS = {
  /** стоит у окна спиной к зрителю */
  stand: { file: "people/hero_stand.png", w: 560, h: 1640, shadow: 230 },
  /** сидит и думает, вид 3/4 со спины */
  think: { file: "people/hero_think.png", w: 900, h: 1230 },
  /** сидит на полу спиной к зрителю */
  sitBack: { file: "people/hero_sit_back.png", w: 800, h: 1240 },
  // flip: true — отразить картинку, чтобы все позы смотрели в одну сторону (к окну)
};
export type Pose = keyof typeof POSE_DEFS;
export const POSE: Record<Pose, PoseDef> = POSE_DEFS;
export const POSE_READY = new Set<Pose>([]);

type ObjDef = { src: string; ar: number; label: string };
/** ar — высота/ширина после вырезки. */
const OBJ_DEFS = {
  lamp: { src: "obj/lamp.png", ar: 1.25, label: "ЛАМПА" },
  book: { src: "obj/book.png", ar: 0.8, label: "КНИГА" },
  clock: { src: "obj/clock.png", ar: 1, label: "ЧАСЫ" },
};
export type ObjK = keyof typeof OBJ_DEFS;
export const OBJ: Record<ObjK, ObjDef> = OBJ_DEFS;
export const OBJ_READY = new Set<ObjK>([]);
