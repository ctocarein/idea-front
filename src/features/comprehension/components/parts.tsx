import { cn } from "@/shared/lib/utils";
import { Eyebrow, IconBadge, type BadgeTone } from "@/shared/ui";

/** Une ligne « libellé + réponse » avec son icône (le problème, pour qui, la solution). */
export function SummaryLine({
  icon,
  tone,
  label,
  children,
}: {
  icon: React.ReactNode;
  tone: BadgeTone;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3.5 border-b border-border py-3.5">
      <IconBadge tone={tone}>{icon}</IconBadge>
      <div className="flex min-w-0 flex-col gap-0.5">
        <Eyebrow>{label}</Eyebrow>
        <span className="text-[17px] font-semibold leading-[1.35]">{children}</span>
      </div>
    </div>
  );
}

/** La fiche telle qu'elle part sur WhatsApp : le nom du projet et sa promesse. */
export function FicheCard({ title, tagline, className }: { title: string; tagline: string; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-1.5 rounded-[18px] bg-ink p-5 text-white", className)}>
      <div className="flex items-center gap-1.5">
        <span className="font-display text-[13px] font-extrabold">ideaxion</span>
        <span className="size-[5px] rounded-full bg-coral" aria-hidden />
      </div>
      <span className="mt-2 font-display text-[24px] font-extrabold leading-tight">{title}</span>
      <span className="text-[15px] leading-[1.4] text-on-dark-muted">{tagline}</span>
    </div>
  );
}

/** Met en gras un mot d'une phrase (« il faut des maquis qui **paient** »). */
export function Emphasis({ text, word }: { text: string; word: string }) {
  const at = text.indexOf(word);
  if (!word || at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <strong>{word}</strong>
      {text.slice(at + word.length)}
    </>
  );
}
