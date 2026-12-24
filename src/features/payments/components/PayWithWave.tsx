"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useFormStatus } from "react-dom";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { ArrowRight, CalendarCheck, CircleAlert, Clock, ImageUp, QrCode } from "lucide-react";

import { cn } from "@/shared/lib/utils";
import {
  Button,
  Eyebrow,
  Field,
  Input,
  MeterTile,
  Panel,
  RadioGroup,
  RadioItem,
  Screen,
  ScreenBody,
  ScreenFooter,
  ScreenHeader,
  ScreenTitle,
  TextLink,
} from "@/shared/ui";
import type { MonthCoverage, PaymentMode, PaymentPlan, RefusalReason, SprintId } from "@/features/demo";
import { openIncludedSprint, submitSprintPayment, type PaymentFormState } from "../actions";
import { CAPTURE_TYPES, checkCapture, normalizePhone, type CaptureError } from "../lib/proof";

/** Compte marchand Wave d'Ideaxion ; `null` tant que l'équipe ne l'a pas renseigné. */
export interface WaveMerchant {
  number: string | null;
  /** Lien contenu dans le QR marchand : sur téléphone, il ouvre l'appli Wave. */
  payUrl: string | null;
  qrSrc: string | null;
}

export interface PayWithWaveProps {
  projectId: string;
  sprintId: SprintId;
  sprintNumber: number;
  /** Montants groupés par milliers (« 2 700 »), en FCFA. */
  prices: Record<PaymentPlan, string>;
  /** Ce que couvre la formule au mois. */
  month: { projects: number; sprintsPerProject: number; days: number };
  /**
   * `open` : payer pour ouvrir le sprint (au sprint ou au mois). `included` : le mois
   * l'inclut, il s'ouvre sans payer. `resend` : renvoyer une capture refusée.
   */
  mode: PaymentMode;
  then: "sprint" | "customers";
  backHref: string;
  merchant: WaveMerchant;
  /** La formule du paiement refusé (`resend`) : la capture renvoyée la garde. */
  plan?: PaymentPlan;
  refusedReason?: RefusalReason;
  /** `included` : rang de ce sprint parmi ceux du projet dans le mois, et fin du mois (« 23/01 »). */
  included?: { used: number; of: number; until: string };
  /** `open` : un mois existe mais n'inclut pas ce sprint, et pourquoi. */
  monthNotice?: { kind: Exclude<MonthCoverage, "covered">; date: string; resendHref?: string };
}

type Step = "plan" | "pay" | "proof";

/**
 * 13 · Ouvrir un sprint. S'il est inclus dans le mois, un seul bouton. Sinon, par Wave et
 * sans API : 1. choisir le sprint ou le mois ; 2. payer le QR marchand (ou, sur ce
 * téléphone, ouvrir Wave par le lien) ; 3. joindre la capture et le numéro qui a payé.
 * Le sprint s'ouvre à la soumission ; l'équipe vérifie sous 24 h.
 */
export function PayWithWave(props: PayWithWaveProps) {
  const [step, setStep] = useState<Step>(props.mode === "resend" ? "proof" : "plan");
  const [plan, setPlan] = useState<PaymentPlan>(props.plan ?? "sprint");
  if (props.mode === "included") return <IncludedStep {...props} />;
  if (step === "plan") return <PlanStep {...props} plan={plan} onPlan={setPlan} onNext={() => setStep("pay")} />;
  if (step === "pay") return <PayStep {...props} plan={plan} onBack={() => setStep("plan")} onPaid={() => setStep("proof")} />;
  return <ProofStep {...props} plan={plan} onBack={props.mode === "open" ? () => setStep("pay") : undefined} />;
}

/** « Sprint 2 · 2 700 FCFA » ou « Mois · 30 000 FCFA ». */
function useChip(plan: PaymentPlan, sprintNumber: number, prices: PayWithWaveProps["prices"]): string {
  const t = useTranslations("Parcours");
  return plan === "month"
    ? t("pay.chipMonth", { price: prices.month })
    : t("pay.chip", { number: sprintNumber, price: prices.sprint });
}

