"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Plus } from "lucide-react";

import { cn } from "@/shared/lib/utils";
import { Button, Modal, toast } from "@/shared/ui";
import { addCustomerEvent } from "../actions";

type EventKind = "purchase" | "refusal" | "referral";
const KINDS: EventKind[] = ["purchase", "refusal", "referral"];
const NEW_CUSTOMER = "new";

/** « Ajouter un événement » : un client (ou un nouveau), ce qui s'est passé, c'est tout. */
export function AddCustomerEvent({ codes, className }: { codes: string[]; className?: string }) {
  const t = useTranslations("Parcours.customers.add");
  const [open, setOpen] = useState(false);
  const [customer, setCustomer] = useState(codes[0] ?? NEW_CUSTOMER);
  const [kind, setKind] = useState<EventKind>("purchase");
  const [pending, start] = useTransition();

  function submit(formData: FormData) {
    start(async () => {
      const res = await addCustomerEvent(formData);
      if (res.ok) {
        toast.success(t("toast"));
        setOpen(false);
      }
    });
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        className={cn("w-full", className)}
        onClick={() => setOpen(true)}
      >
        <Plus aria-hidden />
        {t("cta")}
      </Button>
      <Modal open={open} onOpenChange={setOpen} title={t("title")}>
        <form action={submit} className="flex flex-col gap-4">
          <input type="hidden" name="customer" value={customer} />
          <input type="hidden" name="kind" value={kind} />
          <Chips
            legend={t("who")}
            items={[...codes, NEW_CUSTOMER].map((code) => ({
              value: code,
              label: code === NEW_CUSTOMER ? t("newCustomer") : code,
            }))}
            value={customer}
            onChange={setCustomer}
          />
          <Chips
            legend={t("what")}
            items={KINDS.map((value) => ({ value, label: t(`kinds.${value}`) }))}
            value={kind}
            onChange={setKind}
          />
          <Button type="submit" loading={pending} className="w-full">
            {t("send")}
          </Button>
        </form>
      </Modal>
    </>
  );
}

/** Choix exclusif en pastilles qui passent à la ligne (les libellés gardent leur largeur). */
function Chips<T extends string>({
  legend,
  items,
  value,
  onChange,
}: {
  legend: string;
  items: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {items.map((item) => (
          <button
            key={item.value}
            type="button"
            aria-pressed={value === item.value}
            onClick={() => onChange(item.value)}
            className={cn(
              "h-10 rounded-xl border px-3.5 text-[15px] font-semibold",
              "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/25",
              value === item.value
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-card text-foreground",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
