/**
 * Écrans publics du parcours V2 (dictée, fiche partagée) : plein écran mobile,
 * sans l'en-tête ni le pied du site vitrine.
 */
export default function ParcoursLayout({ children }: { children: React.ReactNode }) {
  return (
    <main id="main-content" className="flex min-h-dvh flex-1 flex-col bg-background">
      {children}
    </main>
  );
}
