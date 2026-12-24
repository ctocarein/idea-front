import { getLocale } from "next-intl/server";
import { notFound } from "next/navigation";

import { redirect } from "@/i18n/navigation";
import { env } from "@/shared/config/env";
import { formatNumber } from "@/shared/lib/format";
import { routes } from "@/shared/config/routes";
import { isSprintId, sprintState, type Scenario, type SprintPayment } from "@/features/demo";
import { listPayments, loadPaymentContext, loadProject } from "@/features/demo/api";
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
    monthPrice: formatNumber(scenario.offer.month.priceFcfa),
    monthProjects: scenario.offer.month.projects,
    firstSprintFree: scenario.offer.firstSprintFree,
  };
}

/** Les deux formules, telles que l'écran les montre. */
function offerOf(scenario: Scenario): Pick<PayWithWaveProps, "prices" | "month"> {
  const { sprintPriceFcfa, month } = scenario.offer;
  return {
    prices: { sprint: formatNumber(sprintPriceFcfa), month: formatNumber(month.priceFcfa) },
    month: { projects: month.projects, sprintsPerProject: month.sprintsPerProject, days: month.days },
  };
}

/** Date ISO → « 23/01 ». */
function day(iso: string): string {
  return `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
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
 * L'écran Wave d'un sprint : l'ouvrir en payant (au sprint ou au mois), l'ouvrir sans
 * payer quand le mois l'inclut, ou renvoyer une capture refusée. Sinon (déjà payé,
 * sprint offert, pas encore le moment), on renvoie où reprendre.
 */
export async function getPaymentScreen(
  projectId: string,
  sprintIdParam: string,
  then: "sprint" | "customers",
): Promise<PayWithWaveProps> {
  await loadProject(projectId);
  if (!isSprintId(sprintIdParam)) notFound();
  const sprintId = sprintIdParam;
  const { scenario, snapshot, existing, pass, coverage, mode } = await loadPaymentContext(projectId, sprintId);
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
    ...offerOf(scenario),
    mode,
    then,
    backHref,
    merchant: waveMerchant(),
    plan: mode === "resend" ? existing?.plan : undefined,
    refusedReason: mode === "resend" ? existing?.reason : undefined,
    included:
      mode === "included" && pass
        ? {
            until: day(pass.periodEnd),
            used: pass.covers.filter((c) => c.projectId === projectId).length + 1,
            of: scenario.offer.month.sprintsPerProject,
          }
        : undefined,
    // Un mois existe mais n'inclut pas ce sprint : on dit pourquoi, au-dessus du choix.
    monthNotice:
      mode === "open" && pass && coverage && coverage !== "covered"
        ? {
            kind: coverage,
            date: day(pass.periodEnd),
            resendHref: coverage === "refused" ? routes.parcours.pay(pass.projectId, pass.sprintId) : undefined,
          }
        : undefined,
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
