import { getTranslations } from "next-intl/server";
import { Banknote, CircleAlert, MessageCircle, Store, Truck } from "lucide-react";

import { Link } from "@/i18n/navigation";
import { routes } from "@/shared/config/routes";
import { cn } from "@/shared/lib/utils";
import {
  Button,
  DetailsLink,
  Eyebrow,
  FooterLink,
  IconBadge,
  NamedIconView,
  Panel,
  Screen,
  ScreenBody,
  ScreenFooter,
  ScreenHeader,
  ScreenTitle,
  StatRow,
  StatTile,
  Tag,
} from "@/shared/ui";
import { AXES, LayeredRadar } from "@/features/scoring";
import { scoreOf, type AdoptionQuestion, type Clarity } from "@/features/demo";
import type { ComprehensionView } from "../api";
import { Emphasis, FicheCard, SummaryLine } from "./parts";
import { CLARITY_TONE, QUESTION_ICONS } from "./questions";

const axisCode = (key: string) => AXES.find((axis) => axis.key === key);

/** 02a · Ce que l'IA a compris du projet ; le porteur confirme ou corrige. */
export async function Understood({ projectId, comprehension: c }: ComprehensionView) {
  const t = await getTranslations("Parcours");
  return (
    <Screen>
      <ScreenHeader
        backHref={routes.diagnostic}
        backLabel={t("back")}
        chip={t("understand.chip", { step: 2 })}
        chipTone="light"
      />
      <ScreenBody>
        <Eyebrow>{t("understand.understood.eyebrow")}</Eyebrow>
        <ScreenTitle className="mt-2">{t("understand.understood.title")}</ScreenTitle>
        <div className="mt-5">
          <SummaryLine icon={<CircleAlert />} tone="coral" label={t("understand.understood.problem")}>
            {c.problem}
          </SummaryLine>
          <SummaryLine icon={<Store />} tone="lavender" label={t("understand.understood.audience")}>
            {c.audience}
          </SummaryLine>
          <SummaryLine icon={<Truck />} tone="teal" label={t("understand.understood.solution")}>
            {c.solution}
          </SummaryLine>
        </div>
        <Panel tone="warm" className="mt-5 p-4">
          <Eyebrow tone="gold-deep">{t("understand.understood.confirm")}</Eyebrow>
          <div className="mt-2.5 flex gap-2">
            {c.proposals.map((proposal) => (
              <span
                key={proposal}
                className="flex-1 rounded-[10px] bg-card px-2 py-2 text-center text-sm font-semibold text-foreground"
              >
                {proposal}
              </span>
            ))}
          </div>
        </Panel>
      </ScreenBody>
      <ScreenFooter pair>
        <Button asChild variant="outline" className="w-full">
          <Link href={routes.diagnostic}>{t("understand.understood.fix")}</Link>
        </Button>
        <Button asChild className="w-full">
          <Link href={routes.parcours.startScore(projectId)}>{t("understand.understood.ok")}</Link>
        </Button>
      </ScreenFooter>
    </Screen>
  );
}

