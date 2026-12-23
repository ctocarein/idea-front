import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { ObjectionTips } from "@/features/rehearsal";
import { getObjectionTips } from "@/features/rehearsal/api";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Parcours.titles");
  return { title: t("objectionTips") };
}

export default async function ObjectionTipsPage({ params }: { params: Promise<{ id: string; objectionId: string }> }) {
  const { id, objectionId } = await params;
  return <ObjectionTips {...await getObjectionTips(id, objectionId)} />;
}
