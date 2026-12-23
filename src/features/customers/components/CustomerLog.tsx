import { getTranslations } from "next-intl/server";
import { Banknote, Check } from "lucide-react";

import { cn } from "@/shared/lib/utils";
import { Eyebrow, IconBadge, Panel, Screen, ScreenBody, ScreenTitle, StatRow, StatTile } from "@/shared/ui";
import type { CellState } from "@/features/demo";
import type { CustomerLogView } from "../api";
import { AddCustomerEvent } from "./AddCustomerEvent";

export type CustomerLogProps = CustomerLogView;

/** 13 · Mes clients : qui achète, qui rachète, semaine après semaine. */
export async function CustomerLog({
  stage,
  customersNoun,
  weeks,
  rows,
  rebought,
  referrals,
  highlight,
}: CustomerLogProps) {
  const t = await getTranslations("Parcours.customers");
  const count = rows.length;
  return (
    <Screen>
      <ScreenBody className="pt-[18px] pb-4">
        <Eyebrow>{stage}</Eyebrow>
        <ScreenTitle size="md" className="mt-1">
          {t("title")}
        </ScreenTitle>

        <StatRow className="gap-2">
          <StatTile value={count} label={customersNoun} />
          <StatTile
            value={`${rebought}/${count}`}
            label={t("rebought", { count: rebought })}
            tone={count > 0 && rebought * 2 >= count ? "success" : "default"}
          />
          <StatTile value={referrals} label={t("referrals", { count: referrals })} />
        </StatRow>

        {count > 0 ? (
          <Panel className="mt-2.5 p-4">
            <table className="w-full border-collapse">
              <caption className="sr-only">{t("gridCaption")}</caption>
              <thead>
                <tr>
                  <th scope="col" className="pb-1.5 text-left text-sm font-bold">
                    {t("everyWeek")}
                  </th>
                  {Array.from({ length: weeks }, (_, i) => (
                    <th key={i} scope="col" className="w-[44px] pb-1.5 text-center text-xs font-bold text-muted-foreground">
                      {t("week", { n: i + 1 })}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.code} className="border-t border-border">
                    <th scope="row" className="py-2 text-left text-[15px] font-bold">
                      {row.code}
                    </th>
                    {row.cells.map((cell, i) => (
                      <td key={i} className="py-2">
                        <Cell state={cell} label={t(`cell.${cell}`)} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </Panel>
        ) : (
          <Panel className="mt-2.5 text-[15px] text-ink-2">{t("empty")}</Panel>
        )}

        {highlight ? (
          <Panel tone="warm" className="mt-2.5 flex items-center gap-3 p-3.5">
            <IconBadge tone="white">
              <Banknote />
            </IconBadge>
            <p className="text-base font-bold leading-[1.35]">{highlight}</p>
          </Panel>
        ) : null}

        <AddCustomerEvent codes={rows.map((row) => row.code)} className="mt-3" />
      </ScreenBody>
    </Screen>
  );
}

function Cell({ state, label }: { state: CellState; label: string }) {
  const base = "mx-auto flex size-[34px] items-center justify-center rounded-full";
  if (state === "ok") {
    return (
      <span className={cn(base, "bg-teal text-white")} role="img" aria-label={label}>
        <Check className="size-[18px]" strokeWidth={3} aria-hidden />
      </span>
    );
  }
  if (state === "first") {
    return (
      <span className={cn(base, "bg-gold text-[11px] font-extrabold text-ink")} role="img" aria-label={label}>
        1er
      </span>
    );
  }
  if (state === "none") {
    return (
      <span className={cn(base, "bg-lavender text-muted-foreground")} role="img" aria-label={label}>
        —
      </span>
    );
  }
  return <span className={cn(base, "border-[1.5px] border-track")} role="img" aria-label={label} />;
}
