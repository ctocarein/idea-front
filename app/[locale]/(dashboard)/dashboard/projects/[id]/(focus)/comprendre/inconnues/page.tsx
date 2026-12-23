import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { Unknowns } from "@/features/comprehension";
import { getComprehension } from "@/features/comprehension/api";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Parcours.titles");
  return { title: t("unknowns") };
}

export default async function UnknownsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <Unknowns {...await getComprehension(id)} />;
}
