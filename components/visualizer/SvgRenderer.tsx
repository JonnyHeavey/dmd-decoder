import { ExonNode } from "@/lib/dmd/types";
import { Exon, EXON_WIDTH, EXON_HEIGHT } from "./Exon";

interface SvgRendererProps {
  exons: ExonNode[];
  deletedExonIds?: Set<number>;
  width?: number; // Optional override
  height?: number; // Optional override
}

const EXON_GAP = 2;

export const SvgRenderer = ({ exons, deletedExonIds }: SvgRendererProps) => {
  const totalWidth =
    exons.length * EXON_WIDTH + Math.max(0, exons.length - 1) * EXON_GAP;

  return (
    <svg
      viewBox={`0 0 ${totalWidth} ${EXON_HEIGHT}`}
      width={totalWidth}
      height={EXON_HEIGHT}
      className="block"
      aria-label="DMD gene exon visualization"
    >
      {exons.map((exon, index) => (
        <Exon
          key={exon.id}
          exon={exon}
          x={index * (EXON_WIDTH + EXON_GAP)}
          isDeleted={deletedExonIds?.has(exon.id)}
        />
      ))}
    </svg>
  );
};
