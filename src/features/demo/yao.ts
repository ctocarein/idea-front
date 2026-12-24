import { PILOT_MONTH, PILOT_SPRINT_PRICE_FCFA } from "./payments";
import type { Axes, CellState, CycleStage, Scenario, Snapshot, Sprint } from "./types";

/**
 * Scénario de référence « Ferme avicole de M. Yao » (cas d'acceptation n° 2 de la V2),
 * repris du canevas validé en version allégée. Chiffres de simulation, cohérents entre
 * eux : 2 000 poulets par bande, 6 bandes par an, aliment à 375 FCFA le kilo.
 */

const NB = "\u00a0";

function axes(values: [number, number, number, number, number, number, number, number, number, number, number, number]): Axes {
  const [d1, d2, d3, d4, d5, d6, d7, d8, d9, d10, d11, d12] = values;
  return { d1, d2, d3, d4, d5, d6, d7, d8, d9, d10, d11, d12 };
}

// Radar : « sur tes mots » (déclaratif) et « avec preuves » (plafonné par le niveau de preuve).
const START_WORDS = axes([7, 7, 6, 8, 4, 7, 4, 5, 6, 7, 3, 4]); // 57
const START_PROOFS = axes([7, 7, 6, 5, 4, 5, 3, 5, 5, 7, 3, 4]); // 51
const AFTER_S1_WORDS = axes([8, 7, 7, 8, 5, 7, 7, 5, 7, 7, 5, 5]); // 65
const AFTER_S1_PROOFS = axes([8, 7, 7, 8, 5, 5, 7, 5, 7, 7, 5, 5]); // 63
const AFTER_S2_PROOFS = axes([8, 7, 7, 8, 5, 4, 7, 5, 7, 7, 5, 5]); // 63 (D6 plafonné à 4)

const s1: Sprint = {
  id: "s1",
  number: 1,
  hypothesis: {
    code: "H1",
    track: "adoption",
    statement: `Des maquis paient 3${NB}000 FCFA le poulet, et rachètent.`,
  },
  title: "Revends avant de construire.",
  method: `100 poulets achetés 2${NB}500 FCFA à ton ancien employeur, revendus aux maquis.`,
  duration: { unit: "day", total: 10 },
  main: { label: "poulets vendus", target: 80 },
  secondary: [
    { label: "maquis payeurs", target: 3 },
    { label: "rachats", target: 2 },
  ],
  progress: { elapsed: 7, main: 64, secondary: [3, 1] },
  final: { main: 92, secondary: [4, 3] },
  weeklyFocus: "Livre 2 nouveaux maquis à Yopougon.",
  objectionId: "congele",
  evidence: [
    { label: "Reçu Wave · Tantie Odette · 15 poulets", kind: "receipt", date: "Jeudi" },
    { label: "Photo de la livraison · Yopougon", kind: "photo", date: "Mercredi" },
    { label: "Message vocal · gérant M-02", kind: "quote", date: "Mardi" },
  ],
  thread: [
    { day: "Mardi", mine: false, text: "Bonjour Yao. 64 poulets sur 80\u00a0: il manque 16 poulets et 1 rachat.", time: "08:02" },
    { mine: true, text: "Je bloque. Tantie Odette dit que le congelé est moins cher.", time: "08:40" },
    {
      mine: false,
      text: `C'est l'objection n°${NB}1 des maquis. Entraîne-toi 2 minutes avant d'y aller.`,
      time: "08:41",
      action: "rehearse",
    },
    { day: "Jeudi", mine: true, text: "C'est fait\u00a0! Elle a pris 15 poulets, payés par Wave.", time: "18:40" },
    { mine: false, text: "Dépose le reçu\u00a0: sans preuve, ça reste une parole.", time: "18:41", action: "add_proof" },
  ],
  verdict: {
    outcome: "confirmed",
    headline: "Tu as tes premiers acheteurs.",
    results: [
      { value: 92, label: "poulets", target: 80 },
      { value: 4, label: "maquis", target: 3 },
      { value: 3, label: "rachats", target: 2 },
    ],
    cashFcfa: 276_000,
    proofLevel: 5,
    changes: [
      { label: "D4 Marché", from: 5, to: 8 },
      { label: "D7 Traction", from: 3, to: 7 },
    ],
    score: { from: 51, to: 63, tier: "Projet pré-viable" },
    nextQuestion: "Ta marge tient-elle si l'aliment monte\u00a0?",
  },
  next: "s2",
};

