import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { Verdict } from "@/features/sprints";
import { getVerdict } from "@/features/sprints/api";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Parcours.titles");
  return { title: t("verdict") };
}

export default async function VerdictPage({ params }: { params: Promise<{ id: string; sprintId: string }> }) {
  const { id, sprintId } = await params;
  return <Verdict {...await getVerdict(id, sprintId)} />;
}
