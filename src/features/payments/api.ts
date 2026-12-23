import { getLocale } from "next-intl/server";

import { redirect } from "@/i18n/navigation";
import { routes } from "@/shared/config/routes";
import { loadProject } from "@/features/demo/api";
import type { PaywallProps } from "./components/Paywall";

/** Offre d'abonnement du projet. Un porteur déjà abonné repart vers sa semaine. */
export async function getPaywall(projectId: string): Promise<PaywallProps> {
  const { scenario, snapshot } = await loadProject(projectId);
  if (snapshot.subscribed) {
    redirect({ href: routes.parcours.week(projectId), locale: await getLocale() });
  }
  return { projectId, ...scenario.subscription };
}
