import { CODING_SEQUENCE, EXON_CODING_RANGES } from "./reference.generated";

/**
 * How far into a three-letter codon a position sits.
 *
 * An exon's `endPhase` is the number of nucleotides of an unfinished codon it
 * carries at its 3' end; its `startPhase` is the number of nucleotides of the
 * current codon that earlier exons have already supplied. Two exons join
 * without disturbing the reading frame exactly when the first one's endPhase
 * equals the second one's startPhase.
 */
export type Phase = 0 | 1 | 2;

export interface Exon {
  /** Exon number as used in clinical reports (1-79). */
  readonly number: number;
  /** First coding nucleotide, c. coordinate (1-based). */
  readonly codingStart: number;
  /** Last coding nucleotide, c. coordinate (inclusive). */
  readonly codingEnd: number;
  /** Number of coding nucleotides in this exon. */
  readonly codingLength: number;
  readonly startPhase: Phase;
  readonly endPhase: Phase;
}

export const EXONS: readonly Exon[] = EXON_CODING_RANGES.map(
  ([codingStart, codingEnd], index) => ({
    number: index + 1,
    codingStart,
    codingEnd,
    codingLength: codingEnd - codingStart + 1,
    startPhase: ((codingStart - 1) % 3) as Phase,
    endPhase: (codingEnd % 3) as Phase,
  }),
);

export const EXON_COUNT = EXONS.length;

/** Coding nucleotides including the stop codon. */
export const CODING_LENGTH = CODING_SEQUENCE.length;

/** Amino acids in full-length muscle dystrophin (Dp427m). */
export const PROTEIN_LENGTH = CODING_LENGTH / 3 - 1;

export function getExon(number: number): Exon {
  const exon = EXONS[number - 1];
  if (!exon) throw new RangeError(`No exon ${number} in the DMD gene`);
  return exon;
}

/** Exon containing a given coding nucleotide (c. coordinate). */
export function exonAtCodingPosition(position: number): Exon {
  const exon = EXONS.find((e) => position >= e.codingStart && position <= e.codingEnd);
  if (!exon) throw new RangeError(`c.${position} is outside the coding region`);
  return exon;
}