const s2: Sprint = {
  id: "s2",
  number: 2,
  hypothesis: {
    code: "H2",
    track: "feasibility",
    statement: "L'aliment reste à 375 FCFA le kilo pendant 6 mois.",
  },
  title: "Vérifie le prix de l'aliment, par écrit.",
  method: "Demande un devis à 2 fournisseurs, avec un prix fixe sur 6 mois.",
  duration: { unit: "day", total: 7 },
  main: { label: "devis écrits", target: 2 },
  secondary: [{ label: "à 375 FCFA ou moins", target: 1 }],
  progress: { elapsed: 4, main: 1, secondary: [0] },
  final: { main: 2, secondary: [0] },
  weeklyFocus: "Obtiens 2 devis d'aliment, par écrit.",
  evidence: [{ label: "Devis fournisseur A · 405 FCFA le kilo", kind: "file", date: "Mardi" }],
  thread: [
    {
      day: "Lundi",
      mine: false,
      text: "Sprint 2\u00a0: obtiens 2 devis d'aliment, avec un prix fixe sur 6 mois.",
      time: "08:00",
    },
    { mine: true, text: "Le fournisseur A dit 405 FCFA le kilo dès février.", time: "11:20" },
    { mine: false, text: "Demande-le par écrit, et appelle le fournisseur B.", time: "11:21", action: "add_proof" },
  ],
  verdict: {
    outcome: "infirmed",
    headline: "Tu viens d'éviter une perte.",
    quotes: [
      { value: 405, label: "FCFA le kg", note: "A · dès février", tone: "danger" },
      { value: 390, label: "FCFA le kg", note: "B · fixe 6 mois", tone: "warn" },
    ],
    lossAvoidedFcfa: 438_000,
    lossNote: "par an, sans bâtiment construit.",
    optionsUnit: "marge par bande",
    optionsTitle: `Les deux ensemble\u00a0: +427${NB}000 FCFA.`,
    options: [
      { label: "Signer l'aliment à 390 FCFA", gainFcfa: 47_000 },
      { label: `Vendre 3${NB}200 FCFA le poulet`, gainFcfa: 307_000 },
      { label: "Les deux", gainFcfa: 427_000, recommended: true },
    ],
    condition: `Avant de construire\u00a0: un contrat d'aliment signé, et 3${NB}200 FCFA acceptés par tes maquis.`,
    nextTestLabel: `Tester 3${NB}200 FCFA`,
    liftsCap: "d6",
  },
  next: "s3",
};

const s3: Sprint = {
  id: "s3",
  number: 3,
  hypothesis: {
    code: "H5",
    track: "adoption",
    statement: `Les maquis gardent leurs commandes à 3${NB}200 FCFA.`,
  },
  title: "Teste le nouveau prix.",
  method: `Propose 3${NB}200 FCFA à tes 4 maquis, pendant 4 semaines.`,
  duration: { unit: "week", total: 4 },
  main: { label: `maquis à 3${NB}200 FCFA`, target: 3 },
  secondary: [
    { label: "rachats cette semaine", target: 3 },
    { label: "recommandation", target: 1 },
  ],
  progress: { elapsed: 2, main: 1, secondary: [3, 1] },
  weeklyFocus: `Fais accepter 3${NB}200 FCFA à M-02 et M-03.`,
  objectionId: "nouveau-prix",
  evidence: [{ label: `Reçu Wave · M-01 · 3${NB}200 FCFA le poulet`, kind: "receipt", date: "Lundi" }],
  thread: [
    {
      day: "Lundi",
      mine: false,
      text: `Semaine 2\u00a0: M-01 a accepté 3${NB}200 FCFA. Restent M-02 et M-03.`,
      time: "08:00",
    },
    { mine: true, text: "M-02 hésite. Il dit que c'est plus cher qu'avant.", time: "17:05" },
    {
      mine: false,
      text: `C'est l'objection n°${NB}2. Entraîne-toi 2 minutes avant de le revoir.`,
      time: "17:06",
      action: "rehearse",
    },
  ],
};

// ---------------------------------------------------------------- cycle
const PROBLEM: CycleStage = { label: "Problème réel", state: "done" };
const GROWTH: CycleStage = { label: "Croissance", state: "next", note: `1${NB}900 poulets par bande` };
const LOYALTY: CycleStage = { label: "Fidélisation", state: "next", note: `Restent-ils à 3${NB}200 FCFA\u00a0?` };
const MORTALITY: CycleStage = { label: "Mortalité", state: "next", note: "Sous 5 % par bande" };
const LAND: CycleStage = { label: "Terrain et permis", state: "next" };
const GATE_LABEL = "Pour construire ta ferme · 8 M";
const GATE_3 = "Encore 3 preuves\u00a0: l'aliment, la rétention, la mortalité.";

