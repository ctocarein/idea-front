import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { Finding } from "@/features/comprehension";
import { getComprehension } from "@/features/comprehension/api";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Parcours.titles");
  return { title: t("finding") };
}

export default async function FindingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <Finding {...await getComprehension(id)} />;
}
