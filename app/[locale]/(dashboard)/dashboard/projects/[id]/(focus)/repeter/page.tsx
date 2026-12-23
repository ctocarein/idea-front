import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { Simulator } from "@/features/rehearsal";
import { getSimulator } from "@/features/rehearsal/api";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Parcours.titles");
  return { title: t("simulator") };
}

export default async function SimulatorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <Simulator {...await getSimulator(id)} />;
}
