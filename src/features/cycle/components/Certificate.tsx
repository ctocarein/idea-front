import { getTranslations } from "next-intl/server";
import { Check, Eye, Lock, QrCode } from "lucide-react";

import { Link } from "@/i18n/navigation";
import { routes } from "@/shared/config/routes";
import { cn } from "@/shared/lib/utils";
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
import type { CertificateView } from "../api";
import { ShareButton } from "./ShareButton";

export type CertificateProps = CertificateView;

/** 16 · Mon certificat : la preuve d'adoption signée, à montrer à une banque ou un partenaire. */
export async function Certificate({ projectId, title, subtitle, certificate, score, shareUrl, fieldHref }: CertificateProps) {
  const t = await getTranslations("Parcours");
  const header = (
    <ScreenHeader backHref={routes.parcours.radar(projectId)} backLabel={t("back")} chip={t("certificate.chip")} />
  );

  if (!certificate) {
    return (
      <Screen>
        {header}
        <ScreenBody>
          <IconBadge tone="lavender" size="lg" className="mt-6">
            <Lock />
          </IconBadge>
          <ScreenTitle className="mt-4">{t("certificate.lockedTitle")}</ScreenTitle>
          <p className="mt-2 text-base leading-[1.45] text-ink-2">{t("certificate.lockedText")}</p>
        </ScreenBody>
        <ScreenFooter>
          <Button asChild className="w-full">
            <Link href={fieldHref}>{t("certificate.lockedCta")}</Link>
          </Button>
        </ScreenFooter>
      </Screen>
    );
  }

  const shareText = t("certificate.shareText", { title, level: certificate.level });
  return (
    <Screen>
      {header}
      <ScreenBody>
        <Panel tone="night" className="mt-1 flex items-start justify-between gap-3 p-5">
          <div>
            <Eyebrow tone="on-dark">{t("certificate.eyebrow")}</Eyebrow>
            <h1 className="mt-2 font-display text-[26px] font-extrabold leading-[1.15]">{title}</h1>
            <span className="text-sm text-on-dark-muted">{subtitle}</span>
          </div>
          <span
            className="flex size-16 shrink-0 flex-col items-center justify-center rounded-full bg-gradient-to-br from-coral to-gold text-ink"
            role="img"
            aria-label={t("certificate.seal", { level: certificate.level })}
          >
            <span className="font-display text-2xl font-extrabold leading-none">{certificate.level}</span>
            <span className="text-[9px] font-extrabold uppercase">{t("certificate.outOf")}</span>
          </span>
        </Panel>

        <Panel className="mt-3 px-4 py-2">
          <ul>
            {certificate.proofs.map((proof) => (
              <li key={proof.label} className="flex items-center gap-3 py-2">
                <span
                  aria-hidden
                  className={cn(
                    "flex size-[26px] shrink-0 items-center justify-center rounded-full",
                    proof.done ? "bg-teal text-white" : "border-[1.5px] border-track",
                  )}
                >
                  {proof.done ? <Check className="size-4" strokeWidth={3} /> : null}
                </span>
                <span className={cn("text-base", proof.done ? "font-semibold" : "font-medium text-muted-foreground")}>
                  {proof.label}
                </span>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel className="mt-3 flex items-center gap-3.5 p-3.5">
          {/* QR du lien public : à générer quand la page publique du certificat existera. */}
          <span className="flex size-[84px] shrink-0 items-center justify-center rounded-xl border border-border" aria-hidden>
            <QrCode className="size-16 text-foreground" strokeWidth={1.25} />
          </span>
          <p className="text-sm leading-[1.45] text-ink-2">
            {t.rich("certificate.signed", {
              who: certificate.signedBy,
              date: certificate.signedOn,
              score,
              strong: (chunks) => <strong className="text-foreground">{chunks}</strong>,
              br: () => <br />,
            })}
          </p>
        </Panel>
        <span className="mt-3 flex items-center gap-1.5 text-sm text-ink-2">
          <Eye className="size-4" aria-hidden />
          {t("certificate.views", { count: certificate.views })}
        </span>
      </ScreenBody>
      <ScreenFooter pair>
        <ShareButton url={shareUrl} text={shareText} variant="outline" label={t("certificate.share")} />
        <ShareButton url={shareUrl} text={t("certificate.bankText", { title })} label={t("certificate.bank")} />
      </ScreenFooter>
    </Screen>
  );
}
