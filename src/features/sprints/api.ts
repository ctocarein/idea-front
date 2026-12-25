import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";

import { redirect } from "@/i18n/navigation";
import { getSession } from "@/shared/auth/server";
import { routes } from "@/shared/config/routes";
import {
  isSprintId,
  nextAfterVerdict,
  sprintState,
  type Objection,
  type PaymentPlan,
  type RefusalReason,
  type Scenario,
  type Snapshot,
  type Sprint,
  type SprintPayment,
  type SprintState,
  type ThreadMessage,
} from "@/features/demo";
import { getProjectPayments, getRetention, loadSubscribedProject } from "@/features/demo/api";

/**
 * Lectures de l'espace d'action : la semaine, le suivi, les sprints et leurs verdicts.
 * Source : données de test (`features/demo`), à remplacer par les endpoints V2
 * (sprints, preuves, verdicts, relances).
 */

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export interface WeekView {
  projectId: string;
  firstName: string;
  initials: string;
  /** Sprint en cours, ou sprint dont le verdict attend d'être lu. */
  sprint: Sprint;
  running: boolean;
  objection: Objection | null;
  customersLabel: string;
  hasMessages: boolean;
  /** Paiement (sprint ou mois) qui attend : en vérification, ou refusé (capture à renvoyer). */
  payment: null | {
    sprintNumber: number;
    plan: PaymentPlan;
    status: "pending" | "refused";
    reason?: RefusalReason;
    resendHref?: string;
  };
  /**
   * Entre deux sprints : `verdict` tant qu'il n'est pas lu ; puis `next`, la prochaine
   * hypothèse prête à ouvrir (relance à 48 h) ; ou `paused` si le porteur a fait une pause.
   */
  between: null | { kind: "verdict" } | { kind: "next"; next: NextSprint } | { kind: "paused"; paused: PausedView };
}

export interface NextSprint {
  number: number;
  statement: string;
  href: string;
}

export interface PausedView {
  proofsHref: string;
  customersHref: string;
  certificateHref?: string;
}

/** Le paiement le plus récent qui attend encore quelque chose (vérification ou nouvelle capture). */
function waitingPayment(projectId: string, payments: SprintPayment[]): WeekView["payment"] {
  const last = payments.at(-1);
  if (!last || last.status === "validated") return null;
  return {
    sprintNumber: last.sprintNumber,
    plan: last.plan,
    status: last.status,
    reason: last.reason,
    resendHref: last.status === "refused" ? routes.parcours.pay(projectId, last.sprintId) : undefined,
  };
}

export async function getWeek(projectId: string): Promise<WeekView> {
  const { scenario, snapshot } = await loadSubscribedProject(projectId);
  const session = await getSession();
  const name = session?.name ?? "";
  const sprintId = snapshot.currentSprint ?? snapshot.pendingVerdict;
  if (!sprintId) notFound();
  const sprint = scenario.sprints[sprintId];
  const running = snapshot.currentSprint === sprintId;
  return {
    projectId,
    firstName: name.split(" ")[0] ?? "",
    initials: initials(name) || "?",
    sprint,
    running,
    objection: running ? (scenario.objections.find((o) => o.id === sprint.objectionId) ?? null) : null,
    customersLabel: scenario.project.customersLabel,
    hasMessages: snapshot.thread.length > 0,
    payment: waitingPayment(projectId, await getProjectPayments(projectId)),
    between: running ? null : await between(projectId, scenario, snapshot, sprint),
  };
}

async function between(
  projectId: string,
  scenario: Scenario,
  snapshot: Snapshot,
  sprint: Sprint,
): Promise<WeekView["between"]> {
  const { read, paused } = await getRetention();
  const next = nextAfterVerdict(snapshot, scenario.sprints);
  if (paused) {
    return {
      kind: "paused",
      paused: {
        proofsHref: routes.parcours.sprint(projectId, sprint.id),
        customersHref: routes.parcours.customers(projectId),
        certificateHref: snapshot.certificate ? routes.parcours.certificate(projectId) : undefined,
      },
    };
  }
  if (!read[sprint.id] || !next) return { kind: "verdict" };
  const upcoming = scenario.sprints[next.sprintId];
  return {
    kind: "next",
    next: {
      number: upcoming.number,
      statement: upcoming.hypothesis.statement,
      href: routes.parcours.pay(projectId, next.sprintId, next.then),
    },
  };
}

export interface FollowUpView {
  projectId: string;
  thread: (ThreadMessage & { href?: string })[];
}

/** Heure d'un instant ISO, à Abidjan (UTC toute l'année) : même texte au serveur et au client. */
function clock(iso: string): string {
  return iso.slice(11, 16);
}

/**
 * Les messages du paiement dans le fil : la capture envoyée et l'accusé de réception en
 * tête du sprint qu'elle a ouvert ; la décision de l'équipe à la fin, la plus récente.
 * Le back enverra ces messages ; ici, ils suivent les paiements de la démonstration.
 */
