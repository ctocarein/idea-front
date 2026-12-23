import { getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";
import { routes } from "@/shared/config/routes";
import { Button, Eyebrow, Screen, ScreenBody, ScreenFooter, Tag } from "@/shared/ui";
import { AXES, LayeredRadar } from "@/features/scoring";
import type { ProofRadarView } from "../api";

export type ProofRadarProps = ProofRadarView;

const axis = (key: string) => AXES.find((a) => a.key === key);

/** 15 · Mon radar : le score avec preuves, ce que disent les mots, et le point de départ. */
export async function ProofRadar({ projectId, radar, score, wordsScore, startScore, lift }: ProofRadarProps) {
  const t = await getTranslations("Parcours.radar");
  const showStart = startScore !== score;
  const certificate = (
    <Button asChild variant={lift ? "outline" : "primary"} className="w-full">
      <Link href={routes.parcours.certificate(projectId)}>{t("certificate")}</Link>
    </Button>
  );
  const liftDimension = lift?.kind === "options" ? axis(lift.dimension) : undefined;
  return (
    <Screen>
      <ScreenBody className="pt-[18px]">
        <Eyebrow>{t("eyebrow")}</Eyebrow>
        <div className="mt-1 flex items-baseline gap-2.5">
          <span className="tabular font-display text-[52px] font-extrabold leading-none">{score}</span>
          <span className="text-base font-bold text-teal-deep">{radar.tier}</span>
        </div>
        <p className="mt-1.5 text-[15px] text-ink-2">
          {showStart ? t("summaryWithStart", { words: wordsScore, start: startScore }) : t("summary", { words: wordsScore })}
        </p>
        <div className="mt-1 flex justify-center">
          <LayeredRadar
            proofs={radar.proofs}
            words={radar.words}
            start={showStart ? radar.start : undefined}
            capped={radar.caps.map((cap) => cap.dimension)}
            size={220}
            label={t("radarLabel", { score, words: wordsScore })}
          />
        </div>
        <ul className="flex justify-center gap-3.5 text-[13px] text-ink-2" aria-hidden>
          <Legend swatch="h-1 w-4 rounded-sm bg-gradient-to-r from-coral to-gold">{t("legend.proofs")}</Legend>
          <Legend swatch="w-4 border-t-2 border-dashed border-muted-foreground">{t("legend.words")}</Legend>
          {showStart ? (
            <Legend swatch="size-3 rounded-[3px] border border-on-dark-faint bg-lavender">{t("legend.start")}</Legend>
          ) : null}
        </ul>
        {radar.caps.length > 0 ? (
          <div className="mt-3.5 flex flex-wrap gap-2">
            {radar.caps.map((cap) => {
              const a = axis(cap.dimension);
              return (
                <Tag key={cap.dimension} tone="coral">
                  {t("cap", { code: a?.code ?? cap.dimension, label: a?.label ?? "", cap: cap.cap })}
                </Tag>
              );
            })}
          </div>
        ) : null}
      </ScreenBody>
      <ScreenFooter pair={Boolean(lift)}>
        {certificate}
        {lift ? (
          <Button asChild className="w-full">
            <Link href={lift.href}>
              {lift.kind === "options" ? t("liftCap", { code: liftDimension?.code ?? "" }) : t("liftSprint")}
            </Link>
          </Button>
        ) : null}
      </ScreenFooter>
    </Screen>
  );
}

function Legend({ swatch, children }: { swatch: string; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-1.5">
      <span className={swatch} />
      {children}
    </li>
  );
}
