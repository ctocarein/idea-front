"use client";

import { useCallback, useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Mic, Square } from "lucide-react";

import { routes } from "@/shared/config/routes";
import { formatClock } from "@/shared/lib/format";
import { cn } from "@/shared/lib/utils";
import { Button, Eyebrow, Screen, ScreenBody, ScreenFooter, ScreenHeader, ScreenTitle } from "@/shared/ui";
import { startComprehension } from "../actions";
import { useDictation } from "../lib/use-dictation";

const MAX_SECONDS = 180;
// Hauteurs fixes de l'onde (pas d'aléatoire : même rendu serveur et navigateur).
const WAVE = [6, 10, 16, 9, 20, 13, 24, 11, 18, 8, 22, 14, 26, 12, 17, 9, 21, 15, 10, 19, 7, 13, 16, 9, 12, 6, 10, 8];

/**
 * 01 · Le porteur raconte son projet à voix haute (3 minutes au plus), voit le texte
 * et le corrige. Le texte part, jamais l'audio.
 */
export function Dictation() {
  const t = useTranslations("Parcours");
  const locale = useLocale();
  const [text, setText] = useState("");
  const [seconds, setSeconds] = useState(0);

  const append = useCallback((chunk: string) => {
    setText((current) => (current ? `${current} ${chunk}` : chunk));
  }, []);
  const { supported, listening, toggle } = useDictation(locale, append);

  useEffect(() => {
    if (!listening) return;
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [listening]);

  useEffect(() => {
    if (listening && seconds >= MAX_SECONDS) toggle();
  }, [listening, seconds, toggle]);

  return (
    <Screen>
      <ScreenHeader
        backHref={routes.home}
        backLabel={t("back")}
        chip={t("understand.chip", { step: 1 })}
        chipTone="light"
      />
      <form action={startComprehension} className="flex flex-1 flex-col">
        <ScreenBody>
          <Eyebrow>{t("understand.dictation.eyebrow")}</Eyebrow>
          <ScreenTitle className="mt-2">{t("understand.dictation.title")}</ScreenTitle>

          <div className="mt-8 flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={toggle}
              disabled={!supported}
              aria-pressed={listening}
              aria-label={listening ? t("understand.dictation.stop") : t("understand.dictation.start")}
              className={cn(
                "flex size-[104px] items-center justify-center rounded-full bg-coral-strong text-white",
                "ring-[12px] ring-coral-tint transition-transform active:scale-95",
                "focus-visible:outline-none focus-visible:ring-coral disabled:opacity-60",
              )}
            >
              {listening ? <Square className="size-9 fill-current" aria-hidden /> : <Mic className="size-[42px]" aria-hidden />}
            </button>
            <p className="mt-3.5 font-display text-[22px] font-extrabold tabular" aria-live="polite">
              {formatClock(seconds)}{" "}
              <span className="font-semibold text-muted-foreground">/ {formatClock(MAX_SECONDS)}</span>
            </p>
            <div className="flex h-7 w-[220px] items-center justify-between" aria-hidden>
              {WAVE.map((h, i) => (
                <span
                  key={i}
                  className={cn("w-1 rounded-full", listening ? "animate-pulse bg-coral" : "bg-track")}
                  style={{ height: h, animationDelay: `${(i % 7) * 120}ms` }}
                />
              ))}
            </div>
          </div>

          <label htmlFor="dictation-text" className="sr-only">
            {t("understand.dictation.transcriptLabel")}
          </label>
          <textarea
            id="dictation-text"
            name="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t("understand.dictation.placeholder")}
            rows={4}
            className={cn(
              "mt-6 w-full resize-none rounded-[18px] border border-border bg-card p-[18px]",
              "text-base leading-[1.5] text-ink-2 placeholder:text-muted-foreground",
              "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/25",
            )}
          />
          {!supported ? (
            <p className="mt-2 text-sm text-muted-foreground">{t("understand.dictation.unsupported")}</p>
          ) : null}
        </ScreenBody>
        <ScreenFooter>
          <Button type="submit" disabled={!text.trim()} className="w-full">
            {t("understand.dictation.send")}
          </Button>
          <p className="pt-3 text-center text-[15px] font-semibold text-ink-2">{t("understand.dictation.privacy")}</p>
        </ScreenFooter>
      </form>
    </Screen>
  );
}
