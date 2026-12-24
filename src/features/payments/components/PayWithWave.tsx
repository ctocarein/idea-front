"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { CircleAlert, Clock, ImageUp, QrCode } from "lucide-react";

import { cn } from "@/shared/lib/utils";
import {
  Button,
  Eyebrow,
  Field,
  Input,
  Panel,
  Screen,
  ScreenBody,
  ScreenFooter,
  ScreenHeader,
  ScreenTitle,
} from "@/shared/ui";
import type { PaymentMode, RefusalReason, SprintId } from "@/features/demo";
import { submitSprintPayment, type PaymentFormState } from "../actions";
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
  /** Montant groupé par milliers (« 2 700 »), en FCFA. */
  price: string;
  /** `open` : payer pour ouvrir le sprint. `resend` : renvoyer une capture refusée. */
  mode: PaymentMode;
  then: "sprint" | "customers";
  backHref: string;
  merchant: WaveMerchant;
  refusedReason?: RefusalReason;
}

/**
 * 13 · Payer un sprint par Wave, sans API. Étape 1 : payer le QR marchand (ou, sur ce
 * téléphone, ouvrir Wave par le lien). Étape 2 : joindre la capture et le numéro qui
 * a payé. Le sprint s'ouvre à la soumission ; l'équipe vérifie sous 24 h.
 */
export function PayWithWave(props: PayWithWaveProps) {
  const [step, setStep] = useState<"pay" | "proof">(props.mode === "resend" ? "proof" : "pay");
  return step === "pay" ? (
    <PayStep {...props} onPaid={() => setStep("proof")} />
  ) : (
    <ProofStep {...props} onBack={props.mode === "open" ? () => setStep("pay") : undefined} />
  );
}

function PayStep({
  backHref,
  sprintNumber,
  price,
  merchant,
  onPaid,
}: PayWithWaveProps & { onPaid: () => void }) {
  const t = useTranslations("Parcours");
  return (
    <Screen>
      <ScreenHeader
        backHref={backHref}
        backLabel={t("back")}
        chip={t("pay.chip", { number: sprintNumber, price })}
      />
      <ScreenBody>
        <Eyebrow>{t("pay.eyebrow")}</Eyebrow>
        <ScreenTitle className="mt-2">{t("pay.title", { price })}</ScreenTitle>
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
  price,
  mode,
  then,
  backHref,
  refusedReason,
  onBack,
}: PayWithWaveProps & { onBack?: () => void }) {
  const t = useTranslations("Parcours");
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
        chip={t("pay.chip", { number: sprintNumber, price })}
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