/** 02b · Le score de départ : sur les mots, puis plafonné par les preuves. */
export async function StartScore({ projectId, comprehension: c }: ComprehensionView) {
  const t = await getTranslations("Parcours");
  const words = scoreOf(c.radar.words);
  const proofs = scoreOf(c.radar.proofs);
  return (
    <Screen>
      <ScreenHeader
        backHref={routes.parcours.understood(projectId)}
        backLabel={t("back")}
        chip={t("understand.chip", { step: 2 })}
        chipTone="light"
      />
      <ScreenBody>
        <Eyebrow>{t("understand.score.eyebrow")}</Eyebrow>
        <div className="mt-1.5 flex items-baseline gap-3">
          <span className="tabular font-display text-[64px] font-extrabold leading-none">{proofs}</span>
          <span className="text-[17px] font-bold text-gold-ink">{c.tier}</span>
        </div>
        <p className="mt-1.5 text-base text-ink-2">{t("understand.score.summary", { words, proofs })}</p>
        <div className="mt-1 flex justify-center">
          <LayeredRadar
            proofs={c.radar.proofs}
            words={c.radar.words}
            capped={c.capped}
            size={196}
            label={t("understand.score.radarLabel", { words, proofs })}
          />
        </div>
        <span className="text-sm font-semibold text-ink-2">{t("understand.score.capped")}</span>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {c.capped.map((key) => {
            const axis = axisCode(key);
            return (
              <Tag key={key} tone="coral">
                {axis ? `${axis.code} ${axis.short}` : key}
              </Tag>
            );
          })}
        </div>
        <DetailsLink className="mt-4" label={t("why")} title={t("understand.score.whyTitle")}>
          {c.scoreWhy}
        </DetailsLink>
      </ScreenBody>
      <ScreenFooter>
        <Button asChild className="w-full">
          <Link href={routes.parcours.finding(projectId)}>{t("understand.score.next")}</Link>
        </Button>
      </ScreenFooter>
    </Screen>
  );
}

/** 03a · Le constat : où en est la preuve, et ce que l'enjeu exige. */
export async function Finding({ projectId, comprehension: c }: ComprehensionView) {
  const t = await getTranslations("Parcours");
  const levels = [1, 2, 3, 4, 5] as const;
  return (
    <Screen>
      <ScreenHeader
        backHref={routes.parcours.startScore(projectId)}
        backLabel={t("back")}
        steps={{ current: 1, total: 3, label: t("understand.steps", { current: 1, total: 3 }) }}
      />
      <ScreenBody>
        <Eyebrow>{t("understand.finding.eyebrow")}</Eyebrow>
        <ScreenTitle size="xl" className="mt-2">
          {c.findingTitle}
        </ScreenTitle>
        <ol className="mt-8 flex flex-col-reverse gap-1.5" aria-label={t("understand.finding.ladderLabel")}>
          {levels.map((level) => {
            const label = t(`understand.levels.${level}`);
            if (level === c.ladder.current) {
              return (
                <li key={level} className="flex h-13 items-center gap-3.5 rounded-[14px] bg-ink px-3.5 text-white">
                  <span className="flex size-7 items-center justify-center rounded-full bg-gold text-sm font-bold text-ink">
                    {level}
                  </span>
                  <span className="text-[17px] font-semibold">{label}</span>
                  <span className="ml-auto rounded-full bg-gold px-2.5 py-1 text-[13px] font-bold text-ink">
                    {t("understand.finding.youAreHere")}
                  </span>
                </li>
              );
            }
            if (level === c.ladder.required) {
              return (
                <li
                  key={level}
                  className="flex h-13 items-center gap-3.5 rounded-[14px] border-2 border-dashed border-coral-strong bg-card px-3.5"
                >
                  <span className="flex size-7 items-center justify-center rounded-full border-2 border-coral-strong text-sm font-bold text-coral-ink">
                    {level}
                  </span>
                  <span className="text-[17px] font-semibold">{label}</span>
                  <span className="ml-auto text-[13px] font-bold text-coral-ink">
                    {t("understand.finding.required", { stake: c.ladder.stakeLabel })}
                  </span>
                </li>
              );
            }
            return (
              <li key={level} className="flex h-11 items-center gap-3.5 px-3.5 text-muted-foreground">
                <span className="flex size-7 items-center justify-center rounded-full border-[1.5px] border-track text-sm font-semibold">
                  {level}
                </span>
                <span className="text-base">{label}</span>
              </li>
            );
          })}
        </ol>
        <p className="mt-7 text-[17px] leading-[1.45]">
          <Emphasis text={c.finding.text} word={c.finding.emphasis} />
        </p>
        <DetailsLink className="mt-3.5" label={t("why")} title={t("understand.finding.whyTitle")}>
          {c.findingWhy}
        </DetailsLink>
      </ScreenBody>
      <ScreenFooter>
        <Button asChild className="w-full">
          <Link href={routes.parcours.unknowns(projectId)}>{t("understand.next")}</Link>
        </Button>
      </ScreenFooter>
    </Screen>
  );
}

