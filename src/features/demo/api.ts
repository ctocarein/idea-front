import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { getLocale } from "next-intl/server";

import { redirect } from "@/i18n/navigation";
import { routes } from "@/shared/config/routes";
import { isMoment } from "./logic";
import type { Moment, Scenario, Snapshot } from "./types";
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

/** Espace d'action : réservé aux abonnés, sinon on renvoie vers l'abonnement. */
export async function loadSubscribedProject(projectId: string): Promise<ProjectState> {
  const state = await loadProject(projectId);
  if (!state.snapshot.subscribed) {
    redirect({ href: routes.parcours.subscribe(projectId), locale: await getLocale() });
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

/** L'écran où reprendre : « Comprendre » avant l'abonnement, « Ma semaine » ensuite. */
export async function getEntryHref(projectId: string): Promise<string> {
  const { snapshot } = await loadProject(projectId);
  return snapshot.subscribed ? routes.parcours.week(projectId) : routes.parcours.understood(projectId);
}
