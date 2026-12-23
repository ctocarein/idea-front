"use server";

import { getLocale } from "next-intl/server";

import { redirect } from "@/i18n/navigation";
import { routes } from "@/shared/config/routes";
import { reached } from "@/features/demo";
import { getDemoMoment, loadProject, setDemoMoment } from "@/features/demo/api";

/**
 * Abonnement. Le paiement Mobile Money arrive au lot 4 ; en attendant, on considère
 * le porteur abonné et on ouvre son premier sprint.
 */
export async function subscribe(formData: FormData): Promise<void> {
  const projectId = String(formData.get("projectId") ?? "");
  await loadProject(projectId);
  if (!reached(await getDemoMoment(), "s1")) await setDemoMoment("s1");
  redirect({ href: routes.parcours.week(projectId), locale: await getLocale() });
}