function PlanStep({
  backHref,
  sprintNumber,
  prices,
  month,
  monthNotice,
  plan,
  onPlan,
  onNext,
}: PayWithWaveProps & { plan: PaymentPlan; onPlan: (plan: PaymentPlan) => void; onNext: () => void }) {
  const t = useTranslations("Parcours");
  const plans = [
    { id: "sprint", detail: t("pay.plans.sprintDetail") },
    {
      id: "month",
      detail: t("pay.plans.monthDetail", {
        days: month.days,
        projects: month.projects,
        sprints: month.sprintsPerProject,
      }),
    },
  ] as const;
  return (
    <Screen>
      <ScreenHeader backHref={backHref} backLabel={t("back")} chip={t("pay.chipPlan", { number: sprintNumber })} />
      <ScreenBody>
        <Eyebrow>{t("pay.eyebrow")}</Eyebrow>
        <ScreenTitle className="mt-2">{t("pay.planTitle", { number: sprintNumber })}</ScreenTitle>
        {monthNotice ? <MonthNotice notice={monthNotice} month={month} /> : null}
        <RadioGroup
          aria-label={t("pay.planLabel")}
          value={plan}
          onValueChange={(value) => onPlan(value === "month" ? "month" : "sprint")}
          className="mt-5"
        >
          {plans.map((option) => (
            <label
              key={option.id}
              htmlFor={`plan-${option.id}`}
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-2xl border-2 bg-card px-4 py-3.5 transition-colors",
                plan === option.id ? "border-coral-strong" : "border-border",
              )}
            >
              <RadioItem id={`plan-${option.id}`} value={option.id} />
              <span className="min-w-0 flex-1">
                <span className="block text-base font-semibold">{t(`pay.plans.${option.id}`)}</span>
                <span className="mt-0.5 block text-sm leading-snug text-ink-2">{option.detail}</span>
              </span>
              <span className="tabular whitespace-nowrap text-right">
                <span className="font-display text-[20px] font-extrabold">{prices[option.id]}</span>
                <span className="ml-1 text-xs font-semibold text-ink-2">FCFA</span>
              </span>
            </label>
          ))}
        </RadioGroup>
      </ScreenBody>
      <ScreenFooter>
        <Button type="button" onClick={onNext} className="w-full">
          {t("pay.continue")}
        </Button>
      </ScreenFooter>
    </Screen>
  );
}

/** Pourquoi le mois en cours n'inclut pas ce sprint. */
function MonthNotice({
  notice,
  month,
}: {
  notice: NonNullable<PayWithWaveProps["monthNotice"]>;
  month: PayWithWaveProps["month"];
}) {
  const t = useTranslations("Parcours");
  const text = {
    expired: t("pay.monthNotice.expired", { date: notice.date }),
    refused: t("pay.monthNotice.refused"),
    projects_full: t("pay.monthNotice.projects_full", { projects: month.projects }),
    sprints_used: t("pay.monthNotice.sprints_used", { sprints: month.sprintsPerProject }),
  }[notice.kind];
  return (
    <div
      className={cn(
        "mt-3 rounded-xl px-3.5 py-2.5",
        notice.kind === "refused" ? "bg-coral-tint text-coral-deep" : "bg-gold-tint text-gold-ink",
      )}
    >
      <p className="flex items-start gap-2 text-[15px] font-semibold">
        <CalendarCheck className="mt-0.5 size-4 shrink-0" aria-hidden />
        {text}
      </p>
      {notice.resendHref ? (
        <TextLink href={notice.resendHref} icon={<ArrowRight aria-hidden />} className="mt-1.5 ml-6">
          {t("pay.resend")}
        </TextLink>
      ) : null}
    </div>
  );
}

