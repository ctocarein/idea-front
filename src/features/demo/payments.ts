import type { SprintPayment } from "./types";

/**
 * Prix d'un sprint pendant le pilote, décidé le 24/12/2026. Le back le donnera.
 * La formule au mois (10 000 FCFA) n'est pas encore proposée à l'écran.
 */
export const PILOT_SPRINT_PRICE_FCFA = 2_700;

/**
 * Paiements d'autres porteurs, pour que l'écran de l'équipe ne soit pas vide :
 * un à vérifier, un déjà validé. Porteurs et projets fictifs.
 */
export function otherPayments(now: Date): SprintPayment[] {
  const hoursAgo = (hours: number) => new Date(now.getTime() - hours * 3_600_000).toISOString();
  return [
    {
      id: "demo-awa_s2",
      projectId: "demo-awa",
      projectTitle: "Atelier de couture Awa",
      owner: "Mme Awa D.",
      sprintId: "s2",
      sprintNumber: 2,
      amountFcfa: PILOT_SPRINT_PRICE_FCFA,
      payerPhone: "0505718842",
      fileName: "Screenshot_wave.png",
      hasCapture: false,
      submittedAt: hoursAgo(2),
      status: "pending",
    },
    {
      id: "demo-koffi_s3",
      projectId: "demo-koffi",
      projectTitle: "Livraison de gaz Koffi",
      owner: "M. Koffi B.",
      sprintId: "s3",
      sprintNumber: 3,
      amountFcfa: PILOT_SPRINT_PRICE_FCFA,
      payerPhone: "0141220967",
      fileName: "IMG_2041.jpg",
      hasCapture: false,
      submittedAt: hoursAgo(26),
      status: "validated",
      decidedAt: hoursAgo(22),
    },
  ];
}
