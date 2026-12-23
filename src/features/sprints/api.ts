import { getLocale } from "next-intl/server";
import { notFound } from "next/navigation";

import { redirect } from "@/i18n/navigation";
import { getSession } from "@/shared/auth/server";
import { routes } from "@/shared/config/routes";
import { sprintState, type Objection, type Sprint, type SprintId, type SprintState, type ThreadMessage } from "@/features/demo";
import { loadSubscribedProject } from "@/features/demo/api";

/**
 * Lectures de l'espace d'action : la semaine, le suivi, les sprints et leurs verdicts.
 * Source : données de test (`features/demo`), à remplacer par les endpoints V2
 * (sprints, preuves, verdicts, relances).
 */

function isSprintId(value: string): value is SprintId {
  return value === "s1" || value === "s2" || value === "s3";
}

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
  };
}

export interface FollowUpView {
  projectId: string;
  thread: (ThreadMessage & { href?: string })[];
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
  return {
    projectId,
    thread: snapshot.thread.map((message) => ({ ...message, href: hrefFor(message.action) })),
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
