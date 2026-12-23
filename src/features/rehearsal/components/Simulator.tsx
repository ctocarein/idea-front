"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Eye } from "lucide-react";

import { routes } from "@/shared/config/routes";
import { formatFcfa, formatNumber, formatSigned } from "@/shared/lib/format";
import { cn } from "@/shared/lib/utils";
import {
  Button,
  DetailsLink,
  Eyebrow,
  FooterLink,
  Panel,
  Screen,
  ScreenBody,
  ScreenFooter,
  ScreenHeader,
  ScreenTitle,
  Segmented,
} from "@/shared/ui";
import { Link } from "@/i18n/navigation";
import type { PoultrySimulator } from "@/features/demo";
import { computeMargin, type MarginVerdict } from "../lib/margin";

export interface SimulatorProps {
  projectId: string;
  simulator: PoultrySimulator;
  fieldHref: string;
  objectionHref: string | null;
}

const RESULT_TONE: Record<MarginVerdict, string> = {
  loss: "text-coral",
  thin: "text-gold",
  ok: "text-teal",
};

/** 08 · Le simulateur : trois leviers, la marge d'une bande et sur un an. */
export function Simulator({ projectId, simulator: sim, fieldHref, objectionHref }: SimulatorProps) {
  const t = useTranslations("Parcours.rehearse");
  const tp = useTranslations("Parcours");
  const [feedHike, setFeedHike] = useState(sim.defaults.feedHike);
  const [price, setPrice] = useState(sim.defaults.price);
  const [mortality, setMortality] = useState(sim.defaults.mortality);
  const r = computeMargin(sim, { feedHike, price, mortality });
  const marginText = formatSigned(r.margin);

  const message =
    r.verdict === "loss"
      ? feedHike > 0
        ? t("sim.lossFeed", { hike: feedHike })
        : t("sim.loss")
      : r.verdict === "thin"
        ? t("sim.thin", { pct: Math.round(r.ratio * 100) })
        : t("sim.ok");

  const pct = (v: number) => (v === 0 ? "0" : `${v > 0 ? "+" : "\u2212"}${Math.abs(v)}\u00a0%`);

  return (
    <Screen>
      <ScreenHeader
        backHref={routes.parcours.week(projectId)}
        backLabel={tp("back")}
        chip={t("simChip")}
      />
      <ScreenBody>
        <Eyebrow>{t("sim.eyebrow")}</Eyebrow>
        <ScreenTitle className="mt-2">{t("sim.title")}</ScreenTitle>

        <Lever label={t("sim.feed")} aside={t("sim.feedKg", { price: formatNumber(r.feedKgPrice) })}>
          <Segmented
            variant="pills"
            label={t("sim.feed")}
            items={sim.feedHikes.map((v) => ({ value: v, label: pct(v) }))}
            value={feedHike}
            onChange={setFeedHike}
          />
        </Lever>
        <Lever label={t("sim.price")}>
          <Segmented
            variant="pills"
            label={t("sim.price")}
            items={sim.prices.map((v) => ({ value: v, label: formatNumber(v) }))}
            value={price}
            onChange={setPrice}
          />
        </Lever>
        <Lever label={t("sim.mortality")}>
          <Segmented
            variant="pills"
            label={t("sim.mortality")}
            items={sim.mortalities.map((v) => ({ value: v, label: `${v}\u00a0%` }))}
            value={mortality}
            onChange={setMortality}
          />
        </Lever>

        <Panel tone="night" className="mt-[18px]" aria-live="polite">
          <span className="text-sm text-on-dark-faint">{r.margin < 0 ? t("sim.lossLabel") : t("sim.marginLabel")}</span>
          <div
            className={cn(
              "tabular font-display font-extrabold leading-[1.1]",
              marginText.length > 9 ? "text-[32px]" : "text-[40px]",
              RESULT_TONE[r.verdict],
            )}
          >
            {marginText} <span className="text-base font-semibold text-on-dark-faint">FCFA</span>
          </div>
          <div className="mt-3 flex items-baseline justify-between border-t border-white/15 pt-3">
            <span className="text-[15px] text-on-dark-muted">{t("sim.year", { batches: sim.batchesPerYear })}</span>
            <strong className={cn("tabular font-display text-xl", RESULT_TONE[r.verdict])}>{formatSigned(r.perYear)}</strong>
          </div>
          <p className="mt-2.5 text-[15px] font-semibold leading-[1.4]">{message}</p>
        </Panel>
        <DetailsLink className="mt-3" label={t("sim.costs")} title={t("sim.costsTitle")} icon={<Eye aria-hidden />}>
          <ul className="flex flex-col divide-y divide-border">
            {sim.costs.map((cost) => (
              <li key={cost.key} className="flex justify-between gap-4 py-2.5 text-[15px]">
                <span>{cost.label}</span>
                <span className="tabular font-semibold text-foreground">
                  {formatFcfa(cost.key === "feed" ? cost.fcfa * (1 + feedHike / 100) : cost.fcfa)}
                </span>
              </li>
            ))}
            <li className="flex justify-between gap-4 py-2.5 text-[15px] font-bold text-foreground">
              <span>{t("sim.revenue", { sold: formatNumber(r.sold), price: formatNumber(price) })}</span>
              <span className="tabular">{formatFcfa(r.revenue)}</span>
            </li>
          </ul>
        </DetailsLink>
      </ScreenBody>
      <ScreenFooter>
        <Button asChild className="w-full">
          <Link href={fieldHref}>{t("sim.test")}</Link>
        </Button>
        {objectionHref ? <FooterLink href={objectionHref}>{t("sim.objections")}</FooterLink> : null}
      </ScreenFooter>
    </Screen>
  );
}

function Lever({ label, aside, children }: { label: string; aside?: string; children: React.ReactNode }) {
  return (
    <div className="mt-3.5">
      <div className="mb-1.5 flex justify-between text-sm font-semibold text-ink-2">
        <span>{label}</span>
        {aside ? <span className="text-foreground">{aside}</span> : null}
      </div>
      {children}
    </div>
  );
}
