/**
 * Feature diagnostics — ce qui reste de l'ancien diagnostic (barrel) : la liste des
 * secteurs, encore lue par les projets et l'admin. Le récit du porteur passe désormais
 * par « Comprendre » (`@/features/comprehension`).
 */
export {
  SECTOR_KEYS,
  SECTOR_LABELS,
  SECTOR_HINTS,
  isSectorKey,
  sectorLabel,
  type SectorKey,
} from "./data/sectors";