const CLARITY_TEXT: Record<Clarity, string> = {
  clear: "text-teal-ink",
  partial: "text-gold-ink",
  unknown: "text-coral-ink",
};

/** 03b · Les six questions d'adoption : ce qu'on sait, ce qu'il reste à apprendre. */
export async function Unknowns({ projectId, comprehension: c }: ComprehensionView) {
  const t = await getTranslations("Parcours");
  const clear = c.questions.filter((q) => q.clarity === "clear").length;
  return (
    <Screen>
      <ScreenHeader
        backHref={routes.parcours.finding(projectId)}
        backLabel={t("back")}
        steps={{ current: 2, total: 3, label: t("understand.steps", { current: 2, total: 3 }) }}
      />
      <ScreenBody>
        <Eyebrow>{t("understand.unknowns.eyebrow")}</Eyebrow>
        <ScreenTitle size="xl" className="mt-2">
          {t("understand.unknowns.title", { total: c.questions.length, count: clear })}
        </ScreenTitle>
        <ul className="mt-6 grid grid-cols-2 gap-2.5">
          {c.questions.map((q) => {
            const Icon = QUESTION_ICONS[q.key as AdoptionQuestion];
            return (
              <li
                key={q.key}
                className={cn(
                  "flex flex-col gap-2 rounded-2xl bg-card p-3.5",
                  q.key === c.highlight ? "border-2 border-coral-strong" : "border border-border",
                )}
              >
                <IconBadge tone={CLARITY_TONE[q.clarity]} size="sm">
                  <Icon />
                </IconBadge>
                <strong className="text-[15px]">{t(`understand.questions.${q.key}`)}</strong>
                <span className={cn("text-[13px] font-semibold", CLARITY_TEXT[q.clarity])}>
                  {t(`understand.clarity.${q.clarity}`)}
                </span>
              </li>
            );
          })}
        </ul>
        <Panel tone="night" className="mt-4 p-4">
          <Eyebrow tone="gold">{t("understand.unknowns.urgent")}</Eyebrow>
          <p className="mt-1.5 font-display text-[21px] font-bold leading-[1.25]">{c.urgentQuestion}</p>
        </Panel>
      </ScreenBody>
      <ScreenFooter>
        <Button asChild className="w-full">
          <Link href={routes.parcours.firstTest(projectId)}>{t("understand.next")}</Link>
        </Button>
      </ScreenFooter>
    </Screen>
  );
}

/** 03c · Le premier test : le pari le plus risqué, testé sans rien construire. */
export async function FirstTest({ projectId, comprehension: c }: ComprehensionView) {
  const t = await getTranslations("Parcours");
  const { hypothesis } = c.firstTest;
  return (
    <Screen>
      <ScreenHeader
        backHref={routes.parcours.unknowns(projectId)}
        backLabel={t("back")}
        steps={{ current: 3, total: 3, label: t("understand.steps", { current: 3, total: 3 }) }}
      />
      <ScreenBody>
        <Eyebrow>{t("understand.firstTest.eyebrow")}</Eyebrow>
        <ScreenTitle size="xl" className="mt-2">
          {t("understand.firstTest.title")}
        </ScreenTitle>
        <Panel tone="focus" className="mt-6">
          <div className="flex items-center gap-2">
            <Tag tone="ink" className="rounded-md px-2 text-xs">
              {hypothesis.code} · {t(`track.${hypothesis.track}`)}
            </Tag>
            <span className="text-[13px] font-bold text-coral-ink">
              {t(`understand.firstTest.risk.${c.firstTest.risk}`)}
            </span>
          </div>
          <p className="mt-3 font-display text-[22px] font-bold leading-[1.25]">{hypothesis.statement}</p>
        </Panel>
        <StatRow>
          {c.firstTest.tiles.map((tile) => (
            <StatTile
              key={tile.label}
              value={tile.value}
              label={tile.label}
              icon={<NamedIconView name={tile.icon} />}
              size="xl"
            />
          ))}
        </StatRow>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="w-full text-sm text-muted-foreground">{t("understand.firstTest.then")}</span>
          {c.nextHypotheses.map((h) => (
            <Tag key={h.code}>
              {h.code} · {h.label}
            </Tag>
          ))}
        </div>
      </ScreenBody>
      <ScreenFooter>
        <Button asChild className="w-full">
          <Link href={routes.parcours.fiche(projectId)}>{t("understand.firstTest.share")}</Link>
        </Button>
        <FooterLink href={routes.parcours.subscribe(projectId)}>{t("understand.firstTest.act")}</FooterLink>
      </ScreenFooter>
    </Screen>
  );
}

