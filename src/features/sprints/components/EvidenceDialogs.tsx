"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { NotebookText, Upload } from "lucide-react";

import { cn } from "@/shared/lib/utils";
import { Button, Modal, NamedIconView, TextLink, toast } from "@/shared/ui";
import type { Evidence } from "@/features/demo";
import { addEvidence } from "../actions";

/** « Mes preuves · 3 » : la liste s'ouvre dans une feuille. */
export function EvidenceList({ evidence, className }: { evidence: Evidence[]; className?: string }) {
  const t = useTranslations("Parcours.sprint");
  const [open, setOpen] = useState(false);
  return (
    <>
      <TextLink onClick={() => setOpen(true)} icon={<NotebookText aria-hidden />} className={className}>
        {t("proofs", { count: evidence.length })}
      </TextLink>
      <Modal open={open} onOpenChange={setOpen} title={t("proofsTitle")}>
        <ul className="flex flex-col divide-y divide-border">
          {evidence.map((item) => (
            <li key={item.label} className="flex items-center gap-3 py-3">
              <NamedIconView name={item.kind} className="size-5 shrink-0 text-coral-ink" />
              <span className="flex-1 text-[15px] font-semibold">{item.label}</span>
              <span className="text-[13px] text-muted-foreground">{item.date}</span>
            </li>
          ))}
        </ul>
      </Modal>
    </>
  );
}

/** « Ajouter une preuve » : reçu, photo ou message ; une ligne de note facultative. */
export function AddEvidence({ defaultOpen = false }: { defaultOpen?: boolean }) {
  const t = useTranslations("Parcours.sprint");
  const [open, setOpen] = useState(defaultOpen);
  const [file, setFile] = useState<File | null>(null);
  const [pending, start] = useTransition();

  function submit(formData: FormData) {
    start(async () => {
      const res = await addEvidence(formData);
      if (res.ok) {
        toast.success(t("addedToast"));
        setOpen(false);
        setFile(null);
      }
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="block w-full pt-3 text-center text-[15px] font-semibold text-ink-2 hover:text-foreground"
      >
        {t("add")}
      </button>
      <Modal open={open} onOpenChange={setOpen} title={t("addTitle")} description={t("addHint")}>
        <form action={submit} className="flex flex-col gap-3">
          <label
            className={cn(
              "flex h-24 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-border",
              "text-[15px] font-semibold text-ink-2 focus-within:ring-4 focus-within:ring-ring/25",
            )}
          >
            <Upload className="size-5" aria-hidden />
            {file ? file.name : t("choose")}
            <input
              type="file"
              name="file"
              accept="image/*,application/pdf"
              className="sr-only"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            {t("note")}
            <input
              name="note"
              className="h-11 rounded-xl border border-border bg-card px-3 text-base font-normal focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/25"
            />
          </label>
          <Button type="submit" loading={pending} disabled={!file} className="w-full">
            {t("send")}
          </Button>
        </form>
      </Modal>
    </>
  );
}
