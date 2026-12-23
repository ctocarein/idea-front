import { site } from "@/shared/config/site";
import { routes } from "@/shared/config/routes";
import { scoreOf, type DimensionKey, type Snapshot, type SprintId } from "@/features/demo";
import { loadSubscribedProject } from "@/features/demo/api";

/**
 * Lectures de « prouvé, certifié, visible » : le cycle d'adoption, le radar plafonné
 * et le certificat. Source : données de test (`features/demo`), à remplacer par les
 * endpoints V2 (cycle, radar à trois couches, certificat signé par un humain).
 */

export interface CycleView {
  projectId: string;
  cycle: Snapshot["cycle"];
}

export async function getCycle(projectId: string): Promise<CycleView> {
  const { snapshot } = await loadSubscribedProject(projectId);
  return { projectId, cycle: snapshot.cycle };
}

export interface ProofRadarView {
  projectId: string;
  radar: Snapshot["radar"];
  score: number;
  wordsScore: number;
  startScore: number;
  /** L'action qui lève un plafond : les options d'un verdict infirmé, sinon le sprint en cours. */
  lift: { kind: "options"; dimension: DimensionKey; href: string } | { kind: "sprint"; href: string } | null;
}

export async function getProofRadar(projectId: string): Promise<ProofRadarView> {
  const { scenario, snapshot } = await loadSubscribedProject(projectId);
  const { radar } = snapshot;
  const capped = new Set(radar.caps.map((cap) => cap.dimension));
  const pivot = snapshot.closed
    .map((id) => scenario.sprints[id])
    .find((sprint) => sprint.verdict?.outcome === "infirmed" && capped.has(sprint.verdict.liftsCap));

  let lift: ProofRadarView["lift"] = null;
  if (pivot?.verdict?.outcome === "infirmed") {
    lift = {
      kind: "options",
      dimension: pivot.verdict.liftsCap,
      href: routes.parcours.verdictNext(projectId, pivot.id),
    };
  } else if (capped.size > 0 && snapshot.currentSprint) {
    lift = { kind: "sprint", href: routes.parcours.sprint(projectId, snapshot.currentSprint) };
  }

  return {
    projectId,
    radar,
    score: scoreOf(radar.proofs),
    wordsScore: scoreOf(radar.words),
    startScore: scoreOf(radar.start),
    lift,
  };
}

export interface CertificateView {
  projectId: string;
  title: string;
  subtitle: string;
  certificate: Snapshot["certificate"];
  score: number;
  /** Lien public partagé (la fiche publique, en attendant la page publique du certificat). */
  shareUrl: string;
  /** Où aller tant que rien n'est certifié. */
  fieldHref: string;
}

export async function getCertificate(projectId: string): Promise<CertificateView> {
  const { scenario, snapshot } = await loadSubscribedProject(projectId);
  const sprint: SprintId | null = snapshot.currentSprint;
  return {
    projectId,
    title: scenario.project.title,
    subtitle: scenario.project.subtitle,
    certificate: snapshot.certificate,
    score: scoreOf(snapshot.radar.proofs),
    shareUrl: `${site.url}${routes.sharedFiche(scenario.shareToken)}`,
    fieldHref: sprint ? routes.parcours.sprint(projectId, sprint) : routes.parcours.week(projectId),
  };
}
