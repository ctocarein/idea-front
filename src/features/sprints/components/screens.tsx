import { getTranslations } from "next-intl/server";
import { ArrowRight, Bell, BellRing, Building2, CircleAlert, Clock, Phone, Store } from "lucide-react";

import { Link } from "@/i18n/navigation";
import { routes } from "@/shared/config/routes";
import { formatFcfa, formatSigned } from "@/shared/lib/format";
import { cn } from "@/shared/lib/utils";
import {
  Button,
  ChatBubble,
  DayChip,
  Eyebrow,
  IconBadge,
  Lead,
  MeterTile,
  Panel,
  ProgressBar,
  ProofLadderBar,
  Screen,
  ScreenBody,
  ScreenFooter,
  ScreenHeader,
  ScreenTitle,
  Stamp,
  StatRow,
  StatTile,
  Tag,
  TextLink,
} from "@/shared/ui";
import type { ConfirmedVerdict, InfirmedVerdict, Sprint } from "@/features/demo";
import { closeSprint, pauseSpace, readVerdict, resumeSpace } from "../actions";
import type { FollowUpView, NextSprint, PausedView, SprintView, VerdictView, WeekView } from "../api";
import { AddEvidence, EvidenceList } from "./EvidenceDialogs";

type T = Awaited<ReturnType<typeof getTranslations>>;

/** « Sprint 1 · jour 7 sur 10 » / « Sprint 3 · semaine 2 sur 4 » / « Sprint 1 terminé ». */
function sprintLabel(t: T, sprint: Sprint, running: boolean): string {
  if (!running) return t("week.sprintDone", { number: sprint.number });
  const values = { number: sprint.number, elapsed: sprint.progress.elapsed, total: sprint.duration.total };
  return sprint.duration.unit === "week" ? t("week.sprintWeek", values) : t("week.sprintDay", values);
}

/** Valeurs à afficher : l'avancement si le sprint court, le résultat s'il est clos. */
function values(sprint: Sprint, closed: boolean) {
  return closed && sprint.final ? sprint.final : sprint.progress;
}

// ---------------------------------------------------------------------------- semaine

/** 06 · Ma semaine : l'accueil répond à « que dois-je faire cette semaine ? ». */
export async function WeekHome(view: WeekView) {
  const t = await getTranslations("Parcours");
  const { sprint, running, projectId } = view;
  const progress = sprint.progress;
  return (
    <Screen>
      <header className="flex shrink-0 items-center justify-between px-6 pt-[18px]">
        <div className="min-w-0">
          <h1 className="font-display text-[28px] font-extrabold leading-tight">
            {t("week.hello", { name: view.firstName })}
          </h1>
          <span className="text-sm text-ink-2">{sprintLabel(t, sprint, running)}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Link
            href={routes.parcours.followUp(projectId)}
            aria-label={t("week.reminders")}
            className="relative flex size-11 items-center justify-center rounded-full text-foreground focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/25"
          >
            <Bell className="size-[22px]" aria-hidden />
            {view.hasMessages ? (
              <span className="absolute top-[9px] right-[10px] size-[9px] rounded-full border-2 border-background bg-coral-strong" />
            ) : null}
          </Link>
          <Link
            href={routes.profile}
            aria-label={t("week.profile")}
            className="flex size-11 items-center justify-center rounded-full bg-ink text-sm font-bold text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/25"
          >
            {view.initials}
          </Link>
        </div>
      </header>
      <ScreenBody className="pt-[18px] pb-4">
        {view.payment ? <PaymentNotice t={t} payment={view.payment} /> : null}
        {view.between?.kind === "next" ? (
          <NextHypothesis t={t} projectId={projectId} next={view.between.next} />
        ) : view.between?.kind === "paused" ? (
          <Paused t={t} projectId={projectId} paused={view.between.paused} />
        ) : (
          <Panel tone="night" className="p-5">
            <Eyebrow tone="gold">{running ? t("week.focus") : t("week.verdictEyebrow")}</Eyebrow>
            <p className="mt-2 mb-4 font-display text-2xl font-extrabold leading-[1.2]">
              {running ? sprint.weeklyFocus : t("week.verdictReady")}
            </p>
            <Button asChild className="w-full">
              <Link
                href={
                  running
                    ? routes.parcours.sprint(projectId, sprint.id)
                    : routes.parcours.verdict(projectId, sprint.id)
                }
              >
                {running ? t("week.openSprint") : t("week.openVerdict")}
              </Link>
            </Button>
          </Panel>
        )}
        {running ? (
          <div className="mt-3 flex gap-2">
            <MeterTile value={progress.main} target={sprint.main.target} label={sprint.main.label} />
            {sprint.secondary.map((metric, i) => (
              <MeterTile
                key={metric.label}
                value={progress.secondary[i] ?? 0}
                target={metric.target}
                label={metric.label}
              />
            ))}
          </div>
        ) : null}
        {view.objection ? (
          <Panel tone="warm" className="mt-3 p-4">
            <div className="flex items-center gap-3">
              <IconBadge tone="white">
                <Store />
              </IconBadge>
              <p className="text-[17px] font-bold leading-[1.35]">
                {t("week.objection", {
                  rank: view.objection.rank,
                  customers: view.customersLabel,
                  quote: view.objection.quote,
                })}
              </p>
            </div>
            <TextLink
              href={routes.parcours.objection(projectId, view.objection.id)}
              icon={<ArrowRight aria-hidden />}
              className="mt-3"
            >
              {t("week.rehearse")}
            </TextLink>
          </Panel>
        ) : null}
      </ScreenBody>
    </Screen>
  );
}

