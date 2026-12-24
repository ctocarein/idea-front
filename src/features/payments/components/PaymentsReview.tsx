"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { ImageOff, Inbox, ReceiptText } from "lucide-react";

import {
  Badge,
  Button,
  Card,
  EmptyState,
  Modal,
  RadioGroup,
  RadioItem,
  Segmented,
  toast,
} from "@/shared/ui";
import type { RefusalReason, SprintPayment } from "@/features/demo";
import { refusePayment, validatePayment } from "../actions";

export type ReviewPayment = SprintPayment & {
  /** Montant groupé par milliers (« 2 700 »). */
  amountLabel: string;
  submittedLabel: string;
  decidedLabel?: string;
  /** Adresse de la capture, si elle est consultable. */
  captureUrl?: string;
};

const REASONS: readonly RefusalReason[] = ["amount", "unreadable", "not_found"];

/**
 * Paiements à vérifier (équipe). Chaque paiement se retrouve dans Wave Business, puis
 * se valide ou se refuse avec un motif ; le porteur voit la décision dans son suivi.
 */
export function PaymentsReview({ payments }: { payments: ReviewPayment[] }) {
  const t = useTranslations("Admin.payments");
  const [tab, setTab] = useState<"pending" | "done">("pending");
  const pending = payments.filter((p) => p.status === "pending");
  const done = payments.filter((p) => p.status !== "pending");
  const shown = tab === "pending" ? pending : done;

  return (
    <div className="space-y-4">
      <Segmented
        label={t("tabs.label")}
        items={[
          { value: "pending", label: t("tabs.pending", { count: pending.length }) },
          { value: "done", label: t("tabs.done", { count: done.length }) },
        ]}
        value={tab}
        onChange={setTab}
        className="max-w-md"
      />
      {shown.length === 0 ? (
        <EmptyState icon={Inbox} title={tab === "pending" ? t("empty") : t("emptyDone")} />
      ) : (
        <ul className="grid gap-3 lg:grid-cols-2">
          {shown.map((payment) => (
            <li key={payment.id}>
              <PaymentCard payment={payment} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function PaymentCard({ payment }: { payment: ReviewPayment }) {
  const t = useTranslations("Admin.payments");
  const [viewing, setViewing] = useState(false);
  const [refusing, setRefusing] = useState(false);
  const [reason, setReason] = useState<RefusalReason | "">("");
  const [busy, start] = useTransition();

  function decide(action: typeof validatePayment, data: FormData, success: string) {
    start(async () => {
      const res = await action(data);
      if (res.ok) {
        toast.success(success);
        setRefusing(false);
      } else {
        toast.error(t("failed"));
      }
    });
  }

  function validate() {
    const data = new FormData();
    data.set("paymentId", payment.id);
    decide(validatePayment, data, t("validatedToast"));
  }

  function refuse() {
    if (!reason) return;
    const data = new FormData();
    data.set("paymentId", payment.id);
    data.set("reason", reason);
    decide(refusePayment, data, t("refusedToast"));
  }

  return (
    <Card className="flex gap-4 p-4">
      <button
        type="button"
        onClick={() => setViewing(true)}
        aria-label={t("capture")}
        className="flex h-24 w-[72px] shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-secondary text-muted-foreground focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/25"
      >
        {payment.captureUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- capture privée servie par un Route Handler
          <img src={payment.captureUrl} alt="" className="h-full w-full object-cover" />
        ) : (
          <ReceiptText className="size-6" aria-hidden />
        )}
      </button>
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">
          {payment.owner} · {payment.projectTitle}
        </p>
        <p className="mt-0.5 text-sm text-foreground">
          {payment.plan === "month"
            ? t("lineMonth", { number: payment.sprintNumber, amount: payment.amountLabel })
            : t("line", { number: payment.sprintNumber, amount: payment.amountLabel })}
        </p>
        <p className="tabular text-sm text-muted-foreground">{t("phone", { phone: payment.payerPhone })}</p>
        <p className="text-xs text-muted-foreground">{t("submitted", { date: payment.submittedLabel })}</p>
        {payment.status === "pending" ? (
          <div className="mt-3 flex gap-2">
            <Button size="sm" onClick={validate} loading={busy && !refusing}>
              {t("validate")}
            </Button>
            <Button size="sm" variant="outline" onClick={() => setRefusing(true)} disabled={busy}>
              {t("refuse")}
            </Button>
          </div>
        ) : (
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Badge variant={payment.status === "validated" ? "success" : "danger"}>
              {payment.status === "validated"
                ? t("status.validated")
                : t("status.refused", { reason: payment.reason ? t(`reasons.${payment.reason}`) : "" })}
            </Badge>
            {payment.decidedLabel ? (
              <span className="text-xs text-muted-foreground">{t("decided", { date: payment.decidedLabel })}</span>
            ) : null}
          </div>
        )}
      </div>

      <Modal open={viewing} onOpenChange={setViewing} title={t("captureTitle", { owner: payment.owner })}>
        {payment.captureUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- capture privée servie par un Route Handler
          <img
            src={payment.captureUrl}
            alt={t("captureAlt", { owner: payment.owner })}
            className="max-h-[70dvh] w-full rounded-lg object-contain"
          />
        ) : (
          <div className="flex flex-col items-center gap-2 py-8 text-center text-sm text-muted-foreground">
            <ImageOff className="size-8" aria-hidden />
            {t("noCapture", { file: payment.fileName })}
          </div>
        )}
      </Modal>

      <Modal
        open={refusing}
        onOpenChange={setRefusing}
        title={t("refuseTitle")}
        description={t("refuseHint")}
      >
        <div className="flex flex-col gap-4">
          <RadioGroup
            aria-label={t("reason")}
            value={reason}
            onValueChange={(value) => setReason(value as RefusalReason)}
          >
            {REASONS.map((r) => (
              <RadioItem key={r} value={r} label={t(`reasons.${r}`)} />
            ))}
          </RadioGroup>
          <Button variant="danger" onClick={refuse} disabled={!reason} loading={busy} className="w-full">
            {t("confirmRefuse")}
          </Button>
        </div>
      </Modal>
    </Card>
  );
}
