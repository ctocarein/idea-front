/**
 * Preuve de paiement Wave : la capture d'écran et le numéro qui a payé. Mêmes règles
 * dans le navigateur (erreur immédiate) et dans l'action serveur (qui fait foi).
 */

/** Une capture de téléphone pèse rarement plus de 3 Mo. */
export const CAPTURE_MAX_BYTES = 5 * 1024 * 1024;

/** Formats qu'un navigateur affiche partout (pas de HEIC). */
export const CAPTURE_TYPES = ["image/png", "image/jpeg", "image/webp"] as const;

export type CaptureError = "missing" | "type" | "size";

export function checkCapture(file: { type: string; size: number } | null): CaptureError | null {
  if (!file || file.size === 0) return "missing";
  if (!(CAPTURE_TYPES as readonly string[]).includes(file.type)) return "type";
  if (file.size > CAPTURE_MAX_BYTES) return "size";
  return null;
}

/**
 * Numéro saisi → chiffres seuls (« +225 07 08 12 34 56 » → « 2250708123456 »).
 * `null` s'il ne ressemble pas à un numéro de téléphone.
 */
export function normalizePhone(raw: string): string | null {
  const trimmed = raw.trim();
  if (!/^\+?[\d\s.\-()]+$/.test(trimmed)) return null;
  const digits = trimmed.replace(/\D/g, "");
  return digits.length >= 8 && digits.length <= 15 ? digits : null;
}

/** Affichage par paires (« 07 08 12 34 56 »), comme on lit un numéro en Côte d'Ivoire. */
export function formatPhone(digits: string): string {
  const local = digits.length === 13 && digits.startsWith("225") ? digits.slice(3) : digits;
  return local.length === 10 ? local.replace(/(\d{2})(?=\d)/g, "$1\u00a0") : digits;
}
