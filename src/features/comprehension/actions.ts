"use server";

import { getLocale } from "next-intl/server";

import { redirect } from "@/i18n/navigation";
import { routes } from "@/shared/config/routes";
import { DEMO_PROJECT_ID, setDemoMoment } from "@/features/demo/api";

/**
 * Le porteur envoie le texte de sa dictée. Le back structurera ce texte (lot 2) ;
 * en attendant, on ouvre le projet de démonstration au début de l'histoire.
 */
export async function startComprehension(formData: FormData): Promise<void> {
  const text = String(formData.get("text") ?? "").trim();
  if (!text) return;
  await setDemoMoment("c0");
  redirect({ href: routes.parcours.understood(DEMO_PROJECT_ID), locale: await getLocale() });
}
