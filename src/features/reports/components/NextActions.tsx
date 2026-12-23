"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowRight, FileUp, PenLine, Target } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Badge, Button, Card, CardContent } from "@/shared/ui";
import { dimensionAnchor, routes } from "@/shared/config/routes";
import type { components } from "@/shared/api/schema";

import { startNextAction } from "../actions";

type NextAction = components["schemas"]["NextAction"];

/** Ce que le porteur peut réellement faire d'une action, une fois le levier résolu. */
type EffectiveLever = "document" | "precision";

const LEVER_ICON: Record<EffectiveLever, LucideIcon> = {
  document: FileUp,
  precision: PenLine,
};

/**
 * Levier EFFECTIF. Le backend émet des *intents* (`lever_type` + `topic`), pas des liens : c'est
 * au front de les résoudre selon ce qui existe vraiment.
 *
 * `academy`, `pitchsim` et `mentor` pointent vers des modules retirés par la V2 (lot 0). En
 * attendant leur re-routage vers les kits de test (lot 3), ils se résolvent en « précision » :
 * la fiche de la dimension, plus bas dans ce bilan, où le porteur dit ce que l'IA n'a pas pu
 * deviner. Sans cette fiche (évaluation indisponible), l'action reste affichée sans bouton :
 * un objectif clair vaut mieux qu'un lien vers rien.
 *
 * Le levier effectif pilote AUSSI le libellé et l'icône : ce que le porteur lit est ce sur quoi
 * il atterrit.
 */
function effectiveLever(
  action: Pick<NextAction, "lever_type">,
  hasDimensionDetail: boolean,
): EffectiveLever | null {
  if (action.lever_type === "document") return "document";
  return hasDimensionDetail ? "precision" : null;
}

/**
 * Prochaines actions du bilan — dérivées des dimensions faibles par le backend
 * (priorité = faiblesse × poids du secteur), donc actionnables par construction.
 *
 * `hasDimensionDetail` : le bilan affiche-t-il les fiches par dimension (radar explicable) ?
 * C'est la cible des actions « précision ».
 */
export function NextActions({
  reportId,
  actions,
  hasDimensionDetail,
}: {
  reportId: string;
  actions: NextAction[];
  hasDimensionDetail: boolean;
}) {
  const t = useTranslations("Bilan.actions");
  const tRadar = useTranslations("Radar");
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  if (actions.length === 0) return null;

  function handleStart(action: NextAction, lever: EffectiveLever) {
    startTransition(async () => {
      // L'enregistrement du démarrage ne doit jamais retenir le porteur : on avance quoi qu'il arrive.
      await startNextAction(reportId, action.key);
      if (lever === "precision") {
        // Même page : on amène la fiche de la dimension à l'écran plutôt que de naviguer.
        window.document
          .getElementById(dimensionAnchor(action.key))
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      // Le gestionnaire de documents vit sur le tableau de bord (pas de route dédiée).
      router.push(routes.dashboard);
    });
  }

  return (
    <section className="space-y-3">
      <h2 className="font-display text-lg font-bold tracking-tight">{t("title")}</h2>
      <p className="text-sm text-muted-foreground">{t("subtitle")}</p>
      <div className="space-y-2">
        {actions.map((action) => {
          const lever = effectiveLever(action, hasDimensionDetail);
          const Icon = lever ? LEVER_ICON[lever] : Target;
          const dimension = tRadar.has(`${action.key}.label`)
            ? tRadar(`${action.key}.label`)
            : action.dimension;
          // Jamais `action.label` : le backend y écrit encore « Apprends : … », du nom d'un
          // module retiré. Le libellé suit le levier effectif.
          const cta = t(`lever.${lever ?? "goal"}`, { dimension: dimension.toLowerCase() });

          return (
            <Card key={action.key} className={action.primary ? "border-coral/40" : undefined}>
              <CardContent className="flex flex-wrap items-center gap-3 py-4">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary">
                  <Icon className="size-4" />
                </span>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="flex flex-wrap items-center gap-2 font-medium">
                    {cta}
                    {action.primary ? <Badge variant="primary">{t("priority")}</Badge> : null}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {action.code ? `${action.code} · ` : ""}
                    {t("score", { score: action.score })}
                  </p>
                </div>
                {lever ? (
                  <Button
                    size="sm"
                    variant={action.primary ? "primary" : "outline"}
                    onClick={() => handleStart(action, lever)}
                    disabled={isPending}
                  >
                    {t("start")}
                    <ArrowRight className="size-4" />
                  </Button>
                ) : null}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
