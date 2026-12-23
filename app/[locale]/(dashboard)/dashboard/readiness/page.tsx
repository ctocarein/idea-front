import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { useTranslations } from "next-intl";
import { ArrowRight, ArrowUpRight, PenLine } from "lucide-react";

import { Link } from "@/i18n/navigation";
import { routes } from "@/shared/config/routes";
import { Badge, Button, Card, CardContent } from "@/shared/ui";
import {
  AXES,
  RadarChart,
  TONE_TO_BADGE,
  maturityLevel,
  type MaturityLevel,
  type RadarScore,
} from "@/features/scoring";
import { getMaturityLevels } from "@/features/scoring/api";
import { getLatestRadar } from "@/features/reports/api";
import { NewDiagnosticModal } from "@/features/diagnostics";
import { ExpressInterest } from "./_interest";

export const metadata: Metadata = { title: "Readiness" };

export default async function ReadinessPage() {
  const latest = await getLatestRadar();
  const score = latest?.score ?? null;
  const t = await getTranslations("Readiness");
  // Chargés ici, dans le composant SERVEUR : `ReadinessContent` est synchrone (il utilise
  // `useTranslations`), il reçoit donc les paliers plutôt que d'aller les chercher.
  const maturityLevels = score ? await getMaturityLevels().catch(() => []) : [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">{t("title")}</h1>
        <p className="text-muted-foreground">{t("subtitle")}</p>
      </div>

      {latest ? (
        <ReadinessContent score={latest.score} reportId={latest.reportId} maturityLevels={maturityLevels} />
      ) : (
        <Card>
          <CardContent className="flex flex-wrap items-center justify-between gap-4 py-8">
            <div>
              <h2 className="font-display text-lg font-bold tracking-tight">
                {t("emptyTitle")}
              </h2>
              <p className="text-sm text-muted-foreground">{t("emptyText")}</p>
            </div>
            <NewDiagnosticModal>
              {t("emptyCta")}
              <ArrowRight className="size-4" />
            </NewDiagnosticModal>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function ReadinessContent({
  score,
  reportId,
  maturityLevels,
}: {
  score: RadarScore;
  reportId: string;
  maturityLevels: readonly MaturityLevel[];
}) {
  const t = useTranslations("Readiness");
  const tRadar = useTranslations("Radar");
  // Le global est SERVI, jamais recalculé : moyenne pondérée par secteur, que le front ne
  // peut pas reproduire faute d'avoir les poids. Les paliers viennent de la même grille —
  // une seule définition dans le système. Best-effort : sans grille, le palier est absent.
  const overall = score.overall ?? null;
  const maturity = overall !== null ? maturityLevel(overall, maturityLevels) : null;
  const weak = [...AXES]
    .sort((a, b) => (score.axes[a.key] ?? 0) - (score.axes[b.key] ?? 0))
    .slice(0, 3);

  return (
    <>
      <Card>
        <CardContent className="grid items-center gap-6 pt-6 sm:grid-cols-[auto_1fr]">
          <div className="mx-auto">
            <RadarChart score={score} size={240} />
          </div>
          <div className="space-y-2">
            <div className="flex items-baseline gap-2">
              <span className="tabular font-display text-3xl font-extrabold">{overall ?? "—"}</span>
              <span className="text-muted-foreground">/100</span>
              {maturity ? (
                <Badge variant={TONE_TO_BADGE[maturity.tone]}>
                  {tRadar(`maturity.${maturity.key}.label`)}
                </Badge>
              ) : null}
            </div>
            {maturity ? (
              <p className="text-sm text-muted-foreground">
                {tRadar(`maturity.${maturity.key}.description`)}
              </p>
            ) : null}
          </div>
        </CardContent>
      </Card>

      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold tracking-tight">{t("remaining")}</h2>
        <div className="space-y-2">
          {/* Le Workshop, le simulateur et le mentorat sont retirés (V2, lot 0) : chaque
              dimension faible renvoie à sa fiche dans le bilan, où le porteur précise ce que
              l'IA n'a pas pu deviner. */}
          {weak.map((axis) => {
            return (
              <div
                key={axis.key}
                className="flex items-start gap-3 rounded-xl border border-border bg-card p-4"
              >
                <span className="tabular mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-bold">
                  {score.axes[axis.key]}
                </span>
                <div className="flex-1 space-y-2">
                  <p className="font-medium">{tRadar(`${axis.key}.label`)}</p>
                  <p className="text-sm text-muted-foreground">{t(`hints.${axis.key}`)}</p>
                  <Button asChild variant="outline" size="sm">
                    <Link href={routes.bilanDimension(reportId, axis.key)}>
                      <PenLine className="size-4" />
                      {t("addPrecision")}
                    </Link>
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Invitation Phase Pro — jamais une injonction (BESOINS_PORTEUR cas 4) */}
      <Card>
        <CardContent className="space-y-3 pt-6">
          <div className="flex items-center gap-2">
            <ArrowUpRight className="size-5 text-coral-strong" />
            <h2 className="font-display text-lg font-bold tracking-tight">
              {t("proTitle")}
            </h2>
          </div>
          <p className="text-sm text-muted-foreground">{t("proText")}</p>
          <ExpressInterest />
        </CardContent>
      </Card>
    </>
  );
}
