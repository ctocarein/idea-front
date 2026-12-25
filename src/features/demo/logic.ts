import type {
  Axes,
  CoveredSprint,
  Moment,
  MonthOffer,
  PaymentStatus,
  Snapshot,
  Sprint,
  SprintId,
} from "./types";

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

/** Le dernier mois payé par le porteur. */
export interface MonthPass {
  status: PaymentStatus;
  /** Fin de la période, date ISO. */
  periodEnd: string;
  covers: readonly CoveredSprint[];
}

/**
 * Ce que le mois permet pour un nouveau sprint de ce projet : `covered` (inclus), ou
 * pourquoi il ne l'inclut pas. Le sprint en cours à la fin du mois va jusqu'à son verdict :
 * la question ne se pose qu'à l'ouverture d'un sprint.
 */
export type MonthCoverage = "covered" | "expired" | "refused" | "projects_full" | "sprints_used";

export function monthCoverage(
  pass: MonthPass | null,
  { projectId, now, offer }: { projectId: string; now: Date; offer: MonthOffer },
): MonthCoverage | null {
  if (!pass) return null;
  if (now.getTime() >= new Date(pass.periodEnd).getTime()) return "expired";
  if (pass.status === "refused") return "refused";
  const projects = new Set(pass.covers.map((c) => c.projectId));
  if (!projects.has(projectId) && projects.size >= offer.projects) return "projects_full";
  const used = pass.covers.filter((c) => c.projectId === projectId).length;
  if (used >= offer.sprintsPerProject) return "sprints_used";
  return "covered";
}

/** Fin d'un mois commencé à cet instant. */
export function monthEnd(start: Date, offer: MonthOffer): string {
  return new Date(start.getTime() + offer.days * 86_400_000).toISOString();
}

/**
 * Le sprint qui suit le verdict en attente, et l'écran où il commence : le sprint, ou
 * « Mes clients » quand le verdict est infirmé (le test suivant porte sur les clients).
 */
export function nextAfterVerdict(
  snapshot: Snapshot,
  sprints: Record<SprintId, Sprint>,
): { sprintId: SprintId; then: "sprint" | "customers" } | null {
  if (!snapshot.pendingVerdict) return null;
  const sprint = sprints[snapshot.pendingVerdict];
  if (!sprint.next) return null;
  return { sprintId: sprint.next, then: sprint.verdict?.outcome === "infirmed" ? "customers" : "sprint" };
}

export type PaymentMode = "open" | "resend" | "included";

/**
 * Ce que permet l'écran de paiement d'un sprint : l'ouvrir en payant, l'ouvrir sans
 * payer (inclus dans le mois), ou renvoyer une capture refusée. Rien quand le paiement
 * est déjà soumis, quand ce n'est pas le sprint à ouvrir, ou quand le sprint est offert
 * (sprint 1 du premier projet).
 */
export function paymentMode({
  snapshot,
  sprints,
  sprintId,
  firstSprintFree,
  existing,
  coverage,
}: {
  snapshot: Snapshot;
  sprints: Record<SprintId, Sprint>;
  sprintId: SprintId;
  firstSprintFree: boolean;
  /** Statut du paiement déjà soumis pour ce sprint, s'il y en a un. */
  existing?: PaymentStatus;
  /** Ce que le mois en cours permet pour ce projet, s'il y en a un. */
  coverage?: MonthCoverage | null;
}): PaymentMode | null {
  if (existing === "refused") return "resend";
  if (existing) return null;
  if (sprintToOpen(snapshot, sprints) !== sprintId) return null;
  if (sprintId === "s1" && firstSprintFree) return null;
  return coverage === "covered" ? "included" : "open";
}
