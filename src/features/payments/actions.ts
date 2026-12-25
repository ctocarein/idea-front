"use server";

import { getLocale } from "next-intl/server";

import { redirect } from "@/i18n/navigation";
import { SPACE_ROLES } from "@/shared/auth";
import { getSession } from "@/shared/auth/server";
import { routes } from "@/shared/config/routes";
import { isSprintId, momentAfterOpening, reached, type Moment, type SprintId } from "@/features/demo";
import {
  decidePayment,
  includeInMonth,
  isPaymentPlan,
  isRefusalReason,
  loadPaymentContext,
  loadProject,
  paymentId,
  recordPayment,
  saveCapture,
  setDemoMoment,
  setPaused,
} from "@/features/demo/api";
import { checkCapture, normalizePhone, type CaptureError } from "./lib/proof";

/**
 * Paiement des sprints par Wave, sans API : le porteur paie le sprint ou le mois, soumet
 * une capture, et l'équipe valide ou refuse à la main. Le sprint s'ouvre dès la soumission.
 */

/** Le sprint est ouvert : l'histoire avance, puis le porteur arrive où le test l'attend. */
async function enterSprint(
  projectId: string,
  sprintId: SprintId,
  moment: Moment,
  then: "sprint" | "customers",
  locale: Awaited<ReturnType<typeof getLocale>>,
): Promise<void> {
  const next = momentAfterOpening(sprintId);
  if (next && !reached(moment, next)) await setDemoMoment(next);
  // Ouvrir un sprint met fin à une pause.
  await setPaused(false);
  redirect({
    href: then === "customers" ? routes.parcours.customers(projectId) : routes.parcours.sprint(projectId, sprintId),
    locale,
  });
}

/** Sprint 1 offert (premier projet) : il s'ouvre sans paiement. */
export async function startFreeSprint(formData: FormData): Promise<void> {
  const projectId = String(formData.get("projectId") ?? "");
  const { scenario, moment } = await loadProject(projectId);
  const locale = await getLocale();
  if (!scenario.offer.firstSprintFree) {
    redirect({ href: routes.parcours.pay(projectId, "s1"), locale });
    return;
  }
  if (!reached(moment, "s1")) await setDemoMoment("s1");
  redirect({ href: routes.parcours.week(projectId), locale });
}

export interface PaymentFormState {
  errors?: { capture?: CaptureError; phone?: "invalid" };
}

/**
 * Soumettre la capture d'un paiement Wave, au sprint ou au mois : le sprint s'ouvre,
 * l'équipe vérifie sous 24 h. Une capture renvoyée garde la formule du paiement refusé.
 */
export async function submitSprintPayment(formData: FormData): Promise<PaymentFormState> {
  const projectId = String(formData.get("projectId") ?? "");
  const sprintId = formData.get("sprintId");
  const then = formData.get("then") === "customers" ? "customers" : "sprint";
  await loadProject(projectId);
  const locale = await getLocale();
  if (!isSprintId(sprintId)) {
    redirect({ href: routes.parcours.week(projectId), locale });
    return {};
  }
  const { moment, existing, mode } = await loadPaymentContext(projectId, sprintId);
  const plan = mode === "resend" ? (existing?.plan ?? "sprint") : formData.get("plan");
  // Rien à payer (déjà soumis, ou inclus dans le mois) : l'écran du sprint dit quoi faire.
  if (!mode || mode === "included" || !isPaymentPlan(plan)) {
    redirect({ href: routes.parcours.pay(projectId, sprintId, then), locale });
    return {};
  }

  const file = formData.get("capture");
  const capture = file instanceof File ? file : null;
  const captureError = checkCapture(capture);
  const phone = normalizePhone(String(formData.get("phone") ?? ""));
  if (captureError || !capture || !phone) {
    return { errors: { capture: captureError ?? undefined, phone: phone ? undefined : "invalid" } };
  }

  const hasCapture = await saveCapture(paymentId(projectId, sprintId), capture);
  await recordPayment(projectId, sprintId, { plan, payerPhone: phone, fileName: capture.name, hasCapture });
  if (mode === "resend") {
    redirect({ href: routes.parcours.week(projectId), locale });
    return {};
  }
  await enterSprint(projectId, sprintId, moment, then, locale);
  return {};
}

/** Sprint inclus dans le mois : il s'ouvre sans paiement, et compte dans le mois. */
export async function openIncludedSprint(formData: FormData): Promise<void> {
  const projectId = String(formData.get("projectId") ?? "");
  const sprintId = formData.get("sprintId");
  const then = formData.get("then") === "customers" ? "customers" : "sprint";
  await loadProject(projectId);
  const locale = await getLocale();
  if (!isSprintId(sprintId)) {
    redirect({ href: routes.parcours.week(projectId), locale });
    return;
  }
  const { moment, pass, mode } = await loadPaymentContext(projectId, sprintId);
  if (mode !== "included" || !pass) {
    redirect({ href: routes.parcours.pay(projectId, sprintId, then), locale });
    return;
  }
  await includeInMonth(pass.id, { projectId, sprintId });
  await enterSprint(projectId, sprintId, moment, then, locale);
}

// ---------------------------------------------------------------------------- équipe

async function isReviewer(): Promise<boolean> {
  const session = await getSession();
  return Boolean(session && SPACE_ROLES["/admin"].includes(session.role));
}

/** L'équipe a retrouvé le paiement dans Wave Business. */
export async function validatePayment(formData: FormData): Promise<{ ok: boolean }> {
  if (!(await isReviewer())) return { ok: false };
  const ok = await decidePayment(String(formData.get("paymentId") ?? ""), { status: "validated" });
  return { ok };
}

/** Refus motivé : le porteur voit le motif et renvoie une capture sous 48 h. */
export async function refusePayment(formData: FormData): Promise<{ ok: boolean }> {
  if (!(await isReviewer())) return { ok: false };
  const reason = formData.get("reason");
  if (!isRefusalReason(reason)) return { ok: false };
  const ok = await decidePayment(String(formData.get("paymentId") ?? ""), { status: "refused", reason });
  return { ok };
}
