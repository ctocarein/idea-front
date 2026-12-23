import { getLocale } from "next-intl/server";

import { redirect } from "@/i18n/navigation";
import { getEntryHref } from "@/features/demo/api";

/** Un projet s'ouvre sur l'écran où reprendre. */
export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  redirect({ href: await getEntryHref(id), locale: await getLocale() });
}
