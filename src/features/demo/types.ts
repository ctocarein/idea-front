/**
 * Modèle provisoire du parcours V2, en attendant les endpoints du back (spec backend V2).
 * Les écrans lisent ces formes à travers l'`api.ts` de leur feature : quand le back
 * existera, ces types seront remplacés par ceux générés depuis l'OpenAPI (schema.d.ts),
 * et ce feature `demo` disparaîtra.
 *
 * Les textes métier (le projet, les hypothèses, les messages) sont des DONNÉES : ils
 * viennent du porteur ou du back, pas des fichiers de traduction.
 */

export type DimensionKey =
  | "d1" | "d2" | "d3" | "d4" | "d5" | "d6"
  | "d7" | "d8" | "d9" | "d10" | "d11" | "d12";

/** Note /10 par dimension (grille radar-v2.1.0, 12 dimensions). */
export type Axes = Record<DimensionKey, number>;

/**
 * Étape de l'histoire de démonstration. Chaque action clé du porteur la fait avancer,
 * comme le ferait le back : `c0` avant abonnement, `s1` sprint 1 en cours, `v1` verdict
 * du sprint 1 prêt, `s2` sprint 2 en cours, `v2` verdict du sprint 2 prêt, `s3` rétention.
 */
export type Moment = "c0" | "s1" | "v1" | "s2" | "v2" | "s3";

export type SprintId = "s1" | "s2" | "s3";
export type Track = "adoption" | "feasibility";
export type ProofLevel = 1 | 2 | 3 | 4 | 5;
export type Clarity = "clear" | "partial" | "unknown";
export type AdoptionQuestion =
  | "first_adopter" | "trigger" | "channel" | "trust" | "friction" | "loop";

/** Clé d'icône : la donnée nomme l'idée, le composant choisit le dessin. */
export type IconKey =
  | "box" | "calendar" | "building" | "plate" | "cash" | "clock"
  | "store" | "truck" | "receipt" | "photo" | "quote" | "file";

export interface Hypothesis {
  /** H1, H2… */
  code: string;
  track: Track;
  statement: string;
}

export interface Metric {
  label: string;
  target: number;
}

export interface Comprehension {
  transcript: string;
  problem: string;
  audience: string;
  solution: string;
  /** Ce que l'IA propose et que le porteur confirme (famille de secteur, profil). */
  proposals: string[];
  /** « Sur tes mots » (déclaratif) et « sur tes preuves » (plafonné). */
  radar: { words: Axes; proofs: Axes };
  tier: string;
  /** Dimensions plafonnées tant qu'aucune preuve ne les soutient. */
  capped: DimensionKey[];
  scoreWhy: string;
  ladder: { current: ProofLevel; required: ProofLevel; stakeLabel: string };
  findingTitle: string;
  /** Phrase du constat ; `emphasis` est le mot appuyé (« paient »). */
  finding: { text: string; emphasis: string };
  findingWhy: string;
  questions: { key: AdoptionQuestion; clarity: Clarity }[];
  /** La question la plus risquée, mise en avant. */
  highlight: AdoptionQuestion;
  urgentQuestion: string;
  firstTest: {
    hypothesis: Hypothesis;
    risk: "high" | "medium";
    tiles: { value: string; label: string; icon: IconKey }[];
  };
  nextHypotheses: { code: string; label: string }[];
  fiche: { tagline: string; message: string };
}

export interface Evidence {
  label: string;
  kind: "receipt" | "photo" | "quote" | "file";
  date: string;
}

export interface ThreadMessage {
  day?: string;
  mine: boolean;
  text: string;
  time: string;
  /** Message d'Ideaxion qui porte un bouton. */
  action?: "add_proof" | "open_verdict" | "rehearse" | "resend_payment";
}

export interface ConfirmedVerdict {
  outcome: "confirmed";
  headline: string;
  results: { value: number; label: string; target: number }[];
  cashFcfa: number;
  proofLevel: ProofLevel;
  changes: { label: string; from: number; to: number }[];
  score: { from: number; to: number; tier: string };
  nextQuestion: string;
}

export interface InfirmedVerdict {
  outcome: "infirmed";
  headline: string;
  quotes: { value: number; label: string; note: string; tone: "danger" | "warn" }[];
  lossAvoidedFcfa: number;
  /** « par an, sans bâtiment construit. » */
  lossNote: string;
  /** Unité des options (« marge par bande »). */
  optionsUnit: string;
  /** Titre de l'écran des options (« Les deux ensemble : +427 000 FCFA. »). */
  optionsTitle: string;
  options: { label: string; gainFcfa: number; recommended?: boolean }[];
  condition: string;
  /** Libellé de l'action qui lance le test suivant (« Tester 3 200 FCFA »). */
  nextTestLabel: string;
  /** Dimension dont le plafond se lève avec ces options. */
  liftsCap: DimensionKey;
}

export interface Sprint {
  id: SprintId;
  number: number;
  hypothesis: Hypothesis;
  title: string;
  method: string;
  duration: { unit: "day" | "week"; total: number };
  main: Metric;
  secondary: Metric[];
  /** Où en est le sprint quand il est en cours. */
  progress: { elapsed: number; main: number; secondary: number[] };
  /** Résultat à la clôture (absent tant que le sprint court). */
  final?: { main: number; secondary: number[] };
  weeklyFocus: string;
  objectionId?: string;
  evidence: Evidence[];
  thread: ThreadMessage[];
  /** Absent tant que le sprint n'a pas été clôturé dans l'histoire. */
  verdict?: ConfirmedVerdict | InfirmedVerdict;
  /** Sprint suivant ouvert depuis le verdict. */
  next?: SprintId;
}

