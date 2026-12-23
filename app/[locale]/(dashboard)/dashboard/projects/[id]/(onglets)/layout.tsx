import { getTranslations } from "next-intl/server";

import { routes } from "@/shared/config/routes";
import { getSession } from "@/shared/auth/server";
import { AppShell, type NavItem } from "@/shared/layout";
import { signOut } from "@/features/auth";

/** Les onglets de l'espace d'action : Semaine, Cycle, Clients, Répéter, Radar. */
export default async function OngletsLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getSession();
  const t = await getTranslations("Nav");
  const tp = await getTranslations("Parcours.nav");
  const nav: NavItem[] = [
    { href: routes.parcours.week(id), label: tp("week"), icon: "week" },
    { href: routes.parcours.cycle(id), label: tp("cycle"), icon: "cycle" },
    { href: routes.parcours.customers(id), label: tp("customers"), icon: "customers" },
    { href: routes.parcours.simulator(id), label: tp("rehearse"), icon: "rehearse" },
    { href: routes.parcours.radar(id), label: tp("radar"), icon: "radar" },
  ];
  return (
    <AppShell
      bare
      spaceLabel={tp("space")}
      nav={nav}
      user={{ name: session?.name ?? "", roleLabel: t("role") }}
      signOutAction={signOut}
    >
      {children}
    </AppShell>
  );
}
