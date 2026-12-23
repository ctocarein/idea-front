import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { ObjectionDrill } from "@/features/rehearsal";
import { getObjection } from "@/features/rehearsal/api";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Parcours.titles");
  return { title: t("objection") };
}

export default async function ObjectionPage({ params }: { params: Promise<{ id: string; objectionId: string }> }) {
  const { id, objectionId } = await params;
  return <ObjectionDrill {...await getObjection(id, objectionId)} />;
}