type Row = { code: string; cells: CellState[] };

const ROWS_AFTER_S1: Row[] = [
  { code: "M-01", cells: ["ok", "ok"] },
  { code: "M-02", cells: ["ok", "ok"] },
  { code: "M-03", cells: ["ok", "ok"] },
  { code: "M-04", cells: ["none", "first"] },
];

/** Complète chaque ligne de semaines vides jusqu'à `weeks`. */
function rows(list: Row[], weeks: number): Row[] {
  return list.map((row) => ({
    code: row.code,
    cells: Array.from({ length: weeks }, (_, i) => row.cells[i] ?? "empty"),
  }));
}

const CERTIFICATE: Snapshot["certificate"] = {
  level: 5,
  // Le nom du certificateur et la date viendront du back (certification humaine).
  signedBy: "[CERTIFICATEUR]",
  signedOn: "[DATE]",
  proofs: [
    { label: "Premiers clients · niveau 5", done: true },
    { label: "Problème réel · niveau 3", done: true },
    { label: "Pas encore\u00a0: aliment, mortalité, rétention", done: false },
  ],
  views: 3,
};

const RADAR_START: Snapshot["radar"] = {
  proofs: START_PROOFS,
  words: START_WORDS,
  start: START_PROOFS,
  tier: "Projet prometteur",
  caps: [
    { dimension: "d4", cap: 5 },
    { dimension: "d6", cap: 5 },
    { dimension: "d7", cap: 3 },
    { dimension: "d9", cap: 5 },
  ],
};
const RADAR_AFTER_S1: Snapshot["radar"] = {
  proofs: AFTER_S1_PROOFS,
  words: AFTER_S1_WORDS,
  start: START_PROOFS,
  tier: "Projet pré-viable",
  caps: [{ dimension: "d6", cap: 5 }],
};
const RADAR_AFTER_S2: Snapshot["radar"] = {
  ...RADAR_AFTER_S1,
  proofs: AFTER_S2_PROOFS,
  caps: [{ dimension: "d6", cap: 4 }],
};

const S1_SNAPSHOT: Snapshot = {
  subscribed: true,
  currentSprint: "s1",
  closed: [],
  customers: {
    stage: "Premiers clients · sprint 1",
    weeks: 2,
    rows: rows(
      [
        { code: "M-01", cells: ["ok", "ok"] },
        { code: "M-02", cells: ["ok"] },
        { code: "M-03", cells: ["ok"] },
      ],
      2,
    ),
    referrals: 0,
  },
  cycle: {
    adoption: [
      PROBLEM,
      { label: "Premiers clients", state: "now", note: "Sprint 1 · jour 7 sur 10" },
      { label: "Rétention", state: "next" },
      LOYALTY,
      GROWTH,
    ],
    feasibility: [
      { label: "Prix de l'aliment", state: "next", note: "Après les premiers clients" },
      MORTALITY,
      LAND,
    ],
    gate: {
      label: GATE_LABEL,
      text: "Encore 4 preuves\u00a0: tes premiers clients, l'aliment, la rétention, la mortalité.",
    },
  },
  radar: RADAR_START,
  certificate: null,
  thread: s1.thread,
};

const AFTER_S1_CUSTOMERS: Snapshot["customers"] = {
  stage: "Premiers clients · sprint 1 terminé",
  weeks: 2,
  rows: rows(ROWS_AFTER_S1, 2),
  referrals: 1,
};

const V1_SNAPSHOT: Snapshot = {
  subscribed: true,
  currentSprint: null,
  pendingVerdict: "s1",
  closed: ["s1"],
  customers: AFTER_S1_CUSTOMERS,
  cycle: {
    adoption: [
      PROBLEM,
      { label: "Premiers clients", state: "done", note: "En attente du certificateur" },
      { label: "Rétention", state: "next", note: "Après le test de l'aliment" },
      LOYALTY,
      GROWTH,
    ],
    feasibility: [{ label: "Prix de l'aliment", state: "next", note: "Sprint 2" }, MORTALITY, LAND],
    gate: { label: GATE_LABEL, text: GATE_3 },
  },
  radar: RADAR_AFTER_S1,
  certificate: null,
  thread: [
    ...s1.thread,
    {
      day: "Vendredi",
      mine: false,
      text: "Sprint terminé\u00a0: 92 poulets vendus, 4 maquis payeurs. Ton verdict est prêt.",
      time: "18:00",
      action: "open_verdict",
    },
  ],
};

