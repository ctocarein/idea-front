"use client";

import { cn } from "@/shared/lib/utils";

/**
 * Choix exclusif en pastilles (période d'abonnement, piste du cycle, leviers du simulateur).
 * Contrôlé : le parent garde la valeur.
 */
export function Segmented<T extends string | number>({
  items,
  value,
  onChange,
  label,
  variant = "tabs",
  className,
}: {
  items: ReadonlyArray<{ value: T; label: string }>;
  value: T;
  onChange: (value: T) => void;
  /** Nom accessible du groupe. */
  label: string;
  /** `tabs` : rail lavande, l'actif en blanc. `pills` : pastilles séparées, l'actif en indigo. */
  variant?: "tabs" | "pills";
  className?: string;
}) {
  if (variant === "pills") {
    return (
      <div role="group" aria-label={label} className={cn("flex gap-1.5", className)}>
        {items.map((item) => {
          const on = item.value === value;
          return (
            <button
              key={String(item.value)}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(item.value)}
              className={cn(
                "h-11 min-w-0 flex-1 rounded-xl border text-[15px] font-semibold transition-colors",
                "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/25",
                on ? "border-foreground bg-foreground text-background" : "border-border bg-card text-foreground",
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    );
  }
  return (
    <div role="group" aria-label={label} className={cn("flex rounded-xl bg-lavender p-1", className)}>
      {items.map((item) => {
        const on = item.value === value;
        return (
          <button
            key={String(item.value)}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(item.value)}
            className={cn(
              "flex-1 rounded-[9px] py-2 text-sm transition-colors",
              "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/25",
              on ? "bg-card font-bold text-foreground" : "font-semibold text-ink-2",
            )}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
