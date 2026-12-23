"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Check, Store } from "lucide-react";

import { Link } from "@/i18n/navigation";
import { routes } from "@/shared/config/routes";
import {
  Button,
  Eyebrow,
  IconBadge,
  Panel,
  Screen,
  ScreenBody,
  ScreenFooter,
  ScreenHeader,
} from "@/shared/ui";
import type { Objection } from "@/features/demo";

export interface ObjectionDrillProps {
  projectId: string;
  objection: Objection;
  customersLabel: string;
}

/**
 * 09a · L'objection la plus fréquente, la dernière réponse du porteur et son retour.
 * « Réessayer » rouvre une réponse libre, à comparer ensuite à ce qui marche
 * (le retour automatique sur une réponse libre arrivera avec le back).
 */
export function ObjectionDrill({ projectId, objection, customersLabel }: ObjectionDrillProps) {
  const t = useTranslations("Parcours");
  const [retry, setRetry] = useState(false);
  const tipsHref = routes.parcours.objectionTips(projectId, objection.id);
  return (
    <Screen>
      <ScreenHeader
        backHref={routes.parcours.simulator(projectId)}
        backLabel={t("back")}
        chip={t("rehearse.objectionChip")}
      />
      <ScreenBody>
        <Eyebrow>
          {t("rehearse.objection.eyebrow", { rank: objection.rank, customers: customersLabel, theme: objection.theme })}
        </Eyebrow>
        <Panel tone="night" className="mt-2.5 p-5">
          <Store className="size-6 text-gold" aria-hidden />
          <p className="mt-2.5 font-display text-[28px] font-extrabold leading-[1.2]">« {objection.quote} »</p>
        </Panel>
        <Eyebrow className="mt-5">{t("rehearse.objection.yourAnswer")}</Eyebrow>
        {retry ? (
          <>
            <label htmlFor="objection-answer" className="sr-only">
              {t("rehearse.objection.yourAnswer")}
            </label>
            <textarea
              id="objection-answer"
              rows={5}
              autoFocus
              placeholder={t("rehearse.objection.placeholder")}
              className="mt-2 w-full resize-none rounded-[18px] border border-border bg-card p-4 text-[17px] leading-[1.4] placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/25"
            />
          </>
        ) : (
          <>
            <Panel tone="quote" className="mt-2 p-4">
              <p className="text-[17px] leading-[1.4]">{objection.lastAttempt.answer}</p>
            </Panel>
            <Panel tone="success" className="mt-3.5 flex items-center gap-3 p-4">
              <IconBadge tone="white" className="text-teal-deep">
                <Check />
              </IconBadge>
              <p className="font-display text-[19px] font-bold leading-[1.3]">{objection.lastAttempt.feedback}</p>
            </Panel>
          </>
        )}
      </ScreenBody>
      <ScreenFooter pair>
        <Button type="button" variant="outline" className="w-full" onClick={() => setRetry((r) => !r)}>
          {retry ? t("rehearse.objection.cancel") : t("rehearse.objection.retry")}
        </Button>
        <Button asChild className="w-full">
          <Link href={tipsHref}>{retry ? t("rehearse.objection.compare") : t("rehearse.objection.whatWorks")}</Link>
        </Button>
      </ScreenFooter>
    </Screen>
  );
}
