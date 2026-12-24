import { getLocale } from "next-intl/server";
import { notFound } from "next/navigation";

import { redirect } from "@/i18n/navigation";
import { env } from "@/shared/config/env";
import { formatNumber } from "@/shared/lib/format";
import { routes } from "@/shared/config/routes";
import { isSprintId, paymentMode, sprintState, type SprintPayment } from "@/features/demo";
import { getProjectPayments, listPayments, loadProject } from "@/features/demo/api";
import type { PayWithWaveProps, WaveMerchant } from "./components/PayWithWave";
import type { ReviewPayment } from "./components/PaymentsReview";
import type { StartOfferProps } from "./components/StartOffer";
import { formatPhone } from "./lib/proof";

/**
 * Lectures du paiement des sprints : l'offre de départ, l'écran Wave, et la liste
 * que l'équipe valide. Source : données de test (`features/demo`), à remplacer par
 * les endpoints de paiement V2.
 */

/** L'offre du sprint 1. Un porteur dont l'espace d'action est ouvert repart vers sa semaine. */
export async function getStartOffer(projectId: string): Promise<StartOfferProps> {
  const { scenario, snapshot } = await loadProject(projectId);
  if (snapshot.subscribed) {
    redirect({ href: routes.parcours.week(projectId), locale: await getLocale() });
  }
  return {
    projectId,
    sprintPrice: formatNumber(scenario.offer.sprintPriceFcfa),
    firstSprintFree: scenario.offer.firstSprintFree,
  };
}

function waveMerchant(): WaveMerchant {
  const { merchantNumber, payUrl, qrSrc } = env.wave;
  return {
    number: merchantNumber,
    // Un lien https seulement (il part vers l'appli Wave), et une image servie par ce site.
    payUrl: payUrl && /^https:\/\//.test(payUrl) ? payUrl : null,
    qrSrc: qrSrc && /^\/(?!\/)/.test(qrSrc) ? qrSrc : null,
  };
}

/**
 * L'écran Wave d'un sprint : l'ouvrir en payant, ou renvoyer une capture refusée.
 * Sinon (déjà payé, sprint offert, pas encore le moment), on renvoie où reprendre.
 */
export async function getPaymentScreen(
  projectId: string,
  sprintIdParam: string,
  then: "sprint" | "customers",
): Promise<PayWithWaveProps> {
  const { scenario, snapshot } = await loadProject(projectId);
  if (!isSprintId(sprintIdParam)) notFound();
  const sprintId = sprintIdParam;
  const existing = (await getProjectPayments(projectId)).find((p) => p.sprintId === sprintId);
  const mode = paymentMode({
    snapshot,
    sprints: scenario.sprints,
    sprintId,
    firstSprintFree: scenario.offer.firstSprintFree,
    existing: existing?.status,
  });
  if (!mode) {
    const href =
      sprintState(snapshot, sprintId) !== "upcoming"
        ? routes.parcours.sprint(projectId, sprintId)
        : snapshot.subscribed
          ? routes.parcours.week(projectId)
          : routes.parcours.start(projectId);
    redirect({ href, locale: await getLocale() });
    // `redirect` (next-intl) lève toujours, mais n'est pas typé `never`.
    notFound();
  }
  const backHref =
    mode === "resend"
      ? routes.parcours.week(projectId)
      : snapshot.pendingVerdict
        ? routes.parcours.verdictNext(projectId, snapshot.pendingVerdict)
        : routes.parcours.start(projectId);
  return {
    projectId,
    sprintId,
    sprintNumber: scenario.sprints[sprintId].number,
    price: formatNumber(scenario.offer.sprintPriceFcfa),
    mode,
    then,
    backHref,
    merchant: waveMerchant(),
    refusedReason: mode === "resend" ? existing?.reason : undefined,
  };
}

/** Date ISO → « 24/12 · 09:12 », heure d'Abidjan (UTC toute l'année) : même texte partout. */
function stamp(iso: string): string {
  const [date, time] = iso.split("T");
  const [, month, day] = (date ?? "").split("-");
  return `${day}/${month} · ${(time ?? "").slice(0, 5)}`;
}

/** Les paiements à vérifier et déjà traités, pour l'écran de l'équipe. */
export async function getPaymentsReview(): Promise<ReviewPayment[]> {
  const payments: SprintPayment[] = await listPayments();
  return payments.map((payment) => ({
    ...payment,
    payerPhone: formatPhone(payment.payerPhone),
    amountLabel: formatNumber(payment.amountFcfa),
    submittedLabel: stamp(payment.submittedAt),
    decidedLabel: payment.decidedAt ? stamp(payment.decidedAt) : undefined,
    captureUrl: payment.hasCapture ? routes.adminPaymentCapture(payment.id) : undefined,
  }));
}
