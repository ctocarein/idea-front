import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { VerdictNext } from "@/features/sprints";
import { getVerdict } from "@/features/sprints/api";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Parcours.titles");
  return { title: t("verdictNext") };
}

export default async function VerdictNextPage({ params }: { params: Promise<{ id: string; sprintId: string }> }) {
  const { id, sprintId } = await params;
  return <VerdictNext {...await getVerdict(id, sprintId)} />;
}