/**
 * Verdict lu, sprint suivant pas encore ouvert : la prochaine hypothèse est prête, pour
 * qu'aucune semaine ne reste vide. Sans ouverture sous 48 h, Ideaxion relance.
 */
function NextHypothesis({ t, projectId, next }: { t: T; projectId: string; next: NextSprint }) {
  return (
    <>
      <Panel tone="night" className="p-5">
        <Eyebrow tone="gold">{t("week.nextEyebrow")}</Eyebrow>
        <p className="mt-2 mb-4 font-display text-2xl font-extrabold leading-[1.2]">{next.statement}</p>
        <Button asChild className="w-full">
          <Link href={next.href}>{t("week.openNext", { number: next.number })}</Link>
        </Button>
      </Panel>
      <p className="mt-3 flex items-center gap-2 px-1 text-sm text-ink-2">
        <BellRing className="size-4 shrink-0" aria-hidden />
        {t("week.nextReminder")}
      </p>
      <form action={pauseSpace} className="mt-1 px-1">
        <input type="hidden" name="projectId" value={projectId} />
        <button
          type="submit"
          className="min-h-11 rounded-md text-sm font-semibold text-muted-foreground underline underline-offset-4 hover:text-foreground focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/25"
        >
          {t("week.pause")}
        </button>
      </form>
    </>
  );
}

/** En pause : plus de relances ; preuves, certificat et « Mes clients » restent ouverts. */
function Paused({ t, projectId, paused }: { t: T; projectId: string; paused: PausedView }) {
  const links = [
    { href: paused.proofsHref, label: t("week.myProofs") },
    { href: paused.customersHref, label: t("week.myCustomers") },
    ...(paused.certificateHref ? [{ href: paused.certificateHref, label: t("week.myCertificate") }] : []),
  ];
  return (
    <Panel className="p-5">
      <Eyebrow>{t("week.pausedEyebrow")}</Eyebrow>
      <p className="mt-2 font-display text-2xl font-extrabold leading-[1.2]">{t("week.pausedTitle")}</p>
      <p className="mt-2 text-[15px] text-ink-2">
        {paused.certificateHref ? t("week.pausedTextCertificate") : t("week.pausedText")}
      </p>
      <ul className="mt-3 flex flex-col gap-1">
        {links.map((link) => (
          <li key={link.href} className="flex">
            <TextLink href={link.href} icon={<ArrowRight aria-hidden />} className="min-h-11">
              {link.label}
            </TextLink>
          </li>
        ))}
      </ul>
      <form action={resumeSpace} className="mt-3">
        <input type="hidden" name="projectId" value={projectId} />
        <Button type="submit" className="w-full">
          {t("week.resume")}
        </Button>
      </form>
    </Panel>
  );
}

