"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Bell, Check, Flag } from "lucide-react";

import { routes } from "@/shared/config/routes";
import { cn } from "@/shared/lib/utils";
import {
  Button,
  Eyebrow,
  IconBadge,
  Modal,
  Panel,
  Screen,
  ScreenBody,
  ScreenFooter,
  ScreenHeader,
  ScreenTitle,
  Segmented,
} from "@/shared/ui";
import { subscribe } from "../actions";

export interface PaywallProps {
  projectId: string;
  methods: string[];
  weekPrice: string;
  monthPrice: string;
}

/**
 * 05 · Le porteur s'abonne quand il veut agir : sprints, relances, preuves vérifiées.
 * Paiement Mobile Money d'abord (lot 4) ; ici, le paiement est simulé.
 */
export function Paywall({ projectId, methods, weekPrice, monthPrice }: PaywallProps) {
  const t = useTranslations("Parcours");
  const [period, setPeriod] = useState<"week" | "month">("week");
  const [method, setMethod] = useState(methods[0]);
  const [choosing, setChoosing] = useState(false);
  const others = methods.filter((m) => m !== method);

  const perks = [
    { key: "sprints", icon: <Flag /> },
    { key: "reminders", icon: <Bell /> },
    { key: "proofs", icon: <Check /> },
  ] as const;

  return (
    <Screen>
      <ScreenHeader
        backHref={routes.parcours.fiche(projectId)}
        backLabel={t("back")}
        chip={t("subscribe.chip")}
      />
      <form action={subscribe} className="flex flex-1 flex-col">
        <input type="hidden" name="projectId" value={projectId} />
        <input type="hidden" name="period" value={period} />
        <input type="hidden" name="method" value={method} />
        <ScreenBody>
          <Eyebrow>{t("subscribe.eyebrow")}</Eyebrow>
          <ScreenTitle className="mt-2">{t("subscribe.title")}</ScreenTitle>
          <ul className="mt-6 flex flex-col gap-3">
            {perks.map((perk) => (
              <li key={perk.key} className="flex items-center gap-3">
                <IconBadge tone="coral" size="sm">
                  {perk.icon}
                </IconBadge>
                <span className="text-base font-semibold">{t(`subscribe.perks.${perk.key}`)}</span>
              </li>
            ))}
          </ul>
          <Panel className="mt-6">
            <Segmented
              label={t("subscribe.period")}
              items={[
                { value: "week", label: t("subscribe.week") },
                { value: "month", label: t("subscribe.month") },
              ]}
              value={period}
              onChange={setPeriod}
            />
            <div className="mt-3.5 flex items-baseline gap-2">
              <span className="font-display text-[34px] font-extrabold">
                {period === "week" ? weekPrice : monthPrice}
              </span>
              <span className="text-[15px] text-ink-2">
                {period === "week" ? t("subscribe.perWeek") : t("subscribe.perMonth")}
              </span>
            </div>
            <span className="text-sm text-ink-2">{t("subscribe.cancel")}</span>
          </Panel>
          <Panel className="mt-3 p-3.5">
            <div className="flex items-center gap-3">
              <IconBadge tone="ink" size="sm">
                <span className="font-display text-sm font-extrabold">{method.charAt(0)}</span>
              </IconBadge>
              <span className="text-base font-semibold">{method}</span>
              <button
                type="button"
                onClick={() => setChoosing(true)}
                className="ml-auto rounded-md text-sm font-semibold text-coral-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/25"
              >
                {t("subscribe.change")}
              </button>
            </div>
            <span className="mt-2 block text-[13px] text-muted-foreground">
              {t("subscribe.others", { list: others.join(", ") })}
            </span>
          </Panel>
        </ScreenBody>
        <ScreenFooter>
          <Button type="submit" className="w-full">
            {t("subscribe.pay", { method })}
          </Button>
        </ScreenFooter>
      </form>
      <Modal open={choosing} onOpenChange={setChoosing} title={t("subscribe.method")}>
        <ul className="flex flex-col gap-2">
          {methods.map((m) => (
            <li key={m}>
              <button
                type="button"
                aria-pressed={m === method}
                onClick={() => {
                  setMethod(m);
                  setChoosing(false);
                }}
                className={cn(
                  "flex h-12 w-full items-center rounded-xl border px-4 text-left text-base font-semibold",
                  m === method ? "border-foreground" : "border-border",
                )}
              >
                {m}
                {m === method ? <Check className="ml-auto size-5" aria-hidden /> : null}
              </button>
            </li>
          ))}
        </ul>
      </Modal>
    </Screen>
  );
}
