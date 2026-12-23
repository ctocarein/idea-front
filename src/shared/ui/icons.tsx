import {
  Banknote,
  Building2,
  Calendar,
  Camera,
  Clock,
  FileText,
  MessageSquareQuote,
  Package,
  Receipt,
  Store,
  Truck,
  Utensils,
  type LucideIcon,
} from "lucide-react";

/**
 * Registre d'icônes nommées : une donnée (sérialisable) nomme une idée, l'interface
 * choisit le dessin. Sans métier : on y ajoute une clé quand un écran en a besoin.
 */
export const NAMED_ICONS = {
  box: Package,
  calendar: Calendar,
  building: Building2,
  plate: Utensils,
  cash: Banknote,
  clock: Clock,
  store: Store,
  truck: Truck,
  receipt: Receipt,
  photo: Camera,
  quote: MessageSquareQuote,
  file: FileText,
} satisfies Record<string, LucideIcon>;

export type NamedIcon = keyof typeof NAMED_ICONS;

export function NamedIconView({ name, className }: { name: NamedIcon; className?: string }) {
  const Icon = NAMED_ICONS[name];
  return <Icon className={className} aria-hidden />;
}