/** Le paiement (sprint ou mois) en vérification, ou refusé avec la capture à renvoyer. */
function PaymentNotice({ t, payment }: { t: T; payment: NonNullable<WeekView["payment"]> }) {
  const month = payment.plan === "month";
  if (payment.status === "pending") {
    return (
      <p className="mb-3 flex items-center gap-2.5 rounded-xl bg-gold-tint px-3.5 py-2.5 text-[15px] font-semibold text-gold-ink">
        <Clock className="size-4 shrink-0" aria-hidden />
        {month ? t("week.paymentPendingMonth") : t("week.paymentPending", { number: payment.sprintNumber })}
      </p>
    );
  }
  const reason = payment.reason ? t(`pay.reasons.${payment.reason}`) : "";
  return (
    <div className="mb-3 rounded-xl bg-coral-tint px-3.5 py-3 text-coral-deep">
      <p className="flex items-start gap-2.5 text-[15px] font-semibold">
        <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
        {month
          ? t("week.paymentRefusedMonth", { reason })
          : t("week.paymentRefused", { number: payment.sprintNumber, reason })}
      </p>
      {payment.resendHref ? (
        <TextLink href={payment.resendHref} icon={<ArrowRight aria-hidden />} className="mt-2 ml-6.5">
          {t("week.resend")}
        </TextLink>
      ) : null}
    </div>
  );
}

// ---------------------------------------------------------------------------- suivi

/** 07 · Le fil des relances : ce qu'Ideaxion a envoyé sur WhatsApp, et la suite à donner. */
export async function FollowUp({ projectId, thread }: FollowUpView) {
  const t = await getTranslations("Parcours");
  return (
    <Screen tone="chat">
      <header className="flex h-16 shrink-0 items-center gap-2.5 border-b border-border bg-card px-3">
        <Link
          href={routes.parcours.week(projectId)}
          aria-label={t("back")}
          className="flex size-11 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/25"
        >
          <ArrowRight className="size-5 rotate-180" aria-hidden />
        </Link>
        <span
          aria-hidden
          className="flex size-[38px] items-center justify-center rounded-full bg-ink text-sm font-bold text-white"
        >
          ix
        </span>
        <div className="flex flex-col">
          <h1 className="text-[15px] font-bold">{t("followUp.title")}</h1>
          <span className="text-xs text-muted-foreground">{t("followUp.subtitle")}</span>
        </div>
      </header>
      <ol className="flex flex-1 flex-col gap-2.5 px-3.5 pt-3.5 pb-4">
        {thread.map((message, i) => (
          <li key={i} className="contents">
            {message.day ? <DayChip>{message.day}</DayChip> : null}
            <ChatBubble mine={message.mine} time={message.time}>
              {message.text}
              {message.href && message.action === "rehearse" ? (
                <TextLink href={message.href} icon={<ArrowRight aria-hidden />} className="mt-2 flex">
                  {t("followUp.rehearse")}
                </TextLink>
              ) : null}
              {message.href && message.action !== "rehearse" ? (
                <Button asChild className="mt-2.5 w-full">
                  <Link href={message.href}>
                    {message.action === "open_verdict"
                      ? t("followUp.openVerdict")
                      : message.action === "resend_payment"
                        ? t("followUp.resendPayment")
                        : t("followUp.addProof")}
                  </Link>
                </Button>
              ) : null}
            </ChatBubble>
          </li>
        ))}
      </ol>
      <p className="px-6 pb-7 text-center text-sm text-muted-foreground">{t("followUp.note")}</p>
    </Screen>
  );
}

// ---------------------------------------------------------------------------- sprint

