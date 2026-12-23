import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { ProofRadar } from "@/features/cycle";
import { getProofRadar } from "@/features/cycle/api";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Parcours.titles");
  return { title: t("radar") };
}

export default async function RadarPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ProofRadar {...await getProofRadar(id)} />;
}
