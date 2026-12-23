import { cn } from "@/shared/lib/utils";

export type StatTone = "default" | "success" | "danger" | "warn";

const VALUE_TONES: Record<StatTone, string> = {
  default: "text-foreground",
  success: "text-teal-ink",
  danger: "text-coral-ink",
  warn: "text-gold-ink",
};

/** Un chiffre, son unité, et au besoin le seuil : la lecture tient en un coup d'œil. */
export function StatTile({
  value,
  label,
  sub,
  icon,
  tone = "default",
  size = "lg",
  className,
}: {
  value: React.ReactNode;
  label: React.ReactNode;
  sub?: React.ReactNode;
  icon?: React.ReactNode;
  tone?: StatTone;
  /** md 26 px · lg 28 px · xl 30 px. */
  size?: "md" | "lg" | "xl";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "min-w-0 flex-1 rounded-2xl border border-border bg-card px-2.5 py-3.5 text-center",
        className,
      )}
    >
      {icon ? (
        <div className="flex justify-center text-coral-ink [&_svg]:size-[22px]" aria-hidden>
          {icon}
        </div>
      ) : null}
      <div
        className={cn(
          "tabular mt-1 font-display font-extrabold leading-[1.1]",
          size === "md" && "text-[26px]",
          size === "lg" && "text-[28px]",
          size === "xl" && "text-[30px]",
          VALUE_TONES[tone],
        )}
      >
        {value}
      </div>
      <div className="text-sm text-ink-2 break-words hyphens-auto">{label}</div>
      {sub ? <div className="text-[13px] text-muted-foreground">{sub}</div> : null}
    </div>
  );
}

/** Avancement vers un seuil : « 64 /80 poulets » et une barre fine. */
export function MeterTile({
  value,
  target,
  label,
  className,
}: {
  value: number;
  target: number;
  label: string;
  className?: string;
}) {
  const done = value >= target;
  return (
    <div className={cn("min-w-0 flex-1 rounded-2xl border border-border bg-card px-3 py-3.5", className)}>
      <div>
        <span className="tabular font-display text-[28px] font-extrabold">{value}</span>
        <span className="text-[15px] text-muted-foreground">/{target}</span>
      </div>
      <div className="mt-0.5 mb-2.5 text-[13px] leading-tight text-ink-2 break-words hyphens-auto">{label}</div>
      <ProgressBar value={target ? value / target : 0} tone={done ? "teal" : "coral"} size="sm" label={`${value} / ${target} ${label}`} />
    </div>
  );
}

/** Rangée de tuiles de même largeur. */
export function StatRow({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("mt-3.5 flex gap-2.5", className)}>{children}</div>;
}

/** Barre de progression, avec un trait pour le seuil fixé avant le test. */
export function ProgressBar({
  value,
  mark,
  tone = "coral",
  size = "md",
  label,
}: {
  /** 0 → 1 (borné). */
  value: number;
  /** Position du seuil, 0 → 1. */
  mark?: number;
  tone?: "coral" | "teal";
  size?: "sm" | "md" | "lg";
  label: string;
}) {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  const h = size === "sm" ? "h-1.5" : size === "md" ? "h-2.5" : "h-3";
  return (
    <div
      className={cn("relative rounded-full bg-lavender", h)}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pct)}
    >
      <div
        className={cn("h-full rounded-full", tone === "coral" ? "bg-coral" : "bg-teal")}
        style={{ width: `${pct}%` }}
      />
      {mark !== undefined ? (
        <span
          aria-hidden
          className="absolute -top-1 -bottom-1 w-[3px] -translate-x-full rounded-sm bg-foreground"
          style={{ left: `${Math.max(0, Math.min(1, mark)) * 100}%` }}
        />
      ) : null}
    </div>
  );
}

/** Échelle de preuve en 5 segments (1 avis → 5 paiement répété). */
export function ProofLadderBar({ level, label }: { level: number; label: string }) {
  return (
    <div className="flex gap-1.5" role="img" aria-label={label}>
      {[1, 2, 3, 4, 5].map((step) => (
        <span
          key={step}
          className={cn("h-2.5 flex-1 rounded-[5px]", step <= level ? "bg-teal" : "bg-track")}
        />
      ))}
    </div>
  );
}
