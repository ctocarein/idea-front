import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { PublicFiche } from "@/features/comprehension";
import { getPublicFiche } from "@/features/comprehension/api";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ token: string }>;
}): Promise<Metadata> {
  const { token } = await params;
  const { project } = getPublicFiche(token);
  const t = await getTranslations("Public.sharedProject");
  return {
    title: `${project.title} · ${t("titleSuffix")}`,
    // Lien de partage par token → jamais indexé (confidentialité porteur).
    robots: { index: false, follow: false },
  };
}

/** Fiche publique : ce que voit le proche qui ouvre le lien partagé sur WhatsApp. */
export default async function SharedFichePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <PublicFiche {...getPublicFiche(token)} />;
}
