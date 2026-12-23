import { loadSubscribedProject } from "@/features/demo/api";
import type { CellState } from "@/features/demo";

/**
 * Lecture du CustomerLog (« Mes clients »). Source : données de test (`features/demo`),
 * à remplacer par l'endpoint V2 du journal clients (codes M-01…, sans données nominatives).
 */

export interface CustomerLogView {
  projectId: string;
  stage: string;
  customersNoun: string;
  weeks: number;
  rows: { code: string; cells: CellState[] }[];
  /** Clients qui ont acheté au moins deux fois. */
  rebought: number;
  referrals: number;
  highlight: string | null;
}

/** Une case compte comme un achat quand le client a payé cette semaine-là. */
function purchases(cells: CellState[]): number {
  return cells.filter((cell) => cell === "ok" || cell === "first").length;
}

export async function getCustomerLog(projectId: string): Promise<CustomerLogView> {
  const { scenario, snapshot } = await loadSubscribedProject(projectId);
  const { customers } = snapshot;
  return {
    projectId,
    stage: customers.stage,
    customersNoun: scenario.project.customersNoun,
    weeks: customers.weeks,
    rows: customers.rows,
    rebought: customers.rows.filter((row) => purchases(row.cells) >= 2).length,
    referrals: customers.referrals,
    highlight: customers.highlight ?? null,
  };
}
