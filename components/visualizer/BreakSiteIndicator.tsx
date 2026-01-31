import { EXON_HEIGHT } from "./Exon";

interface BreakSiteIndicatorProps {
  isMatch: boolean;
  startX: number;
  endX: number;
}

export const BreakSiteIndicator = ({
  isMatch,
  startX,
  endX,
}: BreakSiteIndicatorProps) => {
  const width = endX - startX;
  const midX = startX + width / 2;
  const centerY = EXON_HEIGHT / 2;
  
  if (isMatch) {
    // Neutral connector with checkmark
    return (
      <g className="break-site-indicator match">
         {/* Connector line */}
         <line 
            x1={startX} y1={centerY} 
            x2={endX} y2={centerY} 
            stroke="#475569"  
            strokeWidth="4" 
            strokeDasharray="6 4"
            opacity="0.8"
         />
         {/* Checkmark icon at center */}
         <circle cx={midX} cy={centerY} r="12" fill="#475569" />
         <path 
            d={`M${midX-4} ${centerY} l3 3 l5 -5`} 
            stroke="white" 
            strokeWidth="2.5" 
            fill="none" 
            strokeLinecap="round"
            strokeLinejoin="round"
         />
      </g>
    );
  }

  // Neutral mismatch warning
  return (
    <g className="break-site-indicator mismatch">
       {/* Warning line */}
       <line 
          x1={startX} y1={centerY} 
          x2={endX} y2={centerY} 
          stroke="#475569" 
          strokeWidth="4" 
          strokeDasharray="6 4"
          opacity="0.8"
       />
       {/* Warning icon at center */}
       <circle cx={midX} cy={centerY} r="14" fill="#475569" />
        <text 
         x={midX} 
         y={centerY} 
         dy=".35em" 
         textAnchor="middle" 
         fill="white" 
         fontWeight="bold"
         fontSize="16"
         fontFamily="sans-serif"
       >
         !
       </text>
    </g>
  );
};
