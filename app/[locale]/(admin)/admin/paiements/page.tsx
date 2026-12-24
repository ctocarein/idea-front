import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { PaymentsReview } from "@/features/payments";
import { getPaymentsReview } from "@/features/payments/api";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Admin.payments");
  return { title: t("title") };
}

export default async function AdminPaymentsPage() {
  const t = await getTranslations("Admin.payments");
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">{t("title")}</h1>
        <p className="text-muted-foreground">{t("subtitle")}</p>
      </div>
      <PaymentsReview payments={await getPaymentsReview()} />
    </div>
  );
}
