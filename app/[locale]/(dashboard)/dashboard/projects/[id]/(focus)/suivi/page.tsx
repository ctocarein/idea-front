import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { FollowUp } from "@/features/sprints";
import { getFollowUp } from "@/features/sprints/api";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Parcours.titles");
  return { title: t("followUp") };
}

export default async function FollowUpPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <FollowUp {...await getFollowUp(id)} />;
}
