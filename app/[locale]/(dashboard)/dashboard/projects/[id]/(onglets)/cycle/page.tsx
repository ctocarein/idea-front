import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { AdoptionCycle } from "@/features/cycle";
import { getCycle } from "@/features/cycle/api";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Parcours.titles");
  return { title: t("cycle") };
}

export default async function CyclePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { cycle } = await getCycle(id);
  return <AdoptionCycle cycle={cycle} />;
}
