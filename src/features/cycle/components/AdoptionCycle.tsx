"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Check, X } from "lucide-react";

import { cn } from "@/shared/lib/utils";
import { Eyebrow, Panel, Screen, ScreenBody, ScreenTitle, Segmented } from "@/shared/ui";
import type { CycleStage, Snapshot, Track } from "@/features/demo";

export interface AdoptionCycleProps {
  cycle: Snapshot["cycle"];
}

/** 14 · Mon cycle : les étapes prouvées, certifiées, en cours ; et ce qui manque pour construire. */
export function AdoptionCycle({ cycle }: AdoptionCycleProps) {
  const t = useTranslations("Parcours");
  const [track, setTrack] = useState<Track>("adoption");
  const stages = cycle[track];
  return (
    <Screen>
      <ScreenBody className="pt-[18px] pb-4">
        <ScreenTitle size="md">{t("cycle.title")}</ScreenTitle>
        <Segmented
          className="mt-3"
          label={t("cycle.trackLabel")}
          items={[
            { value: "adoption", label: t("track.adoption") },
            { value: "feasibility", label: t("track.feasibility") },
          ]}
          value={track}
          onChange={setTrack}
        />
        <ol className="mt-[18px]">
          {stages.map((stage, i) => (
            <Stage key={stage.label} stage={stage} n={i + 1} last={i === stages.length - 1} />
          ))}
        </ol>
        <Panel tone="night" className="mt-1.5 p-4">
          <Eyebrow tone="gold">{cycle.gate.label}</Eyebrow>
          <p className="mt-1.5 font-display text-[19px] font-bold leading-[1.3]">{cycle.gate.text}</p>
        </Panel>
      </ScreenBody>
    </Screen>
  );
}

function Stage({ stage, n, last }: { stage: CycleStage; n: number; last: boolean }) {
  const t = useTranslations("Parcours.cycle.state");
  const tag =
    stage.state === "done"
      ? { text: stage.certified ? t("certified") : t("proven"), cls: "bg-teal-tint text-teal-deep" }
      : stage.state === "now"
        ? { text: t("now"), cls: "bg-gold-tint text-gold-deep" }
        : stage.state === "infirmed"
          ? { text: t("infirmed"), cls: "bg-coral-tint text-coral-deep" }
          : null;
  return (
    <li className="relative flex gap-3.5 pb-3.5">
      <Dot state={stage.state} n={n} />
      {last ? null : (
        <span
          aria-hidden
          className={cn(
            "absolute top-9 -bottom-1.5 left-[15px] w-0.5",
            stage.state === "done" ? "bg-teal" : "bg-border",
          )}
        />
      )}
      <div className="flex-1 pt-[5px]">
        <div className="flex flex-wrap items-center gap-2">
          <strong className="text-base">{stage.label}</strong>
          {tag ? <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold", tag.cls)}>{tag.text}</span> : null}
        </div>
        {stage.note ? <p className="mt-0.5 text-sm text-ink-2">{stage.note}</p> : null}
      </div>
    </li>
  );
}

function Dot({ state, n }: { state: CycleStage["state"]; n: number }) {
  const base = "flex size-8 shrink-0 items-center justify-center rounded-full text-sm";
  if (state === "done") {
    return (
      <span className={cn(base, "bg-teal text-white")} aria-hidden>
        <Check className="size-[18px]" strokeWidth={3} />
      </span>
    );
  }
  if (state === "infirmed") {
    return (
      <span className={cn(base, "bg-coral-tint text-coral-deep")} aria-hidden>
        <X className="size-[18px]" strokeWidth={3} />
      </span>
    );
  }
  if (state === "now") {
    return (
      <span className={cn(base, "bg-ink font-extrabold text-gold dark:bg-lavender")} aria-hidden>
        {n}
      </span>
    );
  }
  return (
    <span className={cn(base, "border-[1.5px] border-track font-semibold text-muted-foreground")} aria-hidden>
      {n}
    </span>
  );
}
