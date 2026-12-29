import type { DeletionAnalysis } from "./analysis";
import { PROTEIN_LENGTH } from "./gene";
import { describeDeletion } from "./parse";
import { regionsInRange } from "./protein";

/**
 * Plain-language reading of an analysis.
 *
 * Wording here is deliberately careful: the reading-frame rule describes what
 * usually happens, not what will happen to an individual, so nothing in this
 * file states a diagnosis. Keep it that way when editing.
 */
export interface Interpretation {
  /** Short label for the result, e.g. "Out-of-frame deletion". */
  readonly verdict: string;
  /** What happened to the reading frame, in one sentence. */
  readonly frame: string;
  /** The condition this kind of change is usually associated with, if any. */
  readonly association: string;
  /** Short form of the association for badges; null when no prediction. */
  readonly typicalCondition: "Duchenne" | "Becker" | null;
  /** Extra cautions specific to this deletion. */
  readonly notes: readonly string[];
}

export function interpret(analysis: DeletionAnalysis): Interpretation {
  const { outcome, protein, upstream, downstream, deletion } = analysis;
  const what = describeDeletion(deletion);

  if (outcome === "all-removed") {
    return {
      verdict: "Whole coding region deleted",
      frame:
        "Every exon is missing, so there is no reading frame left to check and no dystrophin can be made from this copy of the gene.",
      association:
        "Deletions of the whole gene are usually associated with Duchenne muscular dystrophy.",
      typicalCondition: "Duchenne",
      notes: [],
    };
  }

  if (outcome === "start-removed") {
    return {
      verdict: "Reading-frame rule does not apply",
      frame:
        "Exon 1 carries the start signal for muscle dystrophin. With it missing there is no exon before the deletion to join to, so the reading-frame rule cannot make a prediction.",
      association:
        "How deletions that include exon 1 affect a person varies and has to be assessed by a specialist.",
      typicalCondition: null,
      notes: [],
    };
  }

  if (outcome === "end-removed") {
    return {
      verdict: "Reading-frame rule does not apply",
      frame:
        "Exon 79 carries the normal stop signal and the end of the message. With it missing there is no exon after the deletion to join to, so the reading-frame rule cannot make a prediction.",
      association:
        "How deletions that include exon 79 affect a person varies and has to be assessed by a specialist.",
      typicalCondition: null,
      notes: [],
    };
  }

  // From here on there is an exon on each side of the deletion.
  if (!upstream || !downstream || !protein) {
    throw new Error("Interior deletion is missing its junction");
  }
  const join = `exon ${upstream.number} and exon ${downstream.number}`;

  if (outcome === "out-of-frame") {
    return {
      verdict: "Out-of-frame deletion",
      frame: `Removing ${what} shifts the reading frame: from the point where ${join} join, the letters are grouped into the wrong three-letter words.`,
      association:
        "Out-of-frame deletions are usually associated with Duchenne muscular dystrophy.",
      typicalCondition: "Duchenne",
      notes: [],
    };
  }

  if (protein.kind === "truncated") {
    return {
      verdict: "In-frame, but the join spells a stop signal",
      frame: `Removing ${what} keeps the reading frame, but the letters left at the end of exon ${upstream.number} combine with the start of exon ${downstream.number} to spell a stop signal. The simple reading-frame rule misses this.`,
      association:
        "Changes that create an early stop signal are usually associated with Duchenne muscular dystrophy, so this deletion may not behave like a typical in-frame deletion.",
      typicalCondition: null,
      notes: [],
    };
  }

  const notes: string[] = [];
  const affectedEnds = regionsInRange(protein.missingFrom, protein.missingTo).filter(
    (region) => region.id !== "rod",
  );
  if (affectedEnds.length > 0) {
    const names = affectedEnds
      .map((region) => region.name.toLowerCase())
      .join(" and the ");
    notes.push(
      `The missing section includes part of the ${names}. In-frame deletions that affect the ends of the protein can be more severe than the reading-frame rule suggests.`,
    );
  }
  if (protein.lostResidues / PROTEIN_LENGTH > 1 / 3) {
    notes.push(
      "This deletion removes a large share of the protein. Very large in-frame deletions can be more severe than the reading-frame rule suggests.",
    );
  }

  return {
    verdict: "In-frame deletion",
    frame: `Removing ${what} keeps the reading frame: after ${join} join, the letters are still grouped into the same three-letter words.`,
    association:
      "In-frame deletions are usually associated with Becker muscular dystrophy.",
    typicalCondition: "Becker",
    notes,
  };
}
