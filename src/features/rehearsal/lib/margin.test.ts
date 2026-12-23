import { describe, expect, it } from "vitest";

import type { PoultrySimulator } from "@/features/demo";
import { computeMargin } from "./margin";

// Les coûts du scénario de M. Yao (2 000 poulets, aliment à 375 FCFA le kilo).
const SIM: PoultrySimulator = {
  kind: "poultry_batch",
  birds: 2000,
  batchesPerYear: 6,
  feedKgPrice: 375,
  costs: [
    { key: "feed", label: "Aliment", fcfa: 3_000_000 },
    { key: "chicks", label: "Poussins", fcfa: 1_100_000 },
    { key: "running", label: "Frais", fcfa: 800_000 },
    { key: "capex", label: "Bâtiment", fcfa: 633_000 },
  ],
  feedHikes: [-5, 0, 5, 10, 15],
  prices: [2800, 3000, 3200],
  mortalities: [3, 5, 8],
  defaults: { feedHike: 0, price: 3000, mortality: 5 },
};

describe("computeMargin", () => {
  it("donne une marge mince avec les chiffres du porteur", () => {
    const r = computeMargin(SIM, { feedHike: 0, price: 3000, mortality: 5 });
    expect(r.sold).toBe(1900);
    expect(r.margin).toBe(167_000);
    expect(r.perYear).toBe(1_002_000);
    expect(r.verdict).toBe("thin");
    expect(Math.round(r.ratio * 100)).toBe(3);
  });

  it("montre qu'une hausse de 10 % de l'aliment efface la marge", () => {
    const r = computeMargin(SIM, { feedHike: 10, price: 3000, mortality: 5 });
    expect(r.margin).toBe(-133_000);
    expect(r.perYear).toBe(-798_000);
    expect(r.verdict).toBe("loss");
    expect(r.feedKgPrice).toBe(413);
  });

  it("retrouve les options du pivot (aliment à 390, poulet à 3 200)", () => {
    // 390 FCFA le kilo = +4 % ; 405 = +8 %.
    expect(computeMargin(SIM, { feedHike: 4, price: 3000, mortality: 5 }).margin).toBe(47_000);
    expect(computeMargin(SIM, { feedHike: 8, price: 3200, mortality: 5 }).margin).toBe(307_000);
    expect(computeMargin(SIM, { feedHike: 4, price: 3200, mortality: 5 }).margin).toBe(427_000);
    // Perte évitée : 73 000 FCFA par bande à 405, sur 6 bandes.
    expect(computeMargin(SIM, { feedHike: 8, price: 3000, mortality: 5 }).perYear).toBe(-438_000);
  });

  it("juge une marge saine au-delà de 5 % des recettes", () => {
    const r = computeMargin(SIM, { feedHike: -5, price: 3200, mortality: 3 });
    expect(r.verdict).toBe("ok");
  });
});
