import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { FirstTest } from "@/features/comprehension";
import { getComprehension } from "@/features/comprehension/api";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Parcours.titles");
  return { title: t("firstTest") };
}

export default async function FirstTestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <FirstTest {...await getComprehension(id)} />;
}
