import { getTranslations } from "next-intl/server";
import { Bell, Check, Flag } from "lucide-react";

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
  ScreenTitle,
} from "@/shared/ui";
import { startFreeSprint } from "../actions";

export interface StartOfferProps {
  projectId: string;
  /** Montant d'un sprint, groupé par milliers (« 2 700 »), en FCFA. */
  sprintPrice: string;
  /** La formule au mois : son montant (« 30 000 »), et combien de projets elle couvre. */
  monthPrice: string;
  monthProjects: number;
  /** Premier projet du porteur : le sprint 1 est offert. */
  firstSprintFree: boolean;
}

/**
 * 05 · Le porteur passe à l'action. Sur son premier projet, le sprint 1 est offert ;
 * ensuite, chaque sprint se paie par Wave à son ouverture, jamais pendant, ou le mois.
 */
export async function StartOffer({
  projectId,
  sprintPrice,
  monthPrice,
  monthProjects,
  firstSprintFree,
}: StartOfferProps) {
  const t = await getTranslations("Parcours");
  const perks = [
    { key: "sprints", icon: <Flag /> },
    { key: "reminders", icon: <Bell /> },
    { key: "proofs", icon: <Check /> },
  ] as const;

  return (
    <Screen>
      <ScreenHeader backHref={routes.parcours.fiche(projectId)} backLabel={t("back")} chip={t("start.chip")} />
      <ScreenBody>
        <Eyebrow>{firstSprintFree ? t("start.eyebrowFree") : t("start.eyebrow")}</Eyebrow>
        <ScreenTitle className="mt-2">{firstSprintFree ? t("start.titleFree") : t("start.title")}</ScreenTitle>
        <ul className="mt-6 flex flex-col gap-3">
          {perks.map((perk) => (
            <li key={perk.key} className="flex items-center gap-3">
              <IconBadge tone="coral" size="sm">
                {perk.icon}
              </IconBadge>
              <span className="text-base font-semibold">{t(`start.perks.${perk.key}`)}</span>
            </li>
          ))}
        </ul>
        <Panel className="mt-6">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-[34px] font-extrabold">
              {firstSprintFree ? t("start.free") : sprintPrice}
            </span>
            <span className="text-[15px] text-ink-2">
              {firstSprintFree ? t("start.forSprint1") : t("start.perSprint")}
            </span>
          </div>
          <p className="mt-1 text-sm text-ink-2">
            {firstSprintFree ? t("start.thenFree", { price: sprintPrice }) : t("start.then")}
          </p>
          <p className="mt-1 text-sm text-ink-2">
            {t("start.orMonth", { price: monthPrice, projects: monthProjects })}
          </p>
        </Panel>
      </ScreenBody>
      <ScreenFooter>
        {firstSprintFree ? (
          <form action={startFreeSprint}>
            <input type="hidden" name="projectId" value={projectId} />
            <Button type="submit" className="w-full">
              {t("start.launch")}
            </Button>
          </form>
        ) : (
          <Button asChild className="w-full">
            <Link href={routes.parcours.pay(projectId, "s1")}>{t("start.pay")}</Link>
          </Button>
        )}
      </ScreenFooter>
    </Screen>
  );
}
