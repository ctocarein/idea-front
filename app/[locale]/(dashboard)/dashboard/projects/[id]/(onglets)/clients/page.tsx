import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { CustomerLog } from "@/features/customers";
import { getCustomerLog } from "@/features/customers/api";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Parcours.titles");
  return { title: t("customers") };
}

export default async function CustomersPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CustomerLog {...await getCustomerLog(id)} />;
}
