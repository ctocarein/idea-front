import type { Metadata } from "next";

import { routes } from "@/shared/config/routes";
import { pageMetadata } from "@/shared/seo/metadata";
import { Dictation } from "@/features/comprehension";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata({ locale, path: routes.diagnostic, seoKey: "diagnostic" });
}

/** 01 · Le porteur raconte son projet (public : le compte vient au moment de lire la suite). */
export default function DiagnosticPage() {
  return <Dictation />;
}
