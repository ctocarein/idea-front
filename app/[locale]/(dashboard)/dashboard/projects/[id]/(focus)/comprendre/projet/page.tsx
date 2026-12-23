import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { Understood } from "@/features/comprehension";
import { getComprehension } from "@/features/comprehension/api";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Parcours.titles");
  return { title: t("understood") };
}

export default async function UnderstoodPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <Understood {...await getComprehension(id)} />;
}
