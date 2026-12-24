import type { MonthOffer, SprintPayment } from "./types";

/** Prix d'un sprint pendant le pilote, décidé le 24/12/2026. Le back le donnera. */
export const PILOT_SPRINT_PRICE_FCFA = 2_700;

/**
 * La formule au mois du pilote, décidée le 24/12/2026 : 30 000 FCFA, jusqu'à 3 projets
 * et 4 sprints par projet. Proposée à côté du prix au sprint ; le porteur choisit.
 */
export const PILOT_MONTH: MonthOffer = { priceFcfa: 30_000, projects: 3, sprintsPerProject: 4, days: 30 };

/**
 * Paiements d'autres porteurs, pour que l'écran de l'équipe ne soit pas vide :
 * un sprint à vérifier, un mois déjà validé. Porteurs et projets fictifs.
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
      plan: "sprint",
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
      plan: "month",
      amountFcfa: PILOT_MONTH.priceFcfa,
      payerPhone: "0141220967",
      fileName: "IMG_2041.jpg",
      hasCapture: false,
      submittedAt: hoursAgo(26),
      status: "validated",
      decidedAt: hoursAgo(22),
      periodEnd: hoursAgo(26 - PILOT_MONTH.days * 24),
      covers: [{ projectId: "demo-koffi", sprintId: "s3" }],
    },
  ];
}