function PayStep({
  sprintNumber,
  prices,
  merchant,
  plan,
  onBack,
  onPaid,
}: PayWithWaveProps & { plan: PaymentPlan; onBack: () => void; onPaid: () => void }) {
  const t = useTranslations("Parcours");
  const chip = useChip(plan, sprintNumber, prices);
  return (
    <Screen>
      <ScreenHeader onBack={onBack} backLabel={t("back")} chip={chip} />
      <ScreenBody>
        <Eyebrow>{t("pay.eyebrow")}</Eyebrow>
        <ScreenTitle className="mt-2">{t("pay.title", { price: prices[plan] })}</ScreenTitle>
        <Panel className="mt-5 flex flex-col items-center gap-2 py-5">
          {merchant.qrSrc ? (
            <Image
              src={merchant.qrSrc}
              alt={t("pay.qrAlt")}
              width={176}
              height={176}
              unoptimized
              className="size-44 rounded-lg"
            />
          ) : (
            <div className="flex size-44 flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border text-muted-foreground">
              <QrCode className="size-14" strokeWidth={1.25} aria-hidden />
              <span className="text-xs font-semibold">{t("pay.qrPlaceholder")}</span>
            </div>
          )}
          <p className="mt-1 text-base font-semibold">{t("pay.scan")}</p>
          <p className="tabular text-sm text-ink-2">
            {t("pay.merchant", { number: merchant.number ?? t("pay.numberPlaceholder") })}
          </p>
        </Panel>
        {merchant.payUrl ? <p className="mt-3 text-center text-sm text-ink-2">{t("pay.samePhone")}</p> : null}
      </ScreenBody>
      <ScreenFooter pair={Boolean(merchant.payUrl)}>
        {merchant.payUrl ? (
          <Button asChild variant="outline" className="w-full">
            <a href={merchant.payUrl} target="_blank" rel="noopener noreferrer">
              {t("pay.openWave")}
            </a>
          </Button>
        ) : null}
        <Button type="button" onClick={onPaid} className="w-full">
          {t("pay.paid")}
        </Button>
      </ScreenFooter>
    </Screen>
  );
}

