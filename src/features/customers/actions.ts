"use server";

/**
 * Noter un événement client (achat, refus, recommandation). L'écriture réelle dans le
 * CustomerLog arrive avec le back ; d'ici là, l'action accuse réception.
 */
export async function addCustomerEvent(formData: FormData): Promise<{ ok: boolean }> {
  const customer = String(formData.get("customer") ?? "");
  const kind = formData.get("kind");
  return { ok: customer !== "" && (kind === "purchase" || kind === "refusal" || kind === "referral") };
}
