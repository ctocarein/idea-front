import { ChevronLeft } from "lucide-react";

import { Link } from "@/i18n/navigation";
import { cn } from "@/shared/lib/utils";

/**
 * Écran « une chose à la fois » du parcours porteur (règle UI légère) :
 * un en-tête court, un message, une action. Pensé pour 390 × 844 sans défilement ;
 * au-delà du mobile, la colonne reste étroite et centrée.
 *
 *   <Screen>
 *     <ScreenHeader backHref={…} backLabel="Retour" chip="Sprint 1 · jour 7" />
 *     <ScreenBody>…</ScreenBody>
 *     <ScreenFooter>…</ScreenFooter>
 *   </Screen>
 */
export function Screen({
  children,
  tone = "default",
  className,
}: {
  children: React.ReactNode;
  /** `chat` : fond des fils de messages. */
  tone?: "default" | "chat";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mx-auto flex w-full max-w-[440px] flex-1 flex-col",
        tone === "chat" ? "bg-chat" : "bg-background",
        className,
      )}
    >
      {children}
    </div>
  );
}

export interface ScreenHeaderProps {
  backHref?: string;
  /** Retour à l'étape précédente d'un même écran (composant client), à la place de `backHref`. */
  onBack?: () => void;
  /** Libellé accessible du retour (obligatoire dès qu'il y a un retour). */
  backLabel?: string;
  /** Pastille de contexte à droite (ex. « Sprint 1 · jour 7 sur 10 »). */
  chip?: React.ReactNode;
  chipTone?: "dark" | "light";
  /** Points de progression à la place de la pastille (écran découpé en étapes). */
  steps?: { current: number; total: number; label: string };
  className?: string;
}

export function ScreenHeader({
  backHref,
  onBack,
  backLabel,
  chip,
  chipTone = "dark",
  steps,
  className,
}: ScreenHeaderProps) {
  const backClass =
    "-ml-3 flex size-11 items-center justify-center rounded-full text-foreground focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/25";
  return (
    <header className={cn("flex h-14 shrink-0 items-center justify-between px-5", className)}>
      {onBack ? (
        <button type="button" onClick={onBack} aria-label={backLabel} className={backClass}>
          <ChevronLeft className="size-6" aria-hidden />
        </button>
      ) : backHref ? (
        <Link href={backHref} aria-label={backLabel} className={backClass}>
          <ChevronLeft className="size-6" aria-hidden />
        </Link>
      ) : (
        <span className="size-11" aria-hidden />
      )}
      {steps ? (
        <>
          <StepDots {...steps} />
          <span className="w-8" aria-hidden />
        </>
      ) : chip ? (
        <span
          className={cn(
            "rounded-full px-2.5 py-1 text-xs font-semibold",
            chipTone === "dark"
              ? "bg-ink text-white dark:bg-lavender"
              : "border border-border bg-card text-ink-2",
          )}
        >
          {chip}
        </span>
      ) : null}
    </header>
  );
}

export function StepDots({ current, total, label }: { current: number; total: number; label: string }) {
  return (
    <div className="flex gap-1.5" role="img" aria-label={label}>
      {Array.from({ length: total }, (_, i) => i + 1).map((step) => (
        <span
          key={step}
          className={cn(
            "h-2 rounded-full",
            step === current ? "w-[22px]" : "w-2",
            step <= current ? "bg-foreground" : "bg-track",
          )}
        />
      ))}
    </div>
  );
}

/** Corps de l'écran : prend la place disponible, sans défiler sur un téléphone courant. */
export function ScreenBody({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("flex min-h-0 flex-1 flex-col px-6 pt-2", className)}>{children}</div>;
}

/**
 * Pied d'écran : l'action principale, collée en bas. `pair` place une action secondaire
 * à gauche (plus étroite) ; sinon l'action secondaire passe en lien sous le bouton.
 */
export function ScreenFooter({
  children,
  pair = false,
  className,
}: {
  children: React.ReactNode;
  pair?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "sticky bottom-[var(--screen-footer-offset,0px)] shrink-0 bg-inherit px-6 pt-3 pb-7",
        pair
          ? "grid grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] gap-2.5 [&>*]:px-3 [&>*]:leading-tight [&>*]:whitespace-normal"
          : "flex flex-col",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Lien discret sous le bouton principal (action secondaire). */
export function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="block pt-3 text-center text-[15px] font-semibold text-ink-2 hover:text-foreground"
    >
      {children}
    </Link>
  );
}

export function Eyebrow({
  children,
  tone = "muted",
  className,
}: {
  children: React.ReactNode;
  /** `gold` sur fond indigo, `gold-deep` sur lavis or. */
  tone?: "muted" | "gold" | "gold-deep" | "on-dark";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "block text-[11px] font-bold uppercase tracking-[0.06em]",
        tone === "muted" && "text-muted-foreground",
        tone === "gold" && "text-gold",
        tone === "gold-deep" && "text-gold-deep",
        tone === "on-dark" && "text-on-dark-faint",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function ScreenTitle({
  children,
  size = "lg",
  className,
  as: Tag = "h1",
}: {
  children: React.ReactNode;
  /** md 28 px · lg 30 px · xl 32 px. */
  size?: "md" | "lg" | "xl";
  className?: string;
  as?: "h1" | "h2" | "p";
}) {
  return (
    <Tag
      className={cn(
        "font-display font-extrabold leading-[1.12] tracking-[-0.01em] text-balance",
        size === "md" && "text-[28px]",
        size === "lg" && "text-[30px]",
        size === "xl" && "text-[32px]",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

export function Lead({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn("mt-2 text-base leading-[1.45] text-ink-2", className)}>{children}</p>;
}
