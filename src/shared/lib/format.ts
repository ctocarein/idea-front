/**
 * Montants et nombres du parcours, groupés par milliers avec une espace insécable.
 * Formatage manuel (et non `Intl`) : le serveur et le navigateur produisent ainsi
 * exactement le même texte, sans écart d'hydratation selon la version d'ICU.
 */
const NBSP = "\u00a0";
const MINUS = "\u2212";

export function formatNumber(value: number): string {
  const rounded = Math.round(Math.abs(value));
  const grouped = String(rounded).replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  return value < 0 && rounded !== 0 ? `${MINUS}${grouped}` : grouped;
}

/** `+427 000` / `−133 000` (zéro sans signe). */
export function formatSigned(value: number): string {
  const rounded = Math.round(value);
  if (rounded === 0) return "0";
  return rounded > 0 ? `+${formatNumber(rounded)}` : formatNumber(rounded);
}

/** `276 000 FCFA`. */
export function formatFcfa(value: number): string {
  return `${formatNumber(value)}${NBSP}FCFA`;
}

/** Durée `m:ss` (minuteur de dictée). */
export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
