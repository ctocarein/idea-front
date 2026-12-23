import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { StartScore } from "@/features/comprehension";
import { getComprehension } from "@/features/comprehension/api";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Parcours.titles");
  return { title: t("startScore") };
}

export default async function StartScorePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <StartScore {...await getComprehension(id)} />;
}
