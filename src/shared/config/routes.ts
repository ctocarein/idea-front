/**
 * Routes centralisées (ARCHITECTURE_FRONTEND.md §3, §5).
 * Source unique des chemins — on ne code jamais une URL en dur dans un composant.
 */
function projectBase(id: string): string {
  return `/dashboard/projects/${id}`;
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
  opportunities: "/dashboard/opportunites",
  project: (id: string) => projectBase(id),
  profile: "/dashboard/profile",
  shares: "/dashboard/shares",

  /**
   * Parcours V2 d'un projet : Comprendre (gratuit), puis l'espace d'action, payé au
   * sprint ou au mois (le sprint 1 du premier projet est offert).
   * Fiche publique partagée : `sharedFiche`.
   */
  parcours: {
    understood: (id: string) => `${projectBase(id)}/comprendre/projet`,
    startScore: (id: string) => `${projectBase(id)}/comprendre/score`,
    finding: (id: string) => `${projectBase(id)}/comprendre/adoption`,
    unknowns: (id: string) => `${projectBase(id)}/comprendre/inconnues`,
    firstTest: (id: string) => `${projectBase(id)}/comprendre/premier-test`,
    fiche: (id: string) => `${projectBase(id)}/comprendre/fiche`,
    start: (id: string) => `${projectBase(id)}/demarrer`,
    week: (id: string) => `${projectBase(id)}/semaine`,
    followUp: (id: string) => `${projectBase(id)}/suivi`,
    simulator: (id: string) => `${projectBase(id)}/repeter`,
    objection: (id: string, objectionId: string) => `${projectBase(id)}/repeter/objections/${objectionId}`,
    objectionTips: (id: string, objectionId: string) =>
      `${projectBase(id)}/repeter/objections/${objectionId}/conseils`,
    sprint: (id: string, sprintId: string) => `${projectBase(id)}/sprints/${sprintId}`,
    /** Ouvrir un sprint : payer par Wave, ou l'ouvrir s'il est inclus dans le mois. `then` : l'écran d'arrivée. */
    pay: (id: string, sprintId: string, then: "sprint" | "customers" = "sprint") =>
      `${projectBase(id)}/sprints/${sprintId}/paiement${then === "customers" ? "?apres=clients" : ""}`,
    verdict: (id: string, sprintId: string) => `${projectBase(id)}/sprints/${sprintId}/verdict`,
    verdictNext: (id: string, sprintId: string) => `${projectBase(id)}/sprints/${sprintId}/verdict/suite`,
    customers: (id: string) => `${projectBase(id)}/clients`,
    cycle: (id: string) => `${projectBase(id)}/cycle`,
    radar: (id: string) => `${projectBase(id)}/radar`,
    certificate: (id: string) => `${projectBase(id)}/certificat`,
  },
  sharedFiche: (token: string) => `/shared/${token}`,

  // Back-office admin
  admin: "/admin",
  adminProjects: "/admin/projects",
  adminProject: (id: string) => `/admin/projects/${id}`,
  adminPayments: "/admin/paiements",
  /** Capture d'un paiement soumis (réservée à l'équipe). */
  adminPaymentCapture: (paymentId: string) => `/api/demo/captures/${paymentId}`,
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
