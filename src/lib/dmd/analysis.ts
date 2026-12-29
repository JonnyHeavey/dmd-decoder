import {
  EXON_COUNT,
  EXONS,
  type Exon,
  exonAtCodingPosition,
  getExon,
  type Phase,
} from "./gene";
import { isStop, type Translation, translateCodon } from "./genetic-code";
import { CODING_SEQUENCE, THREE_PRIME_UTR } from "./reference.generated";

/**
 * Everything a ribosome could read: the coding sequence followed by the 3'
 * untranslated region. A frameshift close to the end of the gene can run past
 * the normal stop codon, so the tail is needed to find where it really stops.
 */
const MESSAGE = CODING_SEQUENCE + THREE_PRIME_UTR;

/** A contiguous run of deleted exons, inclusive at both ends. */
export interface DeletionRange {
  readonly start: number;
  readonly end: number;
}

/**
 * What the deletion does to the reading frame.
 *
 * The reading-frame rule only makes a prediction when coding exons remain on
 * both sides of the deletion. If the first or last exon is missing there is no
 * junction to evaluate, so those cases are reported separately rather than
 * being forced into in-frame / out-of-frame.
 */
export type FrameOutcome =
  "in-frame" | "out-of-frame" | "start-removed" | "end-removed" | "all-removed";

/** What happens to the protein, worked out by translating the joined message. */
export type ProteinEffect =
  | {
      readonly kind: "shortened";
      /** Amino acids in the resulting protein. */
      readonly length: number;
      /** Amino acids lost relative to full-length dystrophin. */
      readonly lostResidues: number;
      /** First and last missing amino-acid positions in the normal protein. */
      readonly missingFrom: number;
      readonly missingTo: number;
      /**
       * True when the join falls inside a codon and the new hybrid codon spells
       * a different amino acid from the one normally at that position.
       */
      readonly junctionResidueChanged: boolean;
    }
  | {
      readonly kind: "truncated";
      /** Amino acids made before the stop signal. */
      readonly length: number;
      /** Leading amino acids identical to normal dystrophin. */
      readonly normalResidues: number;
      /** Incorrect amino acids read between the join and the stop signal. */
      readonly alteredResidues: number;
    };

export interface DeletionAnalysis {
  readonly deletion: DeletionRange;
  readonly removedExons: readonly Exon[];
  /** Coding nucleotides ("letters") removed. */
  readonly removedNucleotides: number;
  /** removedNucleotides mod 3: zero means the frame is preserved. */
  readonly remainder: Phase;
  readonly outcome: FrameOutcome;
  /** Last exon before the deletion, if any. */
  readonly upstream: Exon | null;
  /** First exon after the deletion, if any. */
  readonly downstream: Exon | null;
  /** Null when no junction exists (first and/or last exon removed). */
  readonly protein: ProteinEffect | null;
}

export class InvalidDeletionError extends Error {
  override name = "InvalidDeletionError";
}

export function assertValidDeletion({ start, end }: DeletionRange): void {
  if (!Number.isInteger(start) || !Number.isInteger(end)) {
    throw new InvalidDeletionError("Exon numbers must be whole numbers.");
  }
  if (start < 1 || end > EXON_COUNT) {
    throw new InvalidDeletionError(`The DMD gene has exons 1 to ${EXON_COUNT}.`);
  }
  if (start > end) {
    throw new InvalidDeletionError(
      "The first deleted exon must not come after the last.",
    );
  }
}

/** Coding sequence of the message once the deleted exons are spliced out. */
function splice(upstream: Exon, downstream: Exon): string {
  return MESSAGE.slice(0, upstream.codingEnd) + MESSAGE.slice(downstream.codingStart - 1);
}

/** Translates until the first stop codon; returns the amino acids before it. */
function translate(sequence: string): Translation[] {
  const protein: Translation[] = [];
  for (let i = 0; i + 3 <= sequence.length; i += 3) {
    const translation = translateCodon(sequence.slice(i, i + 3));
    if (isStop(translation)) break;
    protein.push(translation);
  }
  return protein;
}

const NORMAL_PROTEIN = translate(MESSAGE);

function proteinEffect(upstream: Exon, downstream: Exon): ProteinEffect {
  const mutant = translate(splice(upstream, downstream));
  const removed = downstream.codingStart - upstream.codingEnd - 1;

  let normalResidues = 0;
  while (
    normalResidues < mutant.length &&
    mutant[normalResidues] === NORMAL_PROTEIN[normalResidues]
  ) {
    normalResidues++;
  }

  const expectedLength = NORMAL_PROTEIN.length - removed / 3;
  if (removed % 3 !== 0 || mutant.length !== expectedLength) {
    return {
      kind: "truncated",
      length: mutant.length,
      normalResidues,
      alteredResidues: mutant.length - normalResidues,
    };
  }

  // In-frame. When the join splits a codon, the hybrid codon takes the place
  // of the amino acid that straddled the end of the upstream exon.
  const lostResidues = removed / 3;
  const joinResidue = Math.floor(upstream.codingEnd / 3) + 1;
  const splitsCodon = upstream.endPhase !== 0;
  const missingFrom = splitsCodon ? joinResidue + 1 : joinResidue;
  return {
    kind: "shortened",
    length: mutant.length,
    lostResidues,
    missingFrom,
    missingTo: missingFrom + lostResidues - 1,
    junctionResidueChanged:
      splitsCodon && mutant[joinResidue - 1] !== NORMAL_PROTEIN[joinResidue - 1],
  };
}

