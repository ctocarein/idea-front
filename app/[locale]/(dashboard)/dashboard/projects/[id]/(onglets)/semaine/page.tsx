import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { WeekHome } from "@/features/sprints";
import { getWeek } from "@/features/sprints/api";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Parcours.titles");
  return { title: t("week") };
}

export default async function WeekPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <WeekHome {...await getWeek(id)} />;
}
