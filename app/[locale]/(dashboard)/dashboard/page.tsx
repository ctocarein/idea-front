import { getLocale } from "next-intl/server";

import { redirect } from "@/i18n/navigation";
import { getActiveProjectId, getEntryHref } from "@/features/demo/api";

/** L'espace porteur s'ouvre sur l'écran du moment du projet actif. */
export default async function DashboardPage() {
  const href = await getEntryHref(await getActiveProjectId());
  redirect({ href, locale: await getLocale() });
}
