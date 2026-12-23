"use client";

import { useTranslations } from "next-intl";

import { Button, toast } from "@/shared/ui";

/**
 * Partage natif du téléphone (WhatsApp, e-mail…) ; à défaut, le lien est copié.
 */
export function ShareButton({
  url,
  text,
  label,
  variant = "primary",
}: {
  url: string;
  text: string;
  label: string;
  variant?: "primary" | "outline";
}) {
  const t = useTranslations("Parcours.certificate");

  async function share() {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ text, url });
      } catch {
        // Partage annulé par le porteur : rien à signaler.
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(`${text} ${url}`);
      toast.success(t("copied"));
    } catch {
      toast.error(t("copyFailed"));
    }
  }

  return (
    <Button type="button" variant={variant} className="w-full" onClick={share}>
      {label}
    </Button>
  );
}
