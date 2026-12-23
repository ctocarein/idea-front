/**
 * Écran plein du parcours V2 : une seule chose à faire, pas de barre d'onglets.
 * Le retour passe par l'en-tête de chaque écran.
 */
export default function FocusLayout({ children }: { children: React.ReactNode }) {
  return (
    <main id="main-content" className="flex min-h-dvh flex-1 flex-col bg-background">
      {children}
    </main>
  );
}