export function analyseDeletion(deletion: DeletionRange): DeletionAnalysis {
  assertValidDeletion(deletion);
  const { start, end } = deletion;

  const removedExons = EXONS.slice(start - 1, end);
  const removedNucleotides = removedExons.reduce(
    (total, exon) => total + exon.codingLength,
    0,
  );
  const upstream = start > 1 ? getExon(start - 1) : null;
  const downstream = end < EXON_COUNT ? getExon(end + 1) : null;

  let outcome: FrameOutcome;
  if (!upstream && !downstream) outcome = "all-removed";
  else if (!upstream) outcome = "start-removed";
  else if (!downstream) outcome = "end-removed";
  else
    outcome = upstream.endPhase === downstream.startPhase ? "in-frame" : "out-of-frame";

  return {
    deletion,
    removedExons,
    removedNucleotides,
    remainder: (removedNucleotides % 3) as Phase,
    outcome,
    upstream,
    downstream,
    protein: upstream && downstream ? proteinEffect(upstream, downstream) : null,
  };
}

/* -------------------------------------------------------------------------- */
/* Codon-level view of the join                                               */
/* -------------------------------------------------------------------------- */

export interface Base {
  readonly letter: string;
  /**
   * Position in the normal message, counted from the first letter of the start
   * codon (a c. coordinate; values past the coding sequence are in the 3' UTR).
   */
  readonly position: number;
  /** Exon this nucleotide belongs to. */
  readonly exon: number;
}

export interface Codon {
  readonly bases: readonly [Base, Base, Base];
  readonly translation: Translation;
}

export interface JunctionReading {
  readonly upstream: Exon;
  readonly downstream: Exon;
  /**
   * The unchanged gene over the same stretch, aligned with `spliced`: the end
   * of the last deleted exon, then the downstream exon. The codon at
   * `joinIndex` is the one containing the downstream exon's first nucleotide.
   */
  readonly normal: readonly Codon[];
  /**
   * The message after the deletion, starting a few codons before the join and
   * ending at the stop signal or the edge of the window, whichever is first.
   */
  readonly spliced: readonly Codon[];
  /** Index within `spliced` of the first codon containing downstream letters. */
  readonly joinIndex: number;
  /**
   * Codons from the join to the first stop signal in the spliced message
   * (0 = the codon at the join is itself the stop). For in-frame deletions
   * this is simply the distance to the gene's normal stop.
   */
  readonly codonsToStop: number;
}

function base(position: number): Base {
  return {
    letter: MESSAGE[position - 1] as string,
    position,
    exon:
      position > CODING_SEQUENCE.length
        ? EXON_COUNT
        : exonAtCodingPosition(position).number,
  };
}

function codon(positions: readonly [number, number, number]): Codon {
  const bases = positions.map(base) as [Base, Base, Base];
  return {
    bases,
    translation: translateCodon(bases.map((b) => b.letter).join("")),
  };
}

/**
 * Reads the actual reference sequence across the junction a deletion creates,
 * so the UI can show real letters regrouped rather than a schematic.
 */
export function readJunction(
  analysis: DeletionAnalysis,
  { lead = 3, window = 10 }: { lead?: number; window?: number } = {},
): JunctionReading | null {
  const { upstream, downstream } = analysis;
  if (!upstream || !downstream) return null;

  // c. coordinates of the spliced message, in reading order.
  const positions: number[] = [];
  for (let p = 1; p <= upstream.codingEnd; p++) positions.push(p);
  for (let p = downstream.codingStart; p <= MESSAGE.length; p++) {
    positions.push(p);
  }

  const joinCodon = Math.floor(upstream.codingEnd / 3);
  const firstCodon = Math.max(0, joinCodon - lead);

  const spliced: Codon[] = [];
  let codonsToStop = -1;
  for (let c = firstCodon; c * 3 + 3 <= positions.length; c++) {
    const next = codon([
      positions[c * 3] as number,
      positions[c * 3 + 1] as number,
      positions[c * 3 + 2] as number,
    ]);
    if (c < joinCodon + window) spliced.push(next);
    if (isStop(next.translation)) {
      codonsToStop = c - joinCodon;
      break;
    }
  }
  if (codonsToStop < 0) {
    // Guarded by tests: every deletion with exons on both sides reaches a
    // stop signal within the transcript.
    throw new Error("No stop signal found in the spliced message");
  }

  const normal: Codon[] = [];
  // The unchanged gene over the same stretch: the same number of words before
  // the downstream exon (the end of the deleted exons) and after its start.
  const normalJoin = Math.floor((downstream.codingStart - 1) / 3);
  const normalFirst = Math.max(0, normalJoin - (joinCodon - firstCodon));
  for (let c = normalFirst; c < normalFirst + spliced.length; c++) {
    if (c * 3 + 3 > MESSAGE.length) break;
    normal.push(codon([c * 3 + 1, c * 3 + 2, c * 3 + 3]));
  }

  return {
    upstream,
    downstream,
    normal,
    spliced,
    joinIndex: joinCodon - firstCodon,
    codonsToStop,
  };
}