/** 10 · Le sprint : le seuil fixé avant le test, l'avancement, les preuves. */
export async function SprintBoard({
  projectId,
  sprint,
  state,
  openEvidence = false,
}: SprintView & { openEvidence?: boolean }) {
  const t = await getTranslations("Parcours");
  const closed = state === "closed";
  const v = values(sprint, closed);
  return (
    <Screen>
      <ScreenHeader
        backHref={routes.parcours.week(projectId)}
        backLabel={t("back")}
        chip={sprintLabel(t, sprint, !closed)}
      />
      <ScreenBody>
        <Eyebrow>
          {sprint.hypothesis.code} · {t(`track.${sprint.hypothesis.track}`)}
        </Eyebrow>
        <ScreenTitle className="mt-2">{sprint.title}</ScreenTitle>
        <Lead>{sprint.method}</Lead>
        <Panel className="mt-5">
          <div className="flex items-baseline gap-2">
            <span className="tabular font-display text-[56px] font-extrabold leading-none">{v.main}</span>
            <span className="text-lg text-ink-2">
              / {sprint.main.target} {sprint.main.label}
            </span>
          </div>
          <div className="mt-3.5 mb-1.5">
            <ProgressBar
              value={v.main / sprint.main.target}
              mark={1}
              tone={v.main >= sprint.main.target ? "teal" : "coral"}
              size="lg"
              label={`${v.main} / ${sprint.main.target} ${sprint.main.label}`}
            />
          </div>
          <span className="text-[13px] text-muted-foreground">
            {t("sprint.threshold", { target: sprint.main.target })}
          </span>
        </Panel>
        <StatRow className="mt-2.5">
          {sprint.secondary.map((metric, i) => {
            const value = v.secondary[i] ?? 0;
            const reached = value >= metric.target;
            return (
              <StatTile
                key={metric.label}
                value={`${value}/${metric.target}`}
                label={metric.label}
                sub={reached ? t("sprint.reached") : undefined}
                tone={reached ? "success" : "danger"}
                size="md"
              />
            );
          })}
        </StatRow>
        <EvidenceList evidence={sprint.evidence} className="mt-4" />
      </ScreenBody>
      <ScreenFooter>
        {closed ? (
          <Button asChild className="w-full">
            <Link href={routes.parcours.verdict(projectId, sprint.id)}>{t("sprint.seeVerdict")}</Link>
          </Button>
        ) : (
          <>
            <form action={closeSprint}>
              <input type="hidden" name="projectId" value={projectId} />
              <input type="hidden" name="sprintId" value={sprint.id} />
              <Button type="submit" className="w-full">
                {t("sprint.close")}
              </Button>
            </form>
            <AddEvidence defaultOpen={openEvidence} />
          </>
        )}
      </ScreenFooter>
    </Screen>
  );
}

// ---------------------------------------------------------------------------- verdict

/** 11 · 12 · Le verdict du terrain : confirmée (un gain) ou infirmée (une perte évitée). */
export async function Verdict({ projectId, sprint }: VerdictView) {
  const t = await getTranslations("Parcours");
  const verdict = sprint.verdict;
  return (
    <Screen>
      <ScreenHeader
        backHref={routes.parcours.sprint(projectId, sprint.id)}
        backLabel={t("back")}
        chip={t("verdict.chip", { number: sprint.number })}
      />
      <ScreenBody>
        <Stamp ok={verdict.outcome === "confirmed"}>
          {verdict.outcome === "confirmed" ? t("verdict.confirmed") : t("verdict.infirmed")}
        </Stamp>
        <ScreenTitle size="xl" className="mt-3.5">
          {verdict.headline}
        </ScreenTitle>
        {verdict.outcome === "confirmed" ? (
          <ConfirmedBody t={t} verdict={verdict} />
        ) : (
          <InfirmedBody t={t} verdict={verdict} sprint={sprint} />
        )}
      </ScreenBody>
      <ScreenFooter>
        {/* Lire la suite marque le verdict comme lu : la semaine montre alors la prochaine hypothèse. */}
        <form action={readVerdict}>
          <input type="hidden" name="projectId" value={projectId} />
          <input type="hidden" name="sprintId" value={sprint.id} />
          <Button type="submit" className="w-full">
            {verdict.outcome === "confirmed" ? t("verdict.whatChanges") : t("verdict.seeOptions")}
          </Button>
        </form>
      </ScreenFooter>
    </Screen>
  );
}

