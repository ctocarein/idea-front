import { useId } from "react";

import { cn } from "@/shared/lib/utils";
import { AXES, SCALE_MAX } from "../types/scoring.types";

/**
 * Radar plafonné du parcours V2 : jusqu'à trois couches sur les 12 dimensions.
 * - `proofs` : le score retenu, plafonné par le niveau de preuve (dégradé d'aube : signature) ;
 * - `words`  : ce que disent les mots du porteur (pointillés) ;
 * - `start`  : le point de départ (gris), pour voir le chemin parcouru.
 * Les dimensions plafonnées ont leur libellé en corail.
 */
type AxisValues = Partial<Record<(typeof AXES)[number]["key"], number>>;

export interface LayeredRadarProps {
  proofs: AxisValues;
  words?: AxisValues;
  start?: AxisValues;
  capped?: string[];
  size?: number;
  label: string;
  className?: string;
}

const ANGLE = (Math.PI * 2) / AXES.length;
const START_ANGLE = -Math.PI / 2;
const round = (n: number) => Math.round(n * 10) / 10;

function point(c: number, r: number, i: number, ratio: number): [number, number] {
  const a = START_ANGLE + i * ANGLE;
  return [round(c + r * ratio * Math.cos(a)), round(c + r * ratio * Math.sin(a))];
}

function polygon(c: number, r: number, values: AxisValues): string {
  return AXES.map((axis, i) => point(c, r, i, (values[axis.key] ?? 0) / SCALE_MAX).join(",")).join(" ");
}

export function LayeredRadar({ proofs, words, start, capped = [], size = 240, label, className }: LayeredRadarProps) {
  const gradientId = useId();
  const pad = 22;
  const box = size + pad * 2;
  const c = box / 2;
  const r = size * 0.38;

  return (
    <svg
      viewBox={`0 0 ${box} ${box}`}
      width={box}
      height={box}
      role="img"
      aria-label={label}
      className={cn("h-auto max-w-full", className)}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--coral)" stopOpacity="0.55" />
          <stop offset="100%" stopColor="var(--gold)" stopOpacity="0.45" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75, 1].map((ring) => (
        <polygon
          key={ring}
          points={AXES.map((_, i) => point(c, r, i, ring).join(",")).join(" ")}
          fill="none"
          stroke="var(--border)"
          strokeWidth={1}
        />
      ))}
      {AXES.map((axis, i) => {
        const [x, y] = point(c, r, i, 1);
        return <line key={axis.key} x1={c} y1={c} x2={x} y2={y} stroke="var(--border)" strokeWidth={1} />;
      })}
      {start ? (
        <polygon
          points={polygon(c, r, start)}
          fill="var(--lavender)"
          fillOpacity={0.9}
          stroke="var(--on-dark-faint)"
          strokeWidth={1}
        />
      ) : null}
      <polygon
        points={polygon(c, r, proofs)}
        fill={`url(#${gradientId})`}
        stroke="var(--coral-strong)"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      {words ? (
        <polygon
          points={polygon(c, r, words)}
          fill="none"
          stroke="var(--muted-foreground)"
          strokeWidth={1.5}
          strokeDasharray="4 3"
          strokeLinejoin="round"
        />
      ) : null}
      {AXES.map((axis, i) => {
        const [x, y] = point(c, r, i, 1.2);
        const isCapped = capped.includes(axis.key);
        return (
          <text
            key={axis.key}
            x={x}
            y={y}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={10}
            fontWeight={isCapped ? 700 : 500}
            fill={isCapped ? "var(--coral-ink)" : "var(--muted-foreground)"}
          >
            {axis.code}
          </text>
        );
      })}
    </svg>
  );
}
