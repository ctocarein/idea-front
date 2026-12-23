import { cn } from "@/shared/lib/utils";

/** Séparateur de jour dans un fil de messages. */
export function DayChip({ children }: { children: React.ReactNode }) {
  return (
    <span className="self-center rounded-lg bg-card px-2.5 py-1 text-xs text-muted-foreground">
      {children}
    </span>
  );
}

/** Bulle de message : à droite pour le porteur, à gauche pour l'autre. */
export function ChatBubble({
  mine = false,
  time,
  children,
  className,
}: {
  mine?: boolean;
  time?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex max-w-[292px] flex-col gap-1 px-3 py-2.5 shadow-[0_1px_1px_rgba(28,22,51,0.08)]",
        mine
          ? "self-end rounded-[16px_16px_4px_16px] bg-warm-tint"
          : "self-start rounded-[16px_16px_16px_4px] bg-card",
        className,
      )}
    >
      <div className="text-base leading-[1.4]">{children}</div>
      {time ? <span className="self-end text-[11px] text-muted-foreground">{time}</span> : null}
    </div>
  );
}
