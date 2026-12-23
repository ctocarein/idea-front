import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { Certificate } from "@/features/cycle";
import { getCertificate } from "@/features/cycle/api";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Parcours.titles");
  return { title: t("certificate") };
}

export default async function CertificatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <Certificate {...await getCertificate(id)} />;
}
