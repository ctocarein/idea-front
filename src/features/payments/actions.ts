"use server";

import { getLocale } from "next-intl/server";

import { redirect } from "@/i18n/navigation";
import { SPACE_ROLES } from "@/shared/auth";
import { getSession } from "@/shared/auth/server";
import { routes } from "@/shared/config/routes";
import { isSprintId, momentAfterOpening, paymentMode, reached } from "@/features/demo";
import {
  decidePayment,
  getProjectPayments,
  isRefusalReason,
  loadProject,
  paymentId,
  recordPayment,
  saveCapture,
  setDemoMoment,
} from "@/features/demo/api";
import { checkCapture, normalizePhone, type CaptureError } from "./lib/proof";

/**
 * Paiement des sprints par Wave, sans API : le porteur soumet une capture, l'équipe
 * valide ou refuse à la main. Le sprint s'ouvre dès la soumission.
 */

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

/** Soumettre la capture d'un paiement Wave : le sprint s'ouvre, l'équipe vérifie sous 24 h. */
export async function submitSprintPayment(formData: FormData): Promise<PaymentFormState> {
  const projectId = String(formData.get("projectId") ?? "");
  const sprintId = formData.get("sprintId");
  const then = formData.get("then") === "customers" ? "customers" : "sprint";
  const { scenario, snapshot, moment } = await loadProject(projectId);
  const locale = await getLocale();
  const existing = isSprintId(sprintId)
    ? (await getProjectPayments(projectId)).find((p) => p.sprintId === sprintId)
    : undefined;
  const mode = isSprintId(sprintId)
    ? paymentMode({
        snapshot,
        sprints: scenario.sprints,
        sprintId,
        firstSprintFree: scenario.offer.firstSprintFree,
        existing: existing?.status,
      })
    : null;
  if (!isSprintId(sprintId) || !mode) {
    redirect({ href: routes.parcours.week(projectId), locale });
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
  await recordPayment(projectId, sprintId, { payerPhone: phone, fileName: capture.name, hasCapture });
  if (mode === "resend") {
    redirect({ href: routes.parcours.week(projectId), locale });
    return {};
  }
  const next = momentAfterOpening(sprintId);
  if (next && !reached(moment, next)) await setDemoMoment(next);
  redirect({
    href: then === "customers" ? routes.parcours.customers(projectId) : routes.parcours.sprint(projectId, sprintId),
    locale,
  });
  return {};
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
