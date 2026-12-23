/**
 * Routes centralisées (ARCHITECTURE_FRONTEND.md §3, §5).
 * Source unique des chemins — on ne code jamais une URL en dur dans un composant.
 */
/**
 * Ancre de la fiche d'une dimension dans le bilan (`d4` → `dimension-d4`). Source unique :
 * la fiche la pose en `id`, les liens et les actions du bilan y renvoient.
 */
export function dimensionAnchor(dimension: string): string {
  return `dimension-${dimension}`;
}

export const routes = {
  // Public
  home: "/",
  startups: "/startups",
  /** Face institutionnelle publique (concours, incubateurs, ONG, écoles). */
  institutions: "/institutions",
  financeurs: "/financeurs",
  diagnostic: "/diagnostic",
  blog: "/blog",
  contact: "/contact",
  legal: (doc: string) => `/legal/${doc}`,

  // Auth
  login: "/login",
  register: "/register",
  onboarding: "/onboarding",
  verifyEmail: "/verify-email",
  forbidden: "/403",

  // Espace porteur (dashboard)
  dashboard: "/dashboard",
  /** Relecture des 12 dimensions — rend au porteur le projet que l'IA a rédigé. */
  ajuster: "/dashboard/ajuster",
  readiness: "/dashboard/readiness",
  opportunities: "/dashboard/opportunites",
  project: (id: string) => `/dashboard/projects/${id}`,
  bilan: (id: string) => `/dashboard/bilan/${id}`,
  /** Fiche d'une dimension dans le bilan, là où le porteur apporte une précision. */
  bilanDimension: (id: string, dimension: string) => `/dashboard/bilan/${id}#${dimensionAnchor(dimension)}`,
  profile: "/dashboard/profile",
  shares: "/dashboard/shares",

  // Back-office admin
  admin: "/admin",
  adminProjects: "/admin/projects",
  adminProject: (id: string) => `/admin/projects/${id}`,
  adminOpportunities: "/admin/opportunities",
  adminScoringGrid: "/admin/scoring-grid",
  adminAuditLogs: "/admin/audit-logs",
  adminJobs: "/admin/jobs",
  adminLearningDashboard: "/admin/learning-dashboard",
} as const;

/** Catalogue interne du design system (hors production). */
export const internalRoutes = {
  catalogue: "/catalogue",
} as const;