/** 04 · La fiche à envoyer aux proches, et la question que tout le monde pose. */
export async function ShareFiche({ projectId, project, comprehension: c, ficheUrl }: ComprehensionView) {
  const t = await getTranslations("Parcours");
  const whatsapp = `https://wa.me/?text=${encodeURIComponent(`${c.fiche.message} ${ficheUrl}`)}`;
  return (
    <Screen>
      <ScreenHeader
        backHref={routes.parcours.firstTest(projectId)}
        backLabel={t("back")}
        chip={t("understand.chip", { step: 4 })}
        chipTone="light"
      />
      <ScreenBody>
        <Eyebrow>{t("understand.fiche.eyebrow")}</Eyebrow>
        <ScreenTitle className="mt-2">{t("understand.fiche.title")}</ScreenTitle>
        <FicheCard title={project.title} tagline={c.fiche.tagline} className="mt-6" />
        <Button asChild variant="outline" className="mt-3 w-full">
          <a href={whatsapp} target="_blank" rel="noopener noreferrer">
            <MessageCircle aria-hidden />
            {t("understand.fiche.whatsapp")}
          </a>
        </Button>
        <Panel tone="warm" className="mt-6 flex items-center gap-3 p-4">
          <IconBadge tone="white">
            <Banknote />
          </IconBadge>
          <p className="font-display text-[19px] font-bold leading-[1.25]">{t("understand.fiche.question")}</p>
        </Panel>
      </ScreenBody>
      <ScreenFooter>
        <Button asChild className="w-full">
          <Link href={routes.parcours.subscribe(projectId)}>{t("understand.fiche.cta")}</Link>
        </Button>
      </ScreenFooter>
    </Screen>
  );
}

/** Fiche publique : ce que voit le proche qui ouvre le lien. */
export async function PublicFiche({
  project,
  comprehension: c,
}: Pick<ComprehensionView, "project" | "comprehension">) {
  const t = await getTranslations("Parcours");
  return (
    <Screen className="py-4">
      <ScreenBody className="pt-4">
        <FicheCard title={project.title} tagline={c.fiche.tagline} />
        <div className="mt-4">
          <SummaryLine icon={<CircleAlert />} tone="coral" label={t("understand.understood.problem")}>
            {c.problem}
          </SummaryLine>
          <SummaryLine icon={<Store />} tone="lavender" label={t("understand.understood.audience")}>
            {c.audience}
          </SummaryLine>
          <SummaryLine icon={<Truck />} tone="teal" label={t("understand.understood.solution")}>
            {c.solution}
          </SummaryLine>
        </div>
      </ScreenBody>
      <ScreenFooter>
        <Button asChild className="w-full">
          <Link href={routes.diagnostic}>{t("understand.fiche.public.cta")}</Link>
        </Button>
      </ScreenFooter>
    </Screen>
  );
}
