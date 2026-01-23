import { BreakSiteIndicator } from "./BreakSiteIndicator";
import { ExonNode } from "@/lib/dmd/types";
import { Exon, EXON_WIDTH, EXON_HEIGHT } from "./Exon";
import { m, AnimatePresence, useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";

const EXON_GAP = 2;

interface SvgRendererProps {
  exons: ExonNode[];
  deletedExonIds?: Set<number>;
  width?: number; // Optional override
  height?: number; // Optional override
  deletion?: { start: number; end: number } | null;
  isMatch?: boolean;
}

export const SvgRenderer = ({ exons, deletedExonIds, deletion, isMatch }: SvgRendererProps) => {
  const visibleExons = exons.filter(e => !deletedExonIds?.has(e.id));
  const indicatorRef = useRef<SVGGElement>(null);
  const shouldReduceMotion = useReducedMotion();
  
  useEffect(() => {
    if (deletion && indicatorRef.current) {
       indicatorRef.current.scrollIntoView({ 
         behavior: shouldReduceMotion ? "auto" : "smooth", 
         block: "nearest", 
         inline: "center" 
       });
    }
  }, [deletion?.start, deletion?.end, shouldReduceMotion]);

  const totalWidth =
    visibleExons.length * EXON_WIDTH + Math.max(0, visibleExons.length - 1) * EXON_GAP;

  const layoutTransition = shouldReduceMotion 
    ? { duration: 0 } 
    : { type: "spring" as const, stiffness: 300, damping: 30, layout: { duration: 0.4 } };

  let indicator = null;
  
  if (deletion && deletion.start > 1 && deletion.end < 79 && typeof isMatch === 'boolean') {
      const upstreamId = deletion.start - 1;
      const downstreamId = deletion.end + 1;
      
      const upstreamIndex = visibleExons.findIndex(e => e.id === upstreamId);
      const downstreamIndex = visibleExons.findIndex(e => e.id === downstreamId);
      
      if (upstreamIndex !== -1 && downstreamIndex !== -1) {
        // Calculate coordinates
        // startX is the right edge of the upstream exon
        const startX = upstreamIndex * (EXON_WIDTH + EXON_GAP) + EXON_WIDTH;
        
        // endX is the left edge of the downstream exon
        const endX = downstreamIndex * (EXON_WIDTH + EXON_GAP);

        const pulseTransition = shouldReduceMotion
          ? { duration: 0 }
          : { 
              opacity: { delay: 0.6, duration: 0.3 },
              scale: { delay: 0.6, duration: 0.4, repeat: 2 }
            };
        
        indicator = (
           <m.g
             ref={indicatorRef}
             initial={{ opacity: 0, scale: 0.8 }}
             animate={{ opacity: 1, scale: [1, 1.1, 1] }}
             transition={pulseTransition}
           >
              <BreakSiteIndicator 
                isMatch={isMatch} 
                startX={startX} 
                endX={endX} 
              />
           </m.g>
        );
      }
  }

  return (
    <svg
      viewBox={`0 0 ${totalWidth} ${EXON_HEIGHT}`}
      width={totalWidth}
      height={EXON_HEIGHT}
      className="block"
      aria-label="DMD gene exon visualization"
      style={{ overflow: "visible" }}
    >
      <AnimatePresence mode="popLayout">
        {visibleExons.map((exon, index) => (
          <m.g
            key={exon.id}
            layout
            initial={false}
            animate={{ 
              x: index * (EXON_WIDTH + EXON_GAP),
              opacity: 1,
              scale: 1
            }}
            exit={{ opacity: 0, scale: 0.5 }}
            transition={layoutTransition}
            style={{ willChange: "transform" }}
          >
            <Exon
              exon={exon}
              x={0} // Position handled by wrapper
              isDeleted={false} // Always visible if passed here
            />
          </m.g>
        ))}
      </AnimatePresence>
      {indicator}
    </svg>
  );
};
