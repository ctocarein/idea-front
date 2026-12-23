import { ApiError, apiFetch } from "@/shared/api/client";
import type { components } from "@/shared/api/schema";
import { getMyProjects } from "@/features/projects/api";
import { toRadarScore } from "./lib/radar";

/**
 * Données réelles des bilans de l'ancien diagnostic : le détail d'un bilan (admin) et le
 * projet du porteur (opportunités). Le score Radar vit dans le détail (`GET /reports/{id}`).
 */
export type ReportDetail = components["schemas"]["ReportDetailOut"];

/** Détail d'un bilan : score Radar v2 + tableau de compréhension + rapport structuré. */
export async function getReportDetail(reportId: string): Promise<ReportDetail> {
  return apiFetch<ReportDetail>(`/api/v1/reports/${reportId}`);
}

/**
 * Le projet du porteur, ou `null` s'il n'en a pas encore.
 *
 * Lu sur `GET /projects` (la source), et non plus déduit du premier bilan : un porteur
 * peut avoir un projet sans bilan prêt, et l'ordre des bilans n'a jamais garanti le projet.
 */
export async function getMyProjectId(): Promise<string | null> {
  try {
    const projects = await getMyProjects();
    return projects[0]?.id ?? null;
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    return null;
  }
}

export { toRadarScore };
