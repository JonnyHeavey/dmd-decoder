import { ExonNode } from "@/lib/dmd/types";

interface ExonProps {
  exon: ExonNode;
  x: number;
  isDeleted?: boolean;
}

export const EXON_WIDTH = 48;
export const EXON_HEIGHT = 64;
export const EXON_RADIUS = 4;

export const Exon = ({ exon, x, isDeleted }: ExonProps) => {
  return (
    <g
      transform={`translate(${x}, 0)`}
      role="group"
      aria-label={`Exon ${exon.id}`}
    >
      <rect
        width={EXON_WIDTH}
        height={EXON_HEIGHT}
        rx={EXON_RADIUS}
        className="fill-blue-500 stroke-blue-700"
        strokeWidth="1"
      />
      <text
        x={EXON_WIDTH / 2}
        y={EXON_HEIGHT / 2}
        dominantBaseline="middle"
        textAnchor="middle"
        className="fill-white text-sm font-bold select-none"
      >
        {exon.id}
      </text>
    </g>
  );
};
