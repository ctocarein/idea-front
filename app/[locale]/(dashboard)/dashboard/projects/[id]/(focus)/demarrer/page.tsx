import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { StartOffer } from "@/features/payments";
import { getStartOffer } from "@/features/payments/api";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Parcours.titles");
  return { title: t("start") };
}

export default async function StartPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <StartOffer {...await getStartOffer(id)} />;
}