const S2_SNAPSHOT: Snapshot = {
  ...V1_SNAPSHOT,
  currentSprint: "s2",
  pendingVerdict: undefined,
  cycle: {
    ...V1_SNAPSHOT.cycle,
    feasibility: [{ label: "Prix de l'aliment", state: "now", note: "Sprint 2 · 1 devis sur 2" }, MORTALITY, LAND],
  },
  thread: s2.thread,
};

const ADOPTION_CERTIFIED: CycleStage = { label: "Premiers clients", state: "done", certified: true };
const FEED_INFIRMED: CycleStage = {
  label: "Prix de l'aliment",
  state: "infirmed",
  note: "Contrat à 390 FCFA à signer",
};

const V2_SNAPSHOT: Snapshot = {
  subscribed: true,
  currentSprint: null,
  pendingVerdict: "s2",
  closed: ["s1", "s2"],
  customers: AFTER_S1_CUSTOMERS,
  cycle: {
    adoption: [PROBLEM, ADOPTION_CERTIFIED, { label: "Rétention", state: "next" }, LOYALTY, GROWTH],
    feasibility: [FEED_INFIRMED, MORTALITY, LAND],
    gate: { label: GATE_LABEL, text: GATE_3 },
  },
  radar: RADAR_AFTER_S2,
  certificate: CERTIFICATE,
  thread: [
    ...s2.thread,
    {
      day: "Jeudi",
      mine: false,
      text: "Les 2 devis sont là. Ton verdict est prêt.",
      time: "09:30",
      action: "open_verdict",
    },
  ],
};

const S3_SNAPSHOT: Snapshot = {
  subscribed: true,
  currentSprint: "s3",
  closed: ["s1", "s2"],
  customers: {
    stage: "Rétention · semaine 2 sur 4",
    weeks: 4,
    rows: rows(ROWS_AFTER_S1, 4),
    referrals: 1,
    highlight: `M-01 a accepté le nouveau prix\u00a0: 3${NB}200 FCFA.`,
  },
  cycle: {
    adoption: [
      PROBLEM,
      ADOPTION_CERTIFIED,
      { label: "Rétention", state: "now", note: "Semaine 2 sur 4" },
      LOYALTY,
      GROWTH,
    ],
    feasibility: [FEED_INFIRMED, MORTALITY, LAND],
    gate: { label: GATE_LABEL, text: GATE_3 },
  },
  radar: RADAR_AFTER_S2,
  certificate: CERTIFICATE,
  thread: s3.thread,
};

const C0_SNAPSHOT: Snapshot = {
  ...S1_SNAPSHOT,
  subscribed: false,
  currentSprint: null,
  customers: { stage: "", weeks: 0, rows: [], referrals: 0 },
  thread: [],
};

