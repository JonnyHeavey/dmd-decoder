import { ExonNode, Phase } from "@/lib/dmd/types";
import { useMemo, memo } from "react";

interface ExonProps {
  exon: ExonNode;
  x: number;
  isDeleted?: boolean;
  showPhases?: boolean;
}

export const EXON_WIDTH = 48;
export const EXON_HEIGHT = 64;
// Shape dimensions
const CAP_WIDTH = 8;
const BODY_WIDTH = EXON_WIDTH - 2 * CAP_WIDTH; // 32
const BODY_LEFT = CAP_WIDTH;
const BODY_RIGHT = CAP_WIDTH + BODY_WIDTH;
const HALF_HEIGHT = EXON_HEIGHT / 2;

export const Exon = memo(({
  exon,
  x,
  isDeleted, // currently unused in styles, preserving prop
  showPhases = true,
}: ExonProps) => {
  // Determine phases, enforcing flat edges for gene termini
  const startPhase = exon.id === 1 ? 0 : exon.startPhase;
  const endPhase = exon.id === 79 ? 0 : exon.endPhase;
  
  // Color based on End Phase
  // Phase 0: Blue, Phase 1: Green, Phase 2: Purple
  // We use CSS variables defined in globals.css
  const fillStyle = {
    fill: `var(--phase-${endPhase}-color)`,
    stroke: `var(--phase-${endPhase}-color)`, 
  };

  // Construct the path
  const pathData = useMemo(() => {
    let d = "";

    // 1. Move to Top-Left of Body
    d += `M ${BODY_LEFT} 0`;

    // 2. Line to Top-Right of Body
    d += ` L ${BODY_RIGHT} 0`;

    // 3. Right Cap (Top to Bottom)
    // Base x = BODY_RIGHT.
    if (!showPhases || endPhase === 0) {
      // Flat / Rect
      d += ` L ${EXON_WIDTH} 0 L ${EXON_WIDTH} ${EXON_HEIGHT} L ${BODY_RIGHT} ${EXON_HEIGHT}`;
    } else if (endPhase === 1) {
      // Phase 1: Chevron Right (>) - Protrusion
      // (BODY_RIGHT, 0) -> (EXON_WIDTH, HALF_HEIGHT) -> (BODY_RIGHT, EXON_HEIGHT)
      d += ` L ${EXON_WIDTH} ${HALF_HEIGHT} L ${BODY_RIGHT} ${EXON_HEIGHT}`;
    } else if (endPhase === 2) {
       // Phase 2: Chevron Left (<) - Notch
       // (BODY_RIGHT, 0) -> (EXON_WIDTH, 0) -> (BODY_RIGHT, HALF_HEIGHT) -> (EXON_WIDTH, EXON_HEIGHT) -> (BODY_RIGHT, EXON_HEIGHT)
       d += ` L ${EXON_WIDTH} 0 L ${BODY_RIGHT} ${HALF_HEIGHT} L ${EXON_WIDTH} ${EXON_HEIGHT} L ${BODY_RIGHT} ${EXON_HEIGHT}`;
    }

    // 4. Line to Bottom-Left of Body
    d += ` L ${BODY_LEFT} ${EXON_HEIGHT}`;

    // 5. Left Cap (Bottom to Top)
    // Base x = BODY_LEFT.
    if (!showPhases || startPhase === 0) {
      // Flat / Rect
      d += ` L 0 ${EXON_HEIGHT} L 0 0`;
    } else if (startPhase === 1) {
       // Phase 1: Chevron Right (>) - Notch
       // We are at (BODY_LEFT, EXON_HEIGHT).
       // Shape is Notch >.
       // Trace up: (0, EXON_HEIGHT) -> (BODY_LEFT, HALF_HEIGHT) -> (0, 0)
       d += ` L 0 ${EXON_HEIGHT} L ${BODY_LEFT} ${HALF_HEIGHT} L 0 0`;
    } else if (startPhase === 2) {
       // Phase 2: Chevron Left (<) - Protrusion
       // We are at (BODY_LEFT, EXON_HEIGHT).
       // Shape is Tip <.
       // Trace up: (0, HALF_HEIGHT) -> (BODY_LEFT, 0)
       d += ` L 0 ${HALF_HEIGHT} L ${BODY_LEFT} 0`;
    }
    
    // Close
    d += " Z";
    return d;
  }, [startPhase, endPhase, showPhases]);

  return (
    <g
      transform={`translate(${x}, 0)`}
      role="group"
      aria-label={`Exon ${exon.id}, Phase ${exon.startPhase} to ${exon.endPhase}`}
    >
      <title>
        {`Exon ${exon.id}: Phase ${exon.startPhase} → Phase ${exon.endPhase}`}
      </title>
      <path
        d={pathData}
        style={{
          ...fillStyle,
          ...(isDeleted ? { opacity: 0.3, filter: "grayscale(100%)" } : {}),
        }}
        strokeWidth="1"
        className="stroke-black/20" 
      />
      <text
        x={EXON_WIDTH / 2}
        y={EXON_HEIGHT / 2}
        dominantBaseline="middle"
        textAnchor="middle"
        className="fill-white text-sm font-bold select-none pointer-events-none"
      >
        {exon.id}
      </text>
    </g>
  );
});

Exon.displayName = "Exon";
