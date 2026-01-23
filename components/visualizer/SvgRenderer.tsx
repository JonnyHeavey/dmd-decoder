import { BreakSiteIndicator } from "./BreakSiteIndicator";
import { ExonNode } from "@/lib/dmd/types";
import { Exon, EXON_WIDTH, EXON_HEIGHT } from "./Exon";

interface SvgRendererProps {
  exons: ExonNode[];
  deletedExonIds?: Set<number>;
  width?: number; // Optional override
  height?: number; // Optional override
  deletion?: { start: number; end: number } | null;
  isMatch?: boolean;
}

const EXON_GAP = 2;

export const SvgRenderer = ({ exons, deletedExonIds, deletion, isMatch }: SvgRendererProps) => {
  const totalWidth =
    exons.length * EXON_WIDTH + Math.max(0, exons.length - 1) * EXON_GAP;

  let indicator = null;
  
  if (deletion && deletion.start > 1 && deletion.end < 79 && typeof isMatch === 'boolean') {
      const upstreamId = deletion.start - 1;
      const downstreamId = deletion.end + 1;
      
      const upstreamIndex = upstreamId - 1;
      const downstreamIndex = downstreamId - 1;
      
      // Calculate coordinates
      // startX is the right edge of the upstream exon
      const startX = upstreamIndex * (EXON_WIDTH + EXON_GAP) + EXON_WIDTH;
      
      // endX is the left edge of the downstream exon
      const endX = downstreamIndex * (EXON_WIDTH + EXON_GAP);
      
      indicator = (
          <BreakSiteIndicator 
            isMatch={isMatch} 
            startX={startX} 
            endX={endX} 
          />
      );
  }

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
      {indicator}
    </svg>
  );
};
