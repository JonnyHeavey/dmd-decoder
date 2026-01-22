import { Deletion, DiagnosisResult, ExonNode, Phase } from "./types";

/**
 * Generates the gene map with start/end phases for all exons.
 * Uses Modulo-3 arithmetic.
 */
export function generateGeneMap(lengths: readonly number[]): ExonNode[] {
  const map: ExonNode[] = [];
  let currentPhase = 0; // Exon 1 always starts at 0

  lengths.forEach((length, index) => {
    const startPhase = currentPhase as Phase;
    // The Core Math: Add length, take Modulo 3
    const endPhase = ((startPhase + length) % 3) as Phase;

    map.push({
      id: index + 1,
      length,
      startPhase,
      endPhase,
    });

    // The start of the NEXT exon is the end of THIS exon
    currentPhase = endPhase;
  });

  validateAnchorPoints(map);

  return map;
}

/**
 * Validates anchor points to ensure data correctness.
 * Throws an error if validation fails.
 */
export function validateAnchorPoints(map: ExonNode[]): void {
  // Exon 44 (index 43) end phase must be 1
  if (map.length > 43 && map[43].endPhase !== 1) {
    throw new Error(
      `Data Integrity Error: Exon 44 end phase is ${map[43].endPhase}, expected 1`,
    );
  }
  // Exon 50 (index 49) end phase must be 2
  if (map.length > 49 && map[49].endPhase !== 2) {
    throw new Error(
      `Data Integrity Error: Exon 50 end phase is ${map[49].endPhase}, expected 2`,
    );
  }
}

/**
 * Validates the deletion range inputs.
 */
export function validateDeletion(start: number, end: number): void {
  if (!Number.isInteger(start) || !Number.isInteger(end)) {
    throw new Error("Inputs must be integers");
  }
  if (start < 1 || start > 79) {
    throw new Error(`Start exon ${start} is out of bounds (1-79)`);
  }
  if (end < 1 || end > 79) {
    throw new Error(`End exon ${end} is out of bounds (1-79)`);
  }
  if (start > end) {
    throw new Error(`Invalid range: Start (${start}) > End (${end})`);
  }
}

/**
 * Determines the diagnosis and frame status for a given deletion.
 */
export function getDiagnosis(
  deletion: Deletion,
  geneMap: ExonNode[],
): DiagnosisResult {
  const { start, end } = deletion;

  validateDeletion(start, end);

  // Boundary Logic: Exon 1 or 79
  if (start === 1) {
    return {
      diagnosis: "Duchenne",
      frameStatus: "Out-of-Frame", // Technically frame isn't the issue, but it causes Duchenne
      reason: "Removal of Start Codon (ATG) prevents translation initiation.",
    };
  }
  if (end === 79) {
    return {
      diagnosis: "Duchenne",
      frameStatus: "Out-of-Frame",
      reason:
        "Disruption of the C-terminal domain essential for dystroglycan binding.",
    };
  }

  // Get the exon BEFORE the deletion (start - 1)
  // Index in geneMap is exonId - 1. So exon (start - 1) is at index (start - 2).
  const upstreamExonIndex = start - 2;
  const upstreamExon = geneMap[upstreamExonIndex];

  // Get the exon AFTER the deletion (end + 1)
  // Index in geneMap is exonId - 1. So exon (end + 1) is at index (end).
  const downstreamExonIndex = end;
  const downstreamExon = geneMap[downstreamExonIndex];

  // Note: if start is 1, handled above.
  // if end is 79, handled above.

  if (!upstreamExon || !downstreamExon) {
    // Should be covered by boundary checks, but for safety:
    throw new Error("Unexpected boundary error");
  }

  // Frame check: Upstream End Phase == Downstream Start Phase
  const inFrame = upstreamExon.endPhase === downstreamExon.startPhase;

  if (inFrame) {
    return {
      diagnosis: "Becker",
      frameStatus: "In-Frame",
      reason: `Exon ${start - 1} end phase (${upstreamExon.endPhase}) matches Exon ${end + 1} start phase (${downstreamExon.startPhase})`,
    };
  } else {
    return {
      diagnosis: "Duchenne",
      frameStatus: "Out-of-Frame",
      reason: `Exon ${start - 1} end phase (${upstreamExon.endPhase}) does not match Exon ${end + 1} start phase (${downstreamExon.startPhase})`,
    };
  }
}