async function paymentMessages(
  projectId: string,
  currentSprint: string | null,
): Promise<{ head: FollowUpView["thread"]; tail: FollowUpView["thread"] }> {
  const t = await getTranslations("Parcours.pay.thread");
  const tr = await getTranslations("Parcours.pay.reasons");
  const payments = await getProjectPayments(projectId);
  const current = payments.find((p) => p.sprintId === currentSprint);
  const head: FollowUpView["thread"] = current
    ? [
        { mine: true, text: t("sent"), time: clock(current.submittedAt) },
        { mine: false, text: t("received", { number: current.sprintNumber }), time: clock(current.submittedAt) },
      ]
    : [];
  const today = new Date().toISOString().slice(0, 10);
  const dayOf = (iso: string) => (iso.slice(0, 10) === today ? t("today") : `${iso.slice(8, 10)}/${iso.slice(5, 7)}`);
  const tail: FollowUpView["thread"] = payments
    .filter((p) => p.decidedAt && (p.sprintId === currentSprint || p.status === "refused"))
    .map((p, i, list) => ({
      // Une pastille de jour au premier message, puis à chaque changement de jour.
      day:
        i === 0 || dayOf(list[i - 1]?.decidedAt ?? "") !== dayOf(p.decidedAt ?? "")
          ? dayOf(p.decidedAt ?? "")
          : undefined,
      mine: false,
      time: clock(p.decidedAt ?? p.submittedAt),
      ...(p.status === "refused"
        ? {
            text:
              p.plan === "month"
                ? t("refusedMonth", { reason: p.reason ? tr(p.reason) : "" })
                : t("refused", { number: p.sprintNumber, reason: p.reason ? tr(p.reason) : "" }),
            action: "resend_payment" as const,
            href: routes.parcours.pay(projectId, p.sprintId),
          }
        : {
            text:
              p.plan === "month" && p.periodEnd
                ? t("validatedMonth", { date: `${p.periodEnd.slice(8, 10)}/${p.periodEnd.slice(5, 7)}` })
                : t("validated", { number: p.sprintNumber }),
          }),
    }));
  return { head, tail };
}

/**
 * Après un verdict infirmé, un humain appelle le porteur : le message arrive quand il a
 * lu son verdict. Le back l'enverra et préviendra l'équipe.
 */
async function coachMessage(scenario: Scenario, snapshot: Snapshot): Promise<FollowUpView["thread"]> {
  const sprintId = snapshot.pendingVerdict;
  if (!sprintId || scenario.sprints[sprintId].verdict?.outcome !== "infirmed") return [];
  const readAt = (await getRetention()).read[sprintId];
  if (!readAt) return [];
  const t = await getTranslations("Parcours");
  const today = new Date().toISOString().slice(0, 10) === readAt.slice(0, 10);
  return [
    {
      day: today ? t("pay.thread.today") : `${readAt.slice(8, 10)}/${readAt.slice(5, 7)}`,
      mine: false,
      text: t("followUp.coachCall"),
      time: clock(readAt),
    },
  ];
}

/** Le fil des relances (elles arrivent sur WhatsApp ; l'appli en garde la trace). */
export async function getFollowUp(projectId: string): Promise<FollowUpView> {
  const { scenario, snapshot } = await loadSubscribedProject(projectId);
  const current = snapshot.currentSprint ? scenario.sprints[snapshot.currentSprint] : null;
  const hrefFor = (action: ThreadMessage["action"]): string | undefined => {
    if (action === "add_proof" && current) return `${routes.parcours.sprint(projectId, current.id)}?preuve=1`;
    if (action === "open_verdict" && snapshot.pendingVerdict) {
      return routes.parcours.verdict(projectId, snapshot.pendingVerdict);
    }
    if (action === "rehearse" && current?.objectionId) {
      return routes.parcours.objection(projectId, current.objectionId);
    }
    return undefined;
  };
  const { head, tail } = await paymentMessages(projectId, snapshot.currentSprint);
  return {
    projectId,
    thread: [
      ...head,
      ...snapshot.thread.map((message) => ({ ...message, href: hrefFor(message.action) })),
      ...(await coachMessage(scenario, snapshot)),
      ...tail,
    ],
  };
}

export interface SprintView {
  projectId: string;
  sprint: Sprint;
  state: Exclude<SprintState, "upcoming">;
}

/** Un sprint ouvert ou clôturé ; un sprint pas encore ouvert n'existe pas pour le porteur. */
export async function getSprint(projectId: string, sprintId: string): Promise<SprintView> {
  const { scenario, snapshot } = await loadSubscribedProject(projectId);
  if (!isSprintId(sprintId)) notFound();
  const state = sprintState(snapshot, sprintId);
  if (state === "upcoming") notFound();
  return { projectId, sprint: scenario.sprints[sprintId], state };
}

export interface VerdictView {
  projectId: string;
  sprint: Sprint & { verdict: NonNullable<Sprint["verdict"]> };
}

/** Verdict d'un sprint clôturé ; avant la clôture, on renvoie vers le sprint. */
export async function getVerdict(projectId: string, sprintId: string): Promise<VerdictView> {
  const view = await getSprint(projectId, sprintId);
  if (view.state !== "closed" || !view.sprint.verdict) {
    redirect({ href: routes.parcours.sprint(projectId, view.sprint.id), locale: await getLocale() });
  }
  return { projectId, sprint: view.sprint as VerdictView["sprint"] };
}
