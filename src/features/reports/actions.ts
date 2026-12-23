"use server";

import { apiErrorMessage, apiFetch } from "@/shared/api/client";
import type { components } from "@/shared/api/schema";

type ScoreAdjustIn = components["schemas"]["ScoreAdjustIn"];
type ScoreResult = components["schemas"]["ScoreResult"];
type DiagnosticReport = components["schemas"]["DiagnosticReport"];
type ReportDetailOut = components["schemas"]["ReportDetailOut"];

export type EditResult<T> = { ok: true; data: T } | { ok: false; message: string };

/**
 * Reprise humaine des 12 dimensions — `PATCH /reports/{id}/scores`.
 *
 * Le backend crée un `ScoreRun` de source `human` : le score cesse d'être une lecture
 * de l'IA pour devenir un jugement assumé par quelqu'un. Réservé à l'analyste assigné
 * ou à un admin (garde backend `guard_assigned_or_admin`).
 */
export async function adjustReportScores(
  reportId: string,
  payload: ScoreAdjustIn,
): Promise<EditResult<ScoreResult>> {
  try {
    const result = await apiFetch<ScoreResult>(`/api/v1/reports/${reportId}/scores`, {
      method: "PATCH",
      json: payload,
    });
    return { ok: true, data: result };
  } catch (error) {
    return { ok: false, message: apiErrorMessage(error, "Enregistrement des scores impossible.") };
  }
}

/**
 * Correction de la couche rédigée du bilan — `PATCH /reports/{id}/report`.
 * Fusion superficielle côté backend : seuls les champs envoyés écrasent l'existant,
 * on ne renvoie donc que ce qui a été touché.
 */
export async function editReportContent(
  reportId: string,
  patch: DiagnosticReport,
): Promise<EditResult<ReportDetailOut>> {
  try {
    const result = await apiFetch<ReportDetailOut>(`/api/v1/reports/${reportId}/report`, {
      method: "PATCH",
      json: patch,
    });
    return { ok: true, data: result };
  } catch (error) {
    return { ok: false, message: apiErrorMessage(error, "Enregistrement du bilan impossible.") };
  }
}
