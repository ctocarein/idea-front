"use server";

import { getLocale } from "next-intl/server";

import { redirect } from "@/i18n/navigation";
import { routes } from "@/shared/config/routes";
import { isSprintId, momentAfterClosing, sprintState } from "@/features/demo";
import { loadSubscribedProject, setDemoMoment } from "@/features/demo/api";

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

/** Déposer une preuve (reçu, photo, message). L'envoi réel arrive avec le back. */
export async function addEvidence(formData: FormData): Promise<{ ok: boolean }> {
  const file = formData.get("file");
  return { ok: file instanceof File && file.size > 0 };
}