function ProofStep({
  projectId,
  sprintId,
  sprintNumber,
  prices,
  plan,
  mode,
  then,
  backHref,
  refusedReason,
  onBack,
}: PayWithWaveProps & { plan: PaymentPlan; onBack?: () => void }) {
  const t = useTranslations("Parcours");
  const chip = useChip(plan, sprintNumber, prices);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const previewRef = useRef<string | null>(null);
  const [fileError, setFileError] = useState<CaptureError | null>(null);
  const [phone, setPhone] = useState("");
  const [state, setState] = useState<PaymentFormState>({});
  const [pending, start] = useTransition();

  // L'aperçu est une URL locale du fichier : on la libère en quittant l'écran.
  useEffect(
    () => () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    },
    [],
  );

  function choose(next: File | null) {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = next ? URL.createObjectURL(next) : null;
    setPreview(previewRef.current);
    setFile(next);
    setFileError(next ? checkCapture(next) : null);
    setState((s) => ({ errors: { ...s.errors, capture: undefined } }));
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file || fileError) return;
    if (!normalizePhone(phone)) {
      setState({ errors: { phone: "invalid" } });
      return;
    }
    // FormData construit à la main : le fichier reste choisi si le serveur renvoie une erreur.
    const data = new FormData();
    data.set("projectId", projectId);
    data.set("sprintId", sprintId);
    data.set("plan", plan);
    data.set("then", then);
    data.set("phone", phone);
    data.set("capture", file);
    start(async () => setState(await submitSprintPayment(data)));
  }

  const captureError = fileError ?? state.errors?.capture;
  const resend = mode === "resend";

  return (
    <Screen>
      <ScreenHeader
        onBack={onBack}
        backHref={onBack ? undefined : backHref}
        backLabel={t("back")}
        chip={chip}
      />
      <form onSubmit={submit} noValidate className="flex flex-1 flex-col">
        <ScreenBody>
          <Eyebrow>{t("pay.proofEyebrow")}</Eyebrow>
          <ScreenTitle className="mt-2">{resend ? t("pay.resendTitle") : t("pay.proofTitle")}</ScreenTitle>
          {resend && refusedReason ? (
            <p className="mt-3 flex items-start gap-2 rounded-xl bg-coral-tint px-3.5 py-2.5 text-[15px] font-semibold text-coral-deep">
              <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
              {t("pay.refused", { reason: t(`pay.reasons.${refusedReason}`) })}
            </p>
          ) : null}
          <label
            className={cn(
              "relative mt-5 flex h-40 cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-2xl border-2 border-dashed bg-card",
              "text-[15px] font-semibold text-ink-2 focus-within:ring-4 focus-within:ring-ring/25",
              captureError ? "border-destructive" : "border-border",
            )}
          >
            {preview ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element -- aperçu local (URL blob), hors optimiseur */}
                <img src={preview} alt={t("pay.previewAlt")} className="h-full w-full object-contain" />
                <span className="absolute right-2 bottom-2 rounded-full bg-card/90 px-2.5 py-1 text-xs font-semibold text-foreground shadow-sm">
                  {t("pay.change")}
                </span>
              </>
            ) : (
              <>
                <ImageUp className="size-6" aria-hidden />
                {t("pay.choose")}
              </>
            )}
            <input
              type="file"
              accept={CAPTURE_TYPES.join(",")}
              className="sr-only"
              aria-invalid={Boolean(captureError)}
              aria-describedby={captureError ? "capture-error" : undefined}
              onChange={(e) => choose(e.target.files?.[0] ?? null)}
            />
          </label>
          {captureError ? (
            <p id="capture-error" className="mt-1.5 text-[13px] font-medium text-destructive">
              {t(`pay.errors.${captureError}`)}
            </p>
          ) : null}
          <Field
            label={t("pay.phone")}
            error={state.errors?.phone ? t("pay.errors.phone") : undefined}
            className="mt-4"
          >
            <Input
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder={t("pay.phonePlaceholder")}
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                // L'erreur disparaît dès que le porteur corrige le numéro.
                setState((s) => ({ errors: { ...s.errors, phone: undefined } }));
              }}
            />
          </Field>
          <p className="mt-4 flex items-start gap-2 text-sm text-ink-2">
            <Clock className="mt-0.5 size-4 shrink-0" aria-hidden />
            {resend ? t("pay.pauseRule") : t("pay.opensNow")}
          </p>
        </ScreenBody>
        <ScreenFooter>
          <Button
            type="submit"
            loading={pending}
            disabled={!file || Boolean(fileError) || !phone.trim()}
            className="w-full"
          >
            {resend ? t("pay.resend") : t("pay.submit")}
          </Button>
        </ScreenFooter>
      </form>
    </Screen>
  );
}

/** Le mois inclut ce sprint : rien à payer, un seul bouton. */
function IncludedStep({ projectId, sprintId, sprintNumber, then, backHref, included }: PayWithWaveProps) {
  const t = useTranslations("Parcours");
  return (
    <Screen>
      <ScreenHeader backHref={backHref} backLabel={t("back")} chip={t("pay.includedChip")} />
      <ScreenBody>
        <Eyebrow>{t("pay.includedEyebrow")}</Eyebrow>
        <ScreenTitle className="mt-2">{t("pay.includedTitle", { number: sprintNumber })}</ScreenTitle>
        {included ? (
          <>
            <MeterTile
              value={included.used}
              target={included.of}
              label={t("pay.includedMeter")}
              className="mt-5 flex-none"
            />
            <p className="mt-3 flex items-center gap-2 text-sm text-ink-2">
              <CalendarCheck className="size-4 shrink-0" aria-hidden />
              {t("pay.includedUntil", { date: included.until })}
            </p>
          </>
        ) : null}
      </ScreenBody>
      <ScreenFooter>
        <form action={openIncludedSprint}>
          <input type="hidden" name="projectId" value={projectId} />
          <input type="hidden" name="sprintId" value={sprintId} />
          <input type="hidden" name="then" value={then} />
          <OpenButton>{t("pay.includedOpen", { number: sprintNumber })}</OpenButton>
        </form>
      </ScreenFooter>
    </Screen>
  );
}

function OpenButton({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" loading={pending} className="w-full">
      {children}
    </Button>
  );
}
