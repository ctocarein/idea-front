import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { getLocale } from "next-intl/server";

import { redirect } from "@/i18n/navigation";
import { routes } from "@/shared/config/routes";
import { isMoment, isSprintId, monthCoverage, monthEnd, paymentMode, type MonthPass } from "./logic";
import { otherPayments } from "./payments";
import type {
  CoveredSprint,
  Moment,
  PaymentPlan,
  PaymentStatus,
  RefusalReason,
  Scenario,
  Snapshot,
  SprintId,
  SprintPayment,
} from "./types";
import { YAO } from "./yao";

/**
 * Données de test du parcours V2, côté serveur. Elles tiennent lieu de back tant que
 * les endpoints V2 n'existent pas : l'étape de l'histoire vit dans un cookie, et les
 * actions du porteur la font avancer comme le ferait le back.
 *
 * À retirer quand les features liront l'API (voir `types.ts`).
 */

const MOMENT_COOKIE = "idx_demo_etape";
const SCENARIOS: Record<string, Scenario> = { [YAO.id]: YAO };

/** Projet de démonstration ouvert par défaut. */
export const DEMO_PROJECT_ID = YAO.id;

export async function getDemoMoment(): Promise<Moment> {
  const value = (await cookies()).get(MOMENT_COOKIE)?.value;
  return isMoment(value) ? value : "c0";
}

/** À n'appeler que depuis une Server Action ou un Route Handler (pose un cookie). */
export async function setDemoMoment(moment: Moment): Promise<void> {
  (await cookies()).set(MOMENT_COOKIE, moment, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export interface ProjectState {
  scenario: Scenario;
  moment: Moment;
  snapshot: Snapshot;
}

/** Projet + étape courante ; 404 si le projet n'existe pas. */
export async function loadProject(projectId: string): Promise<ProjectState> {
  const scenario = SCENARIOS[projectId];
  if (!scenario) notFound();
  const moment = await getDemoMoment();
  return { scenario, moment, snapshot: scenario.moments[moment] };
}

/** Espace d'action : ouvert une fois le sprint 1 lancé, sinon on renvoie vers son lancement. */
export async function loadSubscribedProject(projectId: string): Promise<ProjectState> {
  const state = await loadProject(projectId);
  if (!state.snapshot.subscribed) {
    redirect({ href: routes.parcours.start(projectId), locale: await getLocale() });
  }
  return state;
}

export function getScenarioByShareToken(token: string): Scenario | null {
  return Object.values(SCENARIOS).find((scenario) => scenario.shareToken === token) ?? null;
}

/** Projet actif du porteur (le back le donnera ; ici, le projet de démonstration). */
export async function getActiveProjectId(): Promise<string> {
  return DEMO_PROJECT_ID;
}

/** L'écran où reprendre : « Comprendre » avant le sprint 1, « Ma semaine » ensuite. */
export async function getEntryHref(projectId: string): Promise<string> {
  const { snapshot } = await loadProject(projectId);
  return snapshot.subscribed ? routes.parcours.week(projectId) : routes.parcours.understood(projectId);
}

// ---------------------------------------------------------------------------- rétention

/**
 * Ce que le porteur a fait entre deux sprints : les verdicts lus (et quand), et la pause.
 * Le back le gardera ; ici, deux cookies.
 */
const READ_COOKIE = "idx_demo_verdicts_lus";
const PAUSE_COOKIE = "idx_demo_pause";
const COOKIE_OPTIONS = { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 } as const;

export interface Retention {
  /** Verdicts lus : sprint → date ISO de lecture. */
  read: Partial<Record<SprintId, string>>;
  paused: boolean;
}

export async function getRetention(): Promise<Retention> {
  const jar = await cookies();
  const read: Retention["read"] = {};
  try {
    const parsed: unknown = JSON.parse(jar.get(READ_COOKIE)?.value ?? "{}");
    if (parsed && typeof parsed === "object") {
      for (const [sprintId, at] of Object.entries(parsed)) {
        if (isSprintId(sprintId) && typeof at === "string") read[sprintId] = at;
      }
    }
  } catch {
    // Cookie illisible : aucun verdict lu.
  }
  return { read, paused: jar.get(PAUSE_COOKIE)?.value === "1" };
}

/** À n'appeler que depuis une Server Action : le porteur a lu ce verdict. */
export async function markVerdictRead(sprintId: SprintId): Promise<void> {
  const { read } = await getRetention();
  if (read[sprintId]) return;
  (await cookies()).set(READ_COOKIE, JSON.stringify({ ...read, [sprintId]: new Date().toISOString() }), COOKIE_OPTIONS);
}

/** À n'appeler que depuis une Server Action : mettre l'espace en pause, ou le reprendre. */
export async function setPaused(paused: boolean): Promise<void> {
  const jar = await cookies();
  if (paused) jar.set(PAUSE_COOKIE, "1", COOKIE_OPTIONS);
  else jar.delete(PAUSE_COOKIE);
}

// ---------------------------------------------------------------------------- paiements

/**
 * Paiements des sprints. Le porteur soumet, l'équipe décide : les deux écrits vivent
 * dans un cookie, avec les décisions prises sur les paiements des autres porteurs.
 * Les captures sont à part (`captures.ts`).
 */
export { saveCapture, readCapture } from "./captures";

const PAYMENTS_COOKIE = "idx_demo_paiements";
const STATUSES: readonly PaymentStatus[] = ["pending", "validated", "refused"];
const REASONS: readonly RefusalReason[] = ["amount", "unreadable", "not_found"];

type Stored = Partial<
  Pick<
    SprintPayment,
    | "status"
    | "reason"
    | "plan"
    | "payerPhone"
    | "fileName"
    | "hasCapture"
    | "submittedAt"
    | "decidedAt"
    | "periodEnd"
    | "covers"
  >
>;

export function isRefusalReason(value: unknown): value is RefusalReason {
  return typeof value === "string" && (REASONS as readonly string[]).includes(value);
}

export function isPaymentPlan(value: unknown): value is PaymentPlan {
  return value === "sprint" || value === "month";
}

function asCovers(value: unknown): CoveredSprint[] | null {
  if (!Array.isArray(value)) return null;
  const out: CoveredSprint[] = [];
  for (const item of value as unknown[]) {
    if (!item || typeof item !== "object") continue;
    const { projectId, sprintId } = item as Record<string, unknown>;
    if (typeof projectId === "string" && isSprintId(sprintId)) out.push({ projectId, sprintId });
  }
  return out;
}

function asStored(value: unknown): Stored | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  if (!STATUSES.includes(v.status as PaymentStatus)) return null;
  // Seules les clés présentes : elles complètent les données de test sans les effacer.
  const out: Stored = { status: v.status as PaymentStatus };
  if (isRefusalReason(v.reason)) out.reason = v.reason;
  if (isPaymentPlan(v.plan)) out.plan = v.plan;
  const covers = asCovers(v.covers);
  if (covers) out.covers = covers;
  for (const key of ["payerPhone", "fileName", "submittedAt", "decidedAt", "periodEnd"] as const) {
    const text = v[key];
    if (typeof text === "string") out[key] = text;
  }
  if (typeof v.hasCapture === "boolean") out.hasCapture = v.hasCapture;
  return out;
}

async function readStored(): Promise<Record<string, Stored>> {
  const raw = (await cookies()).get(PAYMENTS_COOKIE)?.value;
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return {};
    const out: Record<string, Stored> = {};
    for (const [id, value] of Object.entries(parsed)) {
      const stored = asStored(value);
      if (stored) out[id] = stored;
    }
    return out;
  } catch {
    return {};
  }
}

