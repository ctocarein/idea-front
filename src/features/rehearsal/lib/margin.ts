import type { PoultrySimulator } from "@/features/demo";

/**
 * Marge d'une bande de poulets de chair. Pur calcul d'affichage : le back fournira
 * les coûts du porteur, le front fait varier les leviers sans aller-retour réseau.
 */
export interface MarginInput {
  /** Hausse du prix de l'aliment, en % (négatif : baisse). */
  feedHike: number;
  /** Prix de vente d'un poulet, en FCFA. */
  price: number;
  /** Mortalité de la bande, en %. */
  mortality: number;
}

export type MarginVerdict = "loss" | "thin" | "ok";

export interface MarginResult {
  sold: number;
  revenue: number;
  costs: number;
  margin: number;
  perYear: number;
  /** Marge rapportée aux recettes (0,03 = 3 %). */
  ratio: number;
  verdict: MarginVerdict;
  /** Prix du kilo d'aliment après la hausse. */
  feedKgPrice: number;
}

/** Sous ce seuil de marge sur recettes, la marge est « mince ». */
export const THIN_MARGIN = 0.05;

export function computeMargin(sim: PoultrySimulator, input: MarginInput): MarginResult {
  const sold = Math.round(sim.birds * (1 - input.mortality / 100));
  const revenue = sold * input.price;
  const costs = sim.costs.reduce(
    (total, cost) => total + (cost.key === "feed" ? cost.fcfa * (1 + input.feedHike / 100) : cost.fcfa),
    0,
  );
  const margin = Math.round(revenue - costs);
  const ratio = revenue > 0 ? margin / revenue : 0;
  return {
    sold,
    revenue,
    costs: Math.round(costs),
    margin,
    perYear: margin * sim.batchesPerYear,
    ratio,
    verdict: margin < 0 ? "loss" : ratio < THIN_MARGIN ? "thin" : "ok",
    feedKgPrice: Math.round(sim.feedKgPrice * (1 + input.feedHike / 100)),
  };
}
