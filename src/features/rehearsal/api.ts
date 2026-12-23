import { notFound } from "next/navigation";

import { routes } from "@/shared/config/routes";
import { loadSubscribedProject, type ProjectState } from "@/features/demo/api";
import type { ObjectionDrillProps } from "./components/ObjectionDrill";
import type { ObjectionTipsProps } from "./components/ObjectionTips";
import type { SimulatorProps } from "./components/Simulator";

/**
 * Lectures de « Répéter » : simulateur et objections. Source : données de test
 * (`features/demo`), à remplacer par les endpoints V2 (simulateur, bibliothèque
 * d'objections et objections relevées sur le terrain).
 */

/** Le terrain : le sprint en cours, sinon la semaine. */
function fieldHref(projectId: string, { snapshot }: ProjectState): string {
  return snapshot.currentSprint
    ? routes.parcours.sprint(projectId, snapshot.currentSprint)
    : routes.parcours.week(projectId);
}

export async function getSimulator(projectId: string): Promise<SimulatorProps> {
  const state = await loadSubscribedProject(projectId);
  const { scenario, snapshot } = state;
  const current = snapshot.currentSprint ? scenario.sprints[snapshot.currentSprint] : null;
  const objectionId = current?.objectionId ?? scenario.objections[0]?.id;
  return {
    projectId,
    simulator: scenario.simulator,
    fieldHref: fieldHref(projectId, state),
    objectionHref: objectionId ? routes.parcours.objection(projectId, objectionId) : null,
  };
}

async function loadObjection(projectId: string, objectionId: string) {
  const state = await loadSubscribedProject(projectId);
  const objection = state.scenario.objections.find((o) => o.id === objectionId);
  if (!objection) notFound();
  return { state, objection };
}

export async function getObjection(projectId: string, objectionId: string): Promise<ObjectionDrillProps> {
  const { state, objection } = await loadObjection(projectId, objectionId);
  return { projectId, objection, customersLabel: state.scenario.project.customersLabel };
}

export async function getObjectionTips(projectId: string, objectionId: string): Promise<ObjectionTipsProps> {
  const { state, objection } = await loadObjection(projectId, objectionId);
  return {
    projectId,
    objection,
    customerLabel: state.scenario.project.customerLabel,
    fieldHref: fieldHref(projectId, state),
  };
}
