import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { Paywall } from "@/features/payments";
import { getPaywall } from "@/features/payments/api";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Parcours.titles");
  return { title: t("subscribe") };
}

export default async function SubscribePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <Paywall {...await getPaywall(id)} />;
}
