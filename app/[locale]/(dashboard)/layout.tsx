import { redirect } from "next/navigation";

import { routes } from "@/shared/config/routes";
import { getSession } from "@/shared/auth/server";
import { SessionProvider } from "@/shared/auth";

/** Espace privé (auth-gated) → jamais indexé. */
export const metadata = { robots: { index: false, follow: false } };

/**
 * Porte de l'espace porteur : la session, rien d'autre. Chaque partie choisit sa coquille :
 * - `dashboard/(espace)` : la coquille avec nav (opportunités, profil, partages) ;
 * - `projects/[id]/(onglets)` : la barre d'onglets du parcours V2 ;
 * - `projects/[id]/(focus)` : un écran plein, une seule chose à faire.
 */
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect(routes.login);
  return <SessionProvider session={session}>{children}</SessionProvider>;
}
