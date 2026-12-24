import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { PayWithWave } from "@/features/payments";
import { getPaymentScreen } from "@/features/payments/api";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Parcours.titles");
  return { title: t("pay") };
}

export default async function PayPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string; sprintId: string }>;
  searchParams: Promise<{ apres?: string }>;
}) {
  const { id, sprintId } = await params;
  const { apres } = await searchParams;
  return <PayWithWave {...await getPaymentScreen(id, sprintId, apres === "clients" ? "customers" : "sprint")} />;
}
