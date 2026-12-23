import { getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";
import { routes } from "@/shared/config/routes";
import {
  Button,
  Eyebrow,
  IconBadge,
  NamedIconView,
  Screen,
  ScreenBody,
  ScreenFooter,
  ScreenHeader,
  ScreenTitle,
} from "@/shared/ui";
import type { Objection } from "@/features/demo";

export interface ObjectionTipsProps {
  projectId: string;
  objection: Objection;
  customerLabel: string;
  fieldHref: string;
}

/** 09b · Ce qui marche souvent face à cette objection, puis retour au terrain. */
export async function ObjectionTips({ projectId, objection, customerLabel, fieldHref }: ObjectionTipsProps) {
  const t = await getTranslations("Parcours");
  return (
    <Screen>
      <ScreenHeader
        backHref={routes.parcours.objection(projectId, objection.id)}
        backLabel={t("back")}
        chip={t("rehearse.objectionChip")}
      />
      <ScreenBody>
        <Eyebrow>{t("rehearse.tips.eyebrow")}</Eyebrow>
        <ScreenTitle className="mt-2">{objection.tipsTitle}</ScreenTitle>
        <ul className="mt-6 flex flex-col gap-2.5">
          {objection.tips.map((tip) => (
            <li key={tip.text} className="flex items-center gap-3.5 rounded-2xl border border-border bg-card p-4">
              <IconBadge tone="teal" size="lg">
                <NamedIconView name={tip.icon} />
              </IconBadge>
              <span className="text-[17px] font-semibold leading-[1.3]">{tip.text}</span>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-base leading-[1.45] text-ink-2">{t("rehearse.tips.note", { customer: customerLabel })}</p>
      </ScreenBody>
      <ScreenFooter>
        <Button asChild className="w-full">
          <Link href={fieldHref}>{t("rehearse.tips.field")}</Link>
        </Button>
      </ScreenFooter>
    </Screen>
  );
}