async function writeStored(map: Record<string, Stored>): Promise<void> {
  (await cookies()).set(PAYMENTS_COOKIE, JSON.stringify(map), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export function paymentId(projectId: string, sprintId: SprintId): string {
  return `${projectId}_${sprintId}`;
}

/** Paiements soumis sur les projets de démonstration. */
function scenarioPayments(stored: Record<string, Stored>): SprintPayment[] {
  const out: SprintPayment[] = [];
  for (const scenario of Object.values(SCENARIOS)) {
    for (const sprintId of Object.keys(scenario.sprints)) {
      if (!isSprintId(sprintId)) continue;
      const id = paymentId(scenario.id, sprintId);
      const s = stored[id];
      if (!s?.status || !s.submittedAt) continue;
      const plan = s.plan ?? "sprint";
      out.push({
        id,
        projectId: scenario.id,
        projectTitle: scenario.project.title,
        owner: scenario.project.owner,
        sprintId,
        sprintNumber: scenario.sprints[sprintId].number,
        plan,
        amountFcfa: plan === "month" ? scenario.offer.month.priceFcfa : scenario.offer.sprintPriceFcfa,
        payerPhone: s.payerPhone ?? "",
        fileName: s.fileName ?? "",
        hasCapture: s.hasCapture ?? false,
        submittedAt: s.submittedAt,
        status: s.status,
        reason: s.reason,
        decidedAt: s.decidedAt,
        periodEnd: s.periodEnd,
        covers: s.covers,
      });
    }
  }
  return out;
}

/** Tous les paiements, les plus récents d'abord (écran de l'équipe). */
export async function listPayments(): Promise<SprintPayment[]> {
  const stored = await readStored();
  const others = otherPayments(new Date()).map((payment) => ({ ...payment, ...stored[payment.id] }));
  return [...scenarioPayments(stored), ...others].sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
}

export async function getProjectPayments(projectId: string): Promise<SprintPayment[]> {
  return scenarioPayments(await readStored())
    .filter((payment) => payment.projectId === projectId)
    .sort((a, b) => a.submittedAt.localeCompare(b.submittedAt));
}

/**
 * À n'appeler que depuis une Server Action : le paiement soumis attend l'équipe. Un mois
 * commence au premier envoi de la capture ; renvoyer une capture refusée ne le décale pas.
 */
export async function recordPayment(
  projectId: string,
  sprintId: SprintId,
  proof: { plan: PaymentPlan; payerPhone: string; fileName: string; hasCapture: boolean },
): Promise<void> {
  const stored = await readStored();
  const id = paymentId(projectId, sprintId);
  const previous = stored[id];
  const now = new Date();
  const month =
    proof.plan === "month"
      ? previous?.plan === "month" && previous.periodEnd && previous.covers
        ? { periodEnd: previous.periodEnd, covers: previous.covers }
        : { periodEnd: monthEnd(now, SCENARIOS[projectId]?.offer.month ?? YAO.offer.month), covers: [{ projectId, sprintId }] }
      : {};
  stored[id] = { status: "pending", ...proof, ...month, submittedAt: now.toISOString() };
  await writeStored(stored);
}

/** Le dernier mois payé par le porteur (tous projets confondus), et le sprint qui l'a demandé. */
export type StoredMonthPass = MonthPass & { id: string; projectId: string; sprintId: SprintId };

export async function getMonthPass(): Promise<StoredMonthPass | null> {
  const months = scenarioPayments(await readStored())
    .filter((p) => p.plan === "month" && p.periodEnd)
    .sort((a, b) => (a.periodEnd ?? "").localeCompare(b.periodEnd ?? ""));
  const last = months.at(-1);
  if (!last?.periodEnd) return null;
  return {
    id: last.id,
    projectId: last.projectId,
    sprintId: last.sprintId,
    status: last.status,
    periodEnd: last.periodEnd,
    covers: last.covers ?? [],
  };
}

/**
 * Tout ce qu'il faut pour ouvrir un sprint : le paiement déjà soumis, le mois en cours,
 * et ce que l'écran de paiement permet (`paymentMode`). Le back V2 le calculera.
 */
export async function loadPaymentContext(projectId: string, sprintId: SprintId) {
  const state = await loadProject(projectId);
  const existing = (await getProjectPayments(projectId)).find((p) => p.sprintId === sprintId);
  const pass = await getMonthPass();
  const coverage = monthCoverage(pass, { projectId, now: new Date(), offer: state.scenario.offer.month });
  const mode = paymentMode({
    snapshot: state.snapshot,
    sprints: state.scenario.sprints,
    sprintId,
    firstSprintFree: state.scenario.offer.firstSprintFree,
    existing: existing?.status,
    coverage,
  });
  return { ...state, existing, pass, coverage, mode };
}

/** À n'appeler que depuis une Server Action : un sprint de plus ouvert avec le mois. */
export async function includeInMonth(passId: string, sprint: CoveredSprint): Promise<void> {
  const stored = await readStored();
  const pass = stored[passId];
  if (!pass) return;
  const covers = pass.covers ?? [];
  if (covers.some((c) => c.projectId === sprint.projectId && c.sprintId === sprint.sprintId)) return;
  stored[passId] = { ...pass, covers: [...covers, sprint] };
  await writeStored(stored);
}

/** À n'appeler que depuis une Server Action. `false` si le paiement n'attend plus de décision. */
export async function decidePayment(
  id: string,
  decision: { status: "validated" } | { status: "refused"; reason: RefusalReason },
): Promise<boolean> {
  const payment = (await listPayments()).find((p) => p.id === id);
  if (!payment || payment.status !== "pending") return false;
  const stored = await readStored();
  stored[id] = {
    ...stored[id],
    status: decision.status,
    reason: decision.status === "refused" ? decision.reason : undefined,
    decidedAt: new Date().toISOString(),
  };
  await writeStored(stored);
  return true;
}
