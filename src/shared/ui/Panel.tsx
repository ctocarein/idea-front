import { Check, CircleAlert } from "lucide-react";

import { Link } from "@/i18n/navigation";
import { cn } from "@/shared/lib/utils";

/**
 * Encart d'écran du parcours. Le ton porte le sens, pas la décoration :
 * - `plain` : information neutre ;
 * - `night` : la chose qui compte (une seule par écran, fond indigo) ;
 * - `warm` : à confirmer, à surveiller (lavis or) ;
 * - `success` : un gain, une preuve (lavis teal) ;
 * - `quote` : la parole du porteur (lavis chaud) ;
 * - `focus` : l'objet de l'écran (bord appuyé).
 */
export type PanelTone = "plain" | "night" | "warm" | "success" | "quote" | "focus";

const TONES: Record<PanelTone, string> = {
  plain: "border border-border bg-card",
  night: "bg-ink text-white dark:ring-1 dark:ring-white/10",
  warm: "border border-gold-line bg-gold-tint",
  success: "bg-teal-tint",
  quote: "bg-warm-tint",
  focus: "border-2 border-foreground bg-card",
};

export function Panel({
  tone = "plain",
  children,
  className,
  ...rest
}: React.HTMLAttributes<HTMLDivElement> & { tone?: PanelTone }) {
  return (
    <div className={cn("rounded-[18px] p-[18px]", TONES[tone], className)} {...rest}>
      {children}
    </div>
  );
}

export type BadgeTone = "coral" | "teal" | "gold" | "lavender" | "white" | "ink";

const BADGE_TONES: Record<BadgeTone, string> = {
  coral: "bg-coral-tint text-coral-ink",
  teal: "bg-teal-tint text-teal-deep",
  gold: "bg-gold-tint text-gold-ink",
  lavender: "bg-lavender text-ink-2",
  white: "bg-card text-gold-deep",
  ink: "bg-ink text-white",
};

/** Pastille carrée qui porte une icône (40 px par défaut). */
export function IconBadge({
  children,
  tone = "coral",
  size = "md",
  className,
}: {
  children: React.ReactNode;
  tone?: BadgeTone;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center",
        size === "sm" && "size-9 rounded-[10px] [&_svg]:size-[18px]",
        size === "md" && "size-10 rounded-xl [&_svg]:size-5",
        size === "lg" && "size-11 rounded-xl [&_svg]:size-[22px]",
        BADGE_TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Tampon de verdict : confirmé (teal) ou infirmé (corail). */
export function Stamp({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 self-start rounded-full px-3 py-1.5 text-[13px] font-bold",
        ok ? "bg-teal-tint text-teal-deep" : "bg-coral-tint text-coral-deep",
      )}
    >
      {ok ? <Check className="size-4" aria-hidden /> : <CircleAlert className="size-4" aria-hidden />}
      {children}
    </span>
  );
}

/** Étiquette courte (dimension plafonnée, hypothèse suivante…). */
export function Tag({
  children,
  tone = "lavender",
  className,
}: {
  children: React.ReactNode;
  tone?: "lavender" | "coral" | "teal" | "gold" | "ink";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-lg px-2.5 py-1 text-[13px] font-bold",
        tone === "lavender" && "bg-lavender text-ink-2",
        tone === "coral" && "bg-coral-tint text-coral-deep",
        tone === "teal" && "bg-teal-tint text-teal-deep",
        tone === "gold" && "bg-gold-tint text-gold-deep",
        tone === "ink" && "bg-ink text-white",
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Lien d'action secondaire (« Pourquoi ? », « Voir le détail »), en corail lisible. */
export function TextLink({
  href,
  onClick,
  icon,
  children,
  className,
}: {
  href?: string;
  onClick?: () => void;
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  const cls = cn(
    "inline-flex items-center gap-1.5 self-start text-[15px] font-semibold text-coral-ink hover:text-coral-deep",
    "rounded-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/25 [&_svg]:size-[18px]",
    className,
  );
  if (href) {
    return (
      <Link href={href} className={cls}>
        {icon}
        {children}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onClick} className={cls}>
      {icon}
      {children}
    </button>
  );
}
