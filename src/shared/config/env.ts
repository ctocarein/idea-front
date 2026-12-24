/**
 * Configuration d'environnement côté serveur (Sprint INT).
 * Le BFF est la seule couche qui connaît l'URL du backend ; le navigateur ne la voit jamais.
 */
export const env = {
  /** URL du backend FastAPI (sans /api/v1 : les chemins OpenAPI l'incluent). */
  backendUrl: (process.env.BACKEND_API_URL ?? "http://127.0.0.1:8080").replace(/\/+$/, ""),
  isProd: process.env.NODE_ENV === "production",
  /**
   * Compte marchand Wave d'Ideaxion (paiement des sprints, sans API) : le numéro, le lien
   * contenu dans le QR marchand (il ouvre l'appli Wave sur téléphone) et l'image du QR
   * servie depuis `public/`. Vides tant que l'équipe ne les a pas renseignés.
   */
  wave: {
    merchantNumber: process.env.WAVE_MERCHANT_NUMBER?.trim() || null,
    payUrl: process.env.WAVE_MERCHANT_PAY_URL?.trim() || null,
    qrSrc: process.env.WAVE_MERCHANT_QR_SRC?.trim() || null,
  },
} as const;
