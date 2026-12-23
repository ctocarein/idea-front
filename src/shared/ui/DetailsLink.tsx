"use client";

import { useState } from "react";
import { CircleHelp } from "lucide-react";

import { Modal } from "./Modal";
import { TextLink } from "./Panel";

/**
 * « Pourquoi ? » : le détail reste derrière un tap, l'écran garde un seul message.
 * Le contenu s'ouvre dans une feuille (pas de défilement de l'écran).
 */
export function DetailsLink({
  label,
  title,
  children,
  icon,
  className,
}: {
  label: string;
  title: string;
  children: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <TextLink onClick={() => setOpen(true)} icon={icon ?? <CircleHelp aria-hidden />} className={className}>
        {label}
      </TextLink>
      <Modal open={open} onOpenChange={setOpen} title={title}>
        <div className="text-base leading-relaxed text-ink-2">{children}</div>
      </Modal>
    </>
  );
}