export const YAO: Scenario = {
  id: "demo-yao",
  shareToken: "demo-yao",
  project: {
    title: "Ferme avicole Yao",
    subtitle: "Poulets de chair · Bingerville",
    buildLabel: "8 M",
    customersLabel: "des maquis",
    customerLabel: "le maquis",
    customersNoun: "maquis",
    owner: "M. Yao",
  },
  // Premier projet de M. Yao : son sprint 1 est offert.
  offer: { sprintPriceFcfa: PILOT_SPRINT_PRICE_FCFA, firstSprintFree: true, month: PILOT_MONTH },
  comprehension: {
    transcript: `… chef d'équipe dans une ferme à Azaguié. Je veux ma propre ferme\u00a0: 2${NB}000 poulets de chair toutes les 7 semaines. Il me faut 15 millions.`,
    problem: "Les maquis manquent de poulet le week-end.",
    audience: "Les gérants de maquis",
    solution: "Une ferme qui livre les maquis chaque semaine.",
    proposals: ["Agriculture & élevage", "Salarié qui se lance"],
    radar: { words: START_WORDS, proofs: START_PROOFS },
    tier: "Projet prometteur",
    capped: ["d4", "d6", "d7", "d9"],
    scoreWhy:
      "Tes mots décrivent un marché et des clients. Tant qu'aucun maquis n'a payé, ces dimensions restent plafonnées\u00a0: c'est la preuve qui fait monter le score, pas la description.",
    ladder: { current: 2, required: 4, stakeLabel: "15 M" },
    findingTitle: `3 «\u00a0oui\u00a0» ne font pas 3${NB}clients.`,
    finding: { text: "Pour 15 M, il faut des maquis qui paient, pas des promesses.", emphasis: "paient" },
    findingWhy:
      "Un «\u00a0oui\u00a0» est une intention\u00a0: niveau 2 sur 5. Pour engager 15 millions, il faut un engagement, niveau 4\u00a0: une commande payée, un acompte ou un contrat.",
    questions: [
      { key: "first_adopter", clarity: "partial" },
      { key: "trigger", clarity: "clear" },
      { key: "channel", clarity: "partial" },
      { key: "trust", clarity: "unknown" },
      { key: "friction", clarity: "unknown" },
      { key: "loop", clarity: "partial" },
    ],
    highlight: "friction",
    urgentQuestion: "Les maquis paient-ils comptant, ou à crédit\u00a0?",
    firstTest: {
      hypothesis: s1.hypothesis,
      risk: "high",
      tiles: [
        { value: "100", label: "poulets", icon: "box" },
        { value: "10", label: "jours", icon: "calendar" },
        { value: "0", label: "bâtiment", icon: "building" },
      ],
    },
    nextHypotheses: [
      { code: "H2", label: "Aliment" },
      { code: "H3", label: "Mortalité" },
      { code: "H4", label: "Congelé" },
    ],
    fiche: {
      tagline: "Du poulet local, livré aux maquis chaque semaine.",
      message: "Voilà mon projet, bien expliqué.",
    },
  },
  sprints: { s1, s2, s3 },
  objections: [
    {
      id: "congele",
      rank: 1,
      theme: "prix",
      quote: "Le congelé est moins cher.",
      lastAttempt: {
        answer:
          "Tantie, ton client ne mange pas un prix au kilo\u00a0: il mange un poulet braisé. Prends 10 poulets vendredi, tu paies à la livraison.",
        feedback: "Bonne réponse\u00a0: tu parles du plat, et tu proposes un essai.",
      },
      tipsTitle: "Compare au plat, pas au kilo.",
      tips: [
        { icon: "plate", text: "Le client paie le goût d'un poulet braisé" },
        { icon: "cash", text: "Un essai\u00a0: 10 poulets, payés à la livraison" },
        { icon: "clock", text: `Livré chaque vendredi avant 10${NB}h` },
      ],
    },
    {
      id: "nouveau-prix",
      rank: 2,
      theme: "nouveau prix",
      quote: "3 200, c'est plus cher qu'avant.",
      lastAttempt: {
        answer:
          "Oui, 200 de plus. Mais tu n'as plus de rupture le week-end\u00a0: je livre chaque vendredi, même quand le marché manque.",
        feedback: "Bonne réponse\u00a0: tu parles de ce qu'il gagne, pas de ce qu'il paie.",
      },
      tipsTitle: "Parle de la rupture évitée.",
      tips: [
        { icon: "store", text: "Un week-end sans poulet coûte plus que 200 FCFA" },
        { icon: "clock", text: "Livré chaque vendredi, même quand le marché manque" },
        { icon: "cash", text: "L'ancien prix une semaine encore, pour essayer" },
      ],
    },
  ],
  simulator: {
    kind: "poultry_batch",
    birds: 2000,
    batchesPerYear: 6,
    feedKgPrice: 375,
    costs: [
      { key: "feed", label: "Aliment", fcfa: 3_000_000 },
      { key: "chicks", label: "Poussins", fcfa: 1_100_000 },
      { key: "running", label: "Vaccins, eau, gaz, main-d'œuvre", fcfa: 800_000 },
      { key: "capex", label: "Bâtiment et matériel, amortis", fcfa: 633_000 },
    ],
    feedHikes: [-5, 0, 5, 10, 15],
    prices: [2800, 3000, 3200],
    mortalities: [3, 5, 8],
    defaults: { feedHike: 0, price: 3000, mortality: 5 },
  },
  moments: {
    c0: C0_SNAPSHOT,
    s1: S1_SNAPSHOT,
    v1: V1_SNAPSHOT,
    s2: S2_SNAPSHOT,
    v2: V2_SNAPSHOT,
    s3: S3_SNAPSHOT,
  },
};
