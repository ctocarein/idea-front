"use server";

import { getLocale } from "next-intl/server";

import { redirect } from "@/i18n/navigation";
import { routes } from "@/shared/config/routes";
import { momentAfterClosing, momentAfterOpening, reached, sprintState, type SprintId } from "@/features/demo";
import { loadSubscribedProject, setDemoMoment } from "@/features/demo/api";

/**
 * Actions de l'espace d'action. Le back calculera le verdict à partir des seuils fixés
 * avant le test et des preuves vérifiées ; ici, l'histoire de démonstration avance.
 */

function asSprintId(value: FormDataEntryValue | null): SprintId | null {
  return value === "s1" || value === "s2" || value === "s3" ? value : null;
}

/** Clôturer le sprint en cours : le verdict devient lisible. */
export async function closeSprint(formData: FormData): Promise<void> {
  const projectId = String(formData.get("projectId") ?? "");
  const sprintId = asSprintId(formData.get("sprintId"));
  const { snapshot } = await loadSubscribedProject(projectId);
  const locale = await getLocale();
  if (!sprintId) {
    redirect({ href: routes.parcours.week(projectId), locale });
    return;
  }
  const next = momentAfterClosing(sprintId);
  if (next && sprintState(snapshot, sprintId) === "current") await setDemoMoment(next);
  redirect({ href: routes.parcours.verdict(projectId, sprintId), locale });
}

/**
 * Ouvrir le sprint suivant depuis un verdict. `then` choisit l'écran d'arrivée :
 * le sprint lui-même, ou « Mes clients » quand le test porte sur les clients existants.
 */
export async function openSprint(formData: FormData): Promise<void> {
  const projectId = String(formData.get("projectId") ?? "");
  const sprintId = asSprintId(formData.get("sprintId"));
  const then = formData.get("then") === "customers" ? "customers" : "sprint";
  const { moment } = await loadSubscribedProject(projectId);
  const locale = await getLocale();
  if (!sprintId) {
    redirect({ href: routes.parcours.week(projectId), locale });
    return;
  }
  const next = momentAfterOpening(sprintId);
  if (next && !reached(moment, next)) await setDemoMoment(next);
  redirect({
    href: then === "customers" ? routes.parcours.customers(projectId) : routes.parcours.sprint(projectId, sprintId),
    locale,
  });
}

/** Déposer une preuve (reçu, photo, message). L'envoi réel arrive avec le back. */
export async function addEvidence(formData: FormData): Promise<{ ok: boolean }> {
  const file = formData.get("file");
  return { ok: file instanceof File && file.size > 0 };
}