function ConfirmedBody({ t, verdict }: { t: T; verdict: ConfirmedVerdict }) {
  return (
    <>
      <StatRow className="mt-5 gap-2">
        {verdict.results.map((result) => (
          <StatTile
            key={result.label}
            value={result.value}
            label={result.label}
            sub={t("verdict.threshold", { target: result.target })}
            tone={result.value >= result.target ? "success" : "danger"}
          />
        ))}
      </StatRow>
      <Panel className="mt-3.5">
        <div className="tabular font-display text-[34px] font-extrabold text-teal-deep">{formatFcfa(verdict.cashFcfa)}</div>
        <span className="text-[15px] text-ink-2">{t("verdict.cashed")}</span>
        <div className="mt-4">
          <ProofLadderBar
            level={verdict.proofLevel}
            label={t("verdict.level", { level: verdict.proofLevel, name: t(`understand.levels.${verdict.proofLevel}`) })}
          />
        </div>
        <span className="mt-2 block text-[15px] font-semibold">
          {t("verdict.level", { level: verdict.proofLevel, name: t(`understand.levels.${verdict.proofLevel}`) })}
        </span>
      </Panel>
    </>
  );
}

function InfirmedBody({ t, verdict, sprint }: { t: T; verdict: InfirmedVerdict; sprint: Sprint }) {
  return (
    <>
      <Panel className="mt-5 p-4">
        <Eyebrow>
          {sprint.hypothesis.code} · {t(`track.${sprint.hypothesis.track}`)}
        </Eyebrow>
        <p className="mt-1.5 text-[17px] font-semibold leading-[1.35]">{sprint.hypothesis.statement}</p>
      </Panel>
      <StatRow className="mt-2.5">
        {verdict.quotes.map((quote) => (
          <StatTile key={quote.note} value={quote.value} label={quote.label} sub={quote.note} tone={quote.tone} />
        ))}
      </StatRow>
      <Panel tone="success" className="mt-3">
        <span className="text-[15px] font-semibold text-teal-deep">{t("verdict.lossAvoided")}</span>
        <div className="tabular mt-1 font-display text-[32px] font-extrabold text-teal-deep">
          {formatFcfa(verdict.lossAvoidedFcfa)}
        </div>
        <span className="text-[15px] text-teal-deep">{verdict.lossNote}</span>
      </Panel>
      {/* Après chaque verdict infirmé, un humain appelle le porteur. */}
      <p className="mt-3.5 flex items-start gap-2.5 text-[15px] font-semibold">
        <Phone className="mt-0.5 size-4 shrink-0 text-coral-ink" aria-hidden />
        {t("verdict.coachCall")}
      </p>
    </>
  );
}

// ---------------------------------------------------------------------------- suite du verdict

