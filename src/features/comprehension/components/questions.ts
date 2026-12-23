import { MessageCircle, Octagon, Repeat, Shield, User, Zap, type LucideIcon } from "lucide-react";

import type { BadgeTone } from "@/shared/ui";
import type { AdoptionQuestion, Clarity } from "@/features/demo";

/** Les six questions d'adoption et leur dessin. */
export const QUESTION_ICONS: Record<AdoptionQuestion, LucideIcon> = {
  first_adopter: User,
  trigger: Zap,
  channel: MessageCircle,
  trust: Shield,
  friction: Octagon,
  loop: Repeat,
};

export const CLARITY_TONE: Record<Clarity, BadgeTone> = {
  clear: "teal",
  partial: "gold",
  unknown: "coral",
};
