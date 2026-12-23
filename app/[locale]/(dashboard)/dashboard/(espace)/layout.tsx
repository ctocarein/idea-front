import { getTranslations } from "next-intl/server";

import { routes } from "@/shared/config/routes";
import { getSession } from "@/shared/auth/server";
import { AppShell, type NavItem } from "@/shared/layout";
import { signOut } from "@/features/auth";

/** Coquille des pages annexes du porteur : « Mon projet » ramène au parcours V2. */
export default async function EspaceLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  const t = await getTranslations("Nav");
  const nav: NavItem[] = [
    { href: routes.dashboard, label: t("project"), shortLabel: t("projectShort"), icon: "overview" },
    { href: routes.opportunities, label: t("opportunities"), shortLabel: t("opportunitiesShort"), icon: "opportunities" },
    { href: routes.profile, label: t("profile"), shortLabel: t("profileShort"), icon: "profile" },
  ];
  return (
    <AppShell
      spaceLabel={t("space")}
      nav={nav}
      user={{ name: session?.name ?? "", roleLabel: t("role") }}
      signOutAction={signOut}
    >
      {children}
    </AppShell>
  );
}
