import { useMemo, useState } from "react";
import { generateGeneMap, getDiagnosis } from "./core";
import { DMD_EXON_LENGTHS } from "./exon-data";
import { DiagnosisResult } from "./types";

export function useDmdLogic() {
  const [deletion, setDeletionState] = useState<{
    start: number;
    end: number;
  } | null>(null);

  // Memoize the map calculation (technically constant, but good practice)
  const exons = useMemo(() => generateGeneMap(DMD_EXON_LENGTHS), []);

  const setDeletion = (start: number, end: number) => {
    // Basic validation before setting state to prevent invalid renders
    if (start > end || start < 1 || end > 79) {
      console.warn("Invalid deletion range ignored:", { start, end });
      return;
    }
    setDeletionState({ start, end });
  };

  const clearDeletion = () => {
    setDeletionState(null);
  };

  const result: DiagnosisResult | null = useMemo(() => {
    if (!deletion) return null;
    try {
      return getDiagnosis(deletion, exons);
    } catch (e) {
      console.error("Error calculating diagnosis:", e);
      return null;
    }
  }, [deletion, exons]);

  const deletedExons = useMemo(() => {
    const s = new Set<number>();
    if (deletion) {
      for (let i = deletion.start; i <= deletion.end; i++) {
        s.add(i);
      }
    }
    return s;
  }, [deletion]);

  return {
    exons,
    deletedExons,
    setDeletion,
    clearDeletion,
    result,
    deletion,
  };
}
