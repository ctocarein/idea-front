import { notFound } from "next/navigation";

import { site } from "@/shared/config/site";
import { routes } from "@/shared/config/routes";
import { getScenarioByShareToken, loadProject } from "@/features/demo/api";
import type { Comprehension, Scenario } from "@/features/demo";

/**
 * Lectures de l'étape Comprendre (gratuite). Source : données de test (`features/demo`),
 * à remplacer par les endpoints V2 du back (projet structuré, diagnostic d'adoption, fiche).
 */
export interface ComprehensionView {
  projectId: string;
  project: Scenario["project"];
  comprehension: Comprehension;
  /** Lien public de la fiche, pour l'envoyer (WhatsApp). */
  ficheUrl: string;
}

export async function getComprehension(projectId: string): Promise<ComprehensionView> {
  const { scenario } = await loadProject(projectId);
  return {
    projectId,
    project: scenario.project,
    comprehension: scenario.comprehension,
    ficheUrl: `${site.url}${routes.sharedFiche(scenario.shareToken)}`,
  };
}

/** Fiche publique, lue par un proche via le lien partagé. 404 si le lien n'existe pas. */
export function getPublicFiche(token: string): Pick<ComprehensionView, "project" | "comprehension"> {
  const scenario = getScenarioByShareToken(token);
  if (!scenario) notFound();
  return { project: scenario.project, comprehension: scenario.comprehension };
}
