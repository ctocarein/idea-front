import type { Axes, Moment, PaymentStatus, Snapshot, Sprint, SprintId } from "./types";

/** Ordre de l'histoire de démonstration. */
export const MOMENTS: readonly Moment[] = ["c0", "s1", "v1", "s2", "v2", "s3"];

export function isMoment(value: unknown): value is Moment {
  return typeof value === "string" && (MOMENTS as readonly string[]).includes(value);
}

export function isSprintId(value: unknown): value is SprintId {
  return value === "s1" || value === "s2" || value === "s3";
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

/** Étape atteinte quand le porteur ouvre un sprint (le premier, ou le suivant d'un verdict). */
export function momentAfterOpening(sprintId: SprintId): Moment | null {
  if (sprintId === "s1") return "s1";
  if (sprintId === "s2") return "s2";
  if (sprintId === "s3") return "s3";
  return null;
}

/** Une étape vient-elle (au moins) après une autre ? */
export function reached(current: Moment, target: Moment): boolean {
  return MOMENTS.indexOf(current) >= MOMENTS.indexOf(target);
}

/** Le sprint qui peut s'ouvrir maintenant : le premier, ou le suivant d'un verdict à lire. */
export function sprintToOpen(snapshot: Snapshot, sprints: Record<SprintId, Sprint>): SprintId | null {
  if (!snapshot.subscribed) return "s1";
  if (snapshot.pendingVerdict) return sprints[snapshot.pendingVerdict].next ?? null;
  return null;
}

export type PaymentMode = "open" | "resend";

/**
 * Ce que permet l'écran de paiement d'un sprint : l'ouvrir (premier paiement), ou
 * renvoyer une capture refusée. Rien quand le paiement est déjà soumis, quand ce n'est
 * pas le sprint à ouvrir, ou quand le sprint est offert (sprint 1 du premier projet).
 */
export function paymentMode({
  snapshot,
  sprints,
  sprintId,
  firstSprintFree,
  existing,
}: {
  snapshot: Snapshot;
  sprints: Record<SprintId, Sprint>;
  sprintId: SprintId;
  firstSprintFree: boolean;
  /** Statut du paiement déjà soumis pour ce sprint, s'il y en a un. */
  existing?: PaymentStatus;
}): PaymentMode | null {
  if (existing === "refused") return "resend";
  if (existing) return null;
  if (sprintToOpen(snapshot, sprints) !== sprintId) return null;
  if (sprintId === "s1" && firstSprintFree) return null;
  return "open";
}
