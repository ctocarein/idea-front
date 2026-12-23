import { describe, expect, it } from "vitest";

import { formatClock, formatFcfa, formatNumber, formatSigned } from "./format";

const NB = "\u00a0";

describe("format", () => {
  it("groupe les milliers avec une espace insécable", () => {
    expect(formatNumber(1_002_000)).toBe(`1${NB}002${NB}000`);
    expect(formatNumber(375)).toBe("375");
  });

  it("écrit le moins typographique, jamais « −0 »", () => {
    expect(formatNumber(-133_000)).toBe(`\u2212133${NB}000`);
    expect(formatNumber(-0.4)).toBe("0");
  });

  it("signe les écarts, sauf zéro", () => {
    expect(formatSigned(427_000)).toBe(`+427${NB}000`);
    expect(formatSigned(-798_000)).toBe(`\u2212798${NB}000`);
    expect(formatSigned(0)).toBe("0");
  });

  it("formate les montants et le minuteur", () => {
    expect(formatFcfa(276_000)).toBe(`276${NB}000${NB}FCFA`);
    expect(formatClock(161)).toBe("2:41");
    expect(formatClock(-3)).toBe("0:00");
  });
});