export interface Objection {
  id: string;
  rank: number;
  theme: string;
  quote: string;
  lastAttempt: { answer: string; feedback: string };
  tipsTitle: string;
  tips: { icon: IconKey; text: string }[];
}

/** Simulateur « bande de poulets de chair » : la marge d'une bande et sur un an. */
export interface PoultrySimulator {
  kind: "poultry_batch";
  birds: number;
  batchesPerYear: number;
  feedKgPrice: number;
  costs: { key: "feed" | "chicks" | "running" | "capex"; label: string; fcfa: number }[];
  feedHikes: number[];
  prices: number[];
  mortalities: number[];
  defaults: { feedHike: number; price: number; mortality: number };
}

export type StageState = "done" | "now" | "next" | "infirmed";

export interface CycleStage {
  label: string;
  state: StageState;
  /** Étape prouvée ET vérifiée par un certificateur humain. */
  certified?: boolean;
  note?: string;
}

export type CellState = "ok" | "first" | "none" | "empty";

export interface Snapshot {
  /** L'espace d'action est ouvert (le sprint 1 a été lancé). */
  subscribed: boolean;
  currentSprint: SprintId | null;
  /** Sprint dont le verdict attend d'être lu. */
  pendingVerdict?: SprintId;
  closed: SprintId[];
  customers: {
    stage: string;
    weeks: number;
    rows: { code: string; cells: CellState[] }[];
    referrals: number;
    highlight?: string;
  };
  cycle: {
    adoption: CycleStage[];
    feasibility: CycleStage[];
    gate: { label: string; text: string };
  };
  radar: {
    proofs: Axes;
    words: Axes;
    start: Axes;
    tier: string;
    caps: { dimension: DimensionKey; cap: number }[];
  };
  certificate: null | {
    level: ProofLevel;
    signedBy: string;
    signedOn: string;
    proofs: { label: string; done: boolean }[];
    views: number;
  };
  thread: ThreadMessage[];
}

export interface Scenario {
  id: string;
  shareToken: string;
  project: {
    title: string;
    subtitle: string;
    /** Montant à engager pour construire (porte du cycle). */
    buildLabel: string;
    /** Qui sont les clients, au pluriel avec article (« des maquis »). */
    customersLabel: string;
    /** Le client, au singulier avec article (« le maquis »). */
    customerLabel: string;
    /** Le nom des clients, seul (« maquis »), sous un nombre. */
    customersNoun: string;
    /** Le porteur, tel que l'équipe le voit (« M. Yao »). */
    owner: string;
  };
  /**
   * L'offre : un prix par sprint, ou un mois qui inclut les sprints de plusieurs projets.
   * Toujours payé à l'ouverture d'un sprint, jamais pendant. Le sprint 1 du premier
   * projet d'un porteur est offert.
   */
  offer: { sprintPriceFcfa: number; firstSprintFree: boolean; month: MonthOffer };
  comprehension: Comprehension;
  sprints: Record<SprintId, Sprint>;
  objections: Objection[];
  simulator: PoultrySimulator;
  moments: Record<Moment, Snapshot>;
}

// ---------------------------------------------------------------------------- paiement

/**
 * Paiement d'un sprint, par Wave et sans API pour l'instant : le porteur paie le QR
 * marchand d'Ideaxion, joint la capture et soumet ; l'équipe valide à la main.
 * Le sprint s'ouvre dès la soumission (`pending`) ; refusé, le porteur renvoie une
 * capture sous 48 h, sinon le sprint se met en pause.
 */
export type PaymentStatus = "pending" | "validated" | "refused";
/** Payer le sprint qu'on ouvre, ou le mois (les sprints suivants sont inclus). */
export type PaymentPlan = "sprint" | "month";

/** La formule au mois : un prix, pour un nombre de projets et de sprints par projet. */
export interface MonthOffer {
  priceFcfa: number;
  /** Projets couverts au plus. */
  projects: number;
  /** Sprints inclus au plus, par projet. */
  sprintsPerProject: number;
  /** Durée, à compter du premier envoi de la capture. */
  days: number;
}

/** Un sprint ouvert avec la formule au mois. */
export interface CoveredSprint {
  projectId: string;
  sprintId: SprintId;
}
export type RefusalReason = "amount" | "unreadable" | "not_found";

export interface SprintPayment {
  /** `<projet>_<sprint>` */
  id: string;
  projectId: string;
  projectTitle: string;
  owner: string;
  /** Le sprint dont l'ouverture a demandé ce paiement. */
  sprintId: SprintId;
  sprintNumber: number;
  plan: PaymentPlan;
  amountFcfa: number;
  /** Numéro Wave qui a payé (chiffres seuls). */
  payerPhone: string;
  fileName: string;
  /** La capture est consultable par l'équipe. */
  hasCapture: boolean;
  /** Dates ISO. */
  submittedAt: string;
  status: PaymentStatus;
  reason?: RefusalReason;
  decidedAt?: string;
  /** Formule au mois : fin de la période (date ISO), et les sprints qu'elle a ouverts. */
  periodEnd?: string;
  covers?: CoveredSprint[];
}
