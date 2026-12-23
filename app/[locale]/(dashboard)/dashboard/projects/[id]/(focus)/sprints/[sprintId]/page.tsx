import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { SprintBoard } from "@/features/sprints";
import { getSprint } from "@/features/sprints/api";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Parcours.titles");
  return { title: t("sprint") };
}

export default async function SprintPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string; sprintId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id, sprintId } = await params;
  const { preuve } = await searchParams;
  return <SprintBoard {...await getSprint(id, sprintId)} openEvidence={preuve === "1"} />;
}