/** 11b · Ce que ça change (confirmée) — 12b · Tes options (infirmée). */
export async function VerdictNext({ projectId, sprint }: VerdictView) {
  const t = await getTranslations("Parcours");
  const verdict = sprint.verdict;
  if (verdict.outcome === "confirmed") {
    return (
      <Screen>
        <ScreenHeader
          backHref={routes.parcours.verdict(projectId, sprint.id)}
          backLabel={t("back")}
          chip={t("verdict.chip", { number: sprint.number })}
        />
        <ScreenBody>
          <Eyebrow>{t("verdict.changesEyebrow")}</Eyebrow>
          <ScreenTitle className="mt-2">{t("verdict.changesTitle")}</ScreenTitle>
          <Panel className="mt-5 py-1">
            {verdict.changes.map((change) => (
              <ChangeRow key={change.label} label={change.label} from={change.from} to={change.to} />
            ))}
            <ChangeRow
              label={t("verdict.score")}
              from={verdict.score.from}
              to={verdict.score.to}
              note={verdict.score.tier}
              last
            />
          </Panel>
          <Panel tone="night" className="mt-4 p-4">
            <Eyebrow tone="gold">{t("verdict.nextHypothesis")}</Eyebrow>
            <p className="mt-1.5 font-display text-[21px] font-bold leading-[1.25]">{verdict.nextQuestion}</p>
          </Panel>
        </ScreenBody>
        <ScreenFooter pair>
          <Button asChild variant="outline" className="w-full">
            <Link href={routes.parcours.customers(projectId)}>{t("verdict.myCustomers")}</Link>
          </Button>
          <NextSprintLink projectId={projectId} sprint={sprint} then="sprint">
            {t("verdict.openNext", { number: sprint.number + 1 })}
          </NextSprintLink>
        </ScreenFooter>
      </Screen>
    );
  }
  return (
    <Screen>
      <ScreenHeader
        backHref={routes.parcours.verdict(projectId, sprint.id)}
        backLabel={t("back")}
        chip={t("verdict.pivotChip")}
      />
      <ScreenBody>
        <Eyebrow>{t("verdict.optionsEyebrow", { unit: verdict.optionsUnit })}</Eyebrow>
        <ScreenTitle className="mt-2">{verdict.optionsTitle}</ScreenTitle>
        <ul className="mt-5 flex flex-col gap-2.5">
          {verdict.options.map((option) => (
            <li
              key={option.label}
              className={cn(
                "flex items-center gap-2.5 rounded-2xl bg-card px-4 py-3.5",
                option.recommended ? "border-2 border-teal" : "border border-border",
              )}
            >
              <div className="min-w-0 flex-1">
                <div className="text-base font-semibold leading-[1.3]">{option.label}</div>
                {option.recommended ? (
                  <Tag tone="teal" className="mt-1 rounded-full px-2 py-0.5 text-xs">
                    {t("verdict.recommended")}
                  </Tag>
                ) : null}
              </div>
              <span className="tabular whitespace-nowrap font-display text-[22px] font-extrabold text-teal-deep">
                {formatSigned(option.gainFcfa)}
              </span>
            </li>
          ))}
        </ul>
        <Panel tone="warm" className="mt-4 flex items-center gap-3 p-4">
          <IconBadge tone="white">
            <Building2 />
          </IconBadge>
          <p className="text-base font-semibold leading-[1.4]">{verdict.condition}</p>
        </Panel>
      </ScreenBody>
      <ScreenFooter pair>
        <Button asChild variant="outline" className="w-full">
          <Link href={routes.parcours.cycle(projectId)}>{t("verdict.myCycle")}</Link>
        </Button>
        <NextSprintLink projectId={projectId} sprint={sprint} then="customers">
          {verdict.nextTestLabel}
        </NextSprintLink>
      </ScreenFooter>
    </Screen>
  );
}

/**
 * Ouvrir le sprint suivant passe par l'écran de paiement (Wave, ou inclus dans le mois) ;
 * `then` : l'écran d'arrivée, le sprint lui-même ou « Mes clients » quand le test porte
 * sur les clients existants.
 */
function NextSprintLink({
  projectId,
  sprint,
  then,
  children,
}: {
  projectId: string;
  sprint: Sprint;
  then: "sprint" | "customers";
  children: React.ReactNode;
}) {
  if (!sprint.next) return null;
  return (
    <Button asChild className="w-full">
      <Link href={routes.parcours.pay(projectId, sprint.next, then)}>{children}</Link>
    </Button>
  );
}

function ChangeRow({
  label,
  from,
  to,
  note,
  last = false,
}: {
  label: string;
  from: number;
  to: number;
  note?: string;
  last?: boolean;
}) {
  return (
    <div className={cn("flex items-center justify-between py-3.5", !last && "border-b border-border")}>
      <div>
        <span className="text-base font-semibold">{label}</span>
        {note ? <div className="text-[13px] font-semibold text-teal-deep">{note}</div> : null}
      </div>
      <span className="tabular font-display text-2xl font-extrabold">
        <span className="text-muted-foreground">{from}</span> <span className="text-coral-ink">→</span> {to}
      </span>
    </div>
  );
}
