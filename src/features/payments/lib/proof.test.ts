// @vitest-environment node
import { describe, expect, it } from "vitest";

import { CAPTURE_MAX_BYTES, checkCapture, formatPhone, normalizePhone } from "./proof";

describe("preuve de paiement Wave", () => {
  it("exige une capture lisible et légère", () => {
    expect(checkCapture(null)).toBe("missing");
    expect(checkCapture({ type: "image/png", size: 0 })).toBe("missing");
    expect(checkCapture({ type: "application/pdf", size: 1000 })).toBe("type");
    expect(checkCapture({ type: "image/heic", size: 1000 })).toBe("type");
    expect(checkCapture({ type: "image/jpeg", size: CAPTURE_MAX_BYTES + 1 })).toBe("size");
    expect(checkCapture({ type: "image/png", size: 800_000 })).toBeNull();
  });

  it("garde les chiffres d'un numéro, avec ou sans indicatif", () => {
    expect(normalizePhone("07 08 12 34 56")).toBe("0708123456");
    expect(normalizePhone("+225 07.08.12.34.56")).toBe("2250708123456");
    expect(normalizePhone("(+221) 77-123-45-67")).toBeNull();
    expect(normalizePhone("+221 77-123-45-67")).toBe("221771234567");
    expect(normalizePhone("1234")).toBeNull();
    expect(normalizePhone("07 08 ab 34 56")).toBeNull();
    expect(normalizePhone("")).toBeNull();
  });

  it("affiche un numéro ivoirien par paires", () => {
    expect(formatPhone("0708123456")).toBe("07\u00a008\u00a012\u00a034\u00a056");
    expect(formatPhone("2250708123456")).toBe("07\u00a008\u00a012\u00a034\u00a056");
    expect(formatPhone("221771234567")).toBe("221771234567");
  });
});
