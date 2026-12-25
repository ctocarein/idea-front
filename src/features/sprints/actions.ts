"use server";

import { getLocale } from "next-intl/server";

import { redirect } from "@/i18n/navigation";
import { routes } from "@/shared/config/routes";
import { isSprintId, momentAfterClosing, nextAfterVerdict, sprintState } from "@/features/demo";
import { loadSubscribedProject, markVerdictRead, setDemoMoment, setPaused } from "@/features/demo/api";

/**
 * Actions de l'espace d'action. Le back calculera le verdict à partir des seuils fixés
 * avant le test et des preuves vérifiées ; ici, l'histoire de démonstration avance.
 * Ouvrir le sprint suivant passe par son paiement (`@/features/payments/actions`).
 */

/** Clôturer le sprint en cours : le verdict devient lisible. */
export async function closeSprint(formData: FormData): Promise<void> {
  const projectId = String(formData.get("projectId") ?? "");
  const sprintId = formData.get("sprintId");
  const { snapshot } = await loadSubscribedProject(projectId);
  const locale = await getLocale();
  if (!isSprintId(sprintId)) {
    redirect({ href: routes.parcours.week(projectId), locale });
    return;
  }
  const next = momentAfterClosing(sprintId);
  if (next && sprintState(snapshot, sprintId) === "current") await setDemoMoment(next);
  redirect({ href: routes.parcours.verdict(projectId, sprintId), locale });
}

/**
 * Le porteur a lu son verdict : la prochaine hypothèse l'attend sur sa semaine, et
 * l'équipe sait qu'il faut l'appeler si le verdict est infirmé.
 */
export async function readVerdict(formData: FormData): Promise<void> {
  const projectId = String(formData.get("projectId") ?? "");
  const sprintId = formData.get("sprintId");
  const { snapshot } = await loadSubscribedProject(projectId);
  const locale = await getLocale();
  if (!isSprintId(sprintId)) {
    redirect({ href: routes.parcours.week(projectId), locale });
    return;
  }
  if (sprintState(snapshot, sprintId) === "closed") await markVerdictRead(sprintId);
  redirect({ href: routes.parcours.verdictNext(projectId, sprintId), locale });
}

/**
 * Faire une pause entre deux sprints (jamais pendant : le sprint en cours est payé).
 * Les relances s'arrêtent ; preuves, certificat et « Mes clients » restent ouverts.
 */
export async function pauseSpace(formData: FormData): Promise<void> {
  const projectId = String(formData.get("projectId") ?? "");
  const { snapshot } = await loadSubscribedProject(projectId);
  if (!snapshot.currentSprint && snapshot.pendingVerdict) await setPaused(true);
  redirect({ href: routes.parcours.week(projectId), locale: await getLocale() });
}

/** Reprendre après une pause : on repart du sprint suivant, à ouvrir (et payer). */
export async function resumeSpace(formData: FormData): Promise<void> {
  const projectId = String(formData.get("projectId") ?? "");
  const { scenario, snapshot } = await loadSubscribedProject(projectId);
  await setPaused(false);
  const next = nextAfterVerdict(snapshot, scenario.sprints);
  redirect({
    href: next ? routes.parcours.pay(projectId, next.sprintId, next.then) : routes.parcours.week(projectId),
    locale: await getLocale(),
  });
}

/** Déposer une preuve (reçu, photo, message). L'envoi réel arrive avec le back. */
export async function addEvidence(formData: FormData): Promise<{ ok: boolean }> {
  const file = formData.get("file");
  return { ok: file instanceof File && file.size > 0 };
}
