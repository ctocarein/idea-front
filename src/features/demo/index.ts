/**
 * Feature demo — données de test du parcours V2 (barrel, sans dépendance serveur).
 * Le côté serveur (cookie d'étape, chargement du projet) est dans `@/features/demo/api`.
 */
export * from "./types";
export {
  MOMENTS,
  isMoment,
  isSprintId,
  scoreOf,
  sprintState,
  momentAfterClosing,
  momentAfterOpening,
  reached,
  sprintToOpen,
  paymentMode,
  type SprintState,
  type PaymentMode,
} from "./logic";
