import type { Axes, Moment, Snapshot, SprintId } from "./types";

/** Ordre de l'histoire de démonstration. */
export const MOMENTS: readonly Moment[] = ["c0", "s1", "v1", "s2", "v2", "s3"];

export function isMoment(value: unknown): value is Moment {
  return typeof value === "string" && (MOMENTS as readonly string[]).includes(value);
}

/** Score /100 d'un radar : moyenne des 12 dimensions (/10), arrondie. */
export function scoreOf(axes: Axes): number {
  const values = Object.values(axes);
  const sum = values.reduce((total, value) => total + value, 0);
  return Math.round((sum / values.length) * 10);
}

export type SprintState = "current" | "closed" | "upcoming";

/** Où en est un sprint à cette étape de l'histoire. */
export function sprintState(snapshot: Snapshot, sprintId: SprintId): SprintState {
  if (snapshot.closed.includes(sprintId)) return "closed";
  if (snapshot.currentSprint === sprintId) return "current";
  return "upcoming";
}

/** Étape atteinte quand le porteur clôture un sprint (le verdict devient lisible). */
export function momentAfterClosing(sprintId: SprintId): Moment | null {
  if (sprintId === "s1") return "v1";
  if (sprintId === "s2") return "v2";
  return null;
}

/** Étape atteinte quand le porteur ouvre le sprint suivant depuis un verdict. */
export function momentAfterOpening(sprintId: SprintId): Moment | null {
  if (sprintId === "s2") return "s2";
  if (sprintId === "s3") return "s3";
  return null;
}

/** Une étape vient-elle (au moins) après une autre ? */
export function reached(current: Moment, target: Moment): boolean {
  return MOMENTS.indexOf(current) >= MOMENTS.indexOf(target);
}
