import { formatNumber } from "@/lib/utils";
import type { DeletionAnalysis } from "./analysis";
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
  /** The term a report or doctor would use, e.g. "Out-of-frame deletion". */
  readonly verdict: string;
  /**
   * What it usually means for dystrophin, in one plain sentence. Empty when the
   * rule makes no prediction.
   */
  readonly consequence: string;
  /**
   * The arithmetic behind the result, in a sentence. Empty when there is no
   * join to reason about.
   */
  readonly why: string;
  /**
   * Extra explanation for results that have no "why" walkthrough (deletions
   * with no exon on one side). Empty otherwise.
   */
  readonly explanation: string;
  /** The condition this kind of change is usually associated with, if any. */
  readonly association: string;
  /** Short form of the association for badges; null when no prediction. */
  readonly typicalCondition: "Duchenne" | "Becker" | null;
  /** Extra cautions specific to this deletion. */
  readonly notes: readonly string[];
}

/**
 * Shown directly beneath every result, so the claim is never read without it.
 */
export const RULE_CAVEAT =
  "This is a rule of thumb, not a diagnosis. It matches what doctors see in roughly nine out of ten cases, and a diagnosis is made by a specialist from symptoms, examination and tests.";

/**
 * Added beneath a result that names a condition. A family whose diagnosis
 * differs from the rule's prediction should not be left to wonder which is
 * right.
 */
export const MISMATCH_NOTE =
  "If this does not match the diagnosis you have been given, that is not unusual, and the diagnosis from your specialist is the one that counts.";

/** One-paragraph answer to "what are these two conditions?", available on request. */
export const CONDITIONS_EXPLAINER = {
  title: "What are Duchenne and Becker?",
  body: "Both are muscle-weakening conditions caused by changes in the DMD gene. In Duchenne, muscles make little or no working dystrophin and weakness usually shows in early childhood. In Becker, some working dystrophin is made, so it usually starts later and progresses more slowly. How either affects a particular person varies.",
} as const;

export function interpret(analysis: DeletionAnalysis): Interpretation {
  const { outcome, protein, upstream, downstream, deletion } = analysis;
  const what = describeDeletion(deletion);

  // "Exons 45–50 contain 871 letters: 290 three-letter words with 1 letter left over."
  const single = deletion.start === deletion.end;
  const words = Math.floor(analysis.removedNucleotides / 3);
  const counted = `${what.charAt(0).toUpperCase()}${what.slice(1)} ${single ? "contains" : "contain"} ${formatNumber(analysis.removedNucleotides)} letters`;
  const leftover = `${analysis.remainder} ${analysis.remainder === 1 ? "letter" : "letters"} left over`;

  if (outcome === "all-removed") {
    return {
      verdict: "Whole gene deleted",
      consequence: "No dystrophin can be made from this copy of the gene.",
      why: "",
      explanation: "Every exon is missing, so none of the gene’s instructions are left.",
      association:
        "Deletions of the whole gene are usually associated with Duchenne muscular dystrophy.",
      typicalCondition: "Duchenne",
      notes: [],
    };
  }

  if (outcome === "start-removed") {
    return {
      verdict: "Reading-frame rule does not apply",
      consequence: "",
      why: "",
      explanation:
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
      consequence: "",
      why: "",
      explanation:
        "Exon 79 carries the normal stop signal and the end of the instructions. With it missing there is no exon after the deletion to join to, so the reading-frame rule cannot make a prediction.",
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

  if (outcome === "out-of-frame") {
    return {
      verdict: "Out-of-frame deletion",
      consequence:
        "The gene’s instructions cannot be read correctly past the deletion, so little or no dystrophin is usually made.",
      why: `${counted}: ${formatNumber(words)} three-letter words with ${leftover}. That leftover pushes every word after the join out of step.`,
      explanation: "",
      association:
        "Out-of-frame deletions are usually associated with Duchenne muscular dystrophy.",
      typicalCondition: "Duchenne",
      notes: [],
    };
  }

  if (protein.kind === "truncated") {
    return {
      verdict: "In-frame deletion that creates a stop signal",
      consequence:
        "The instructions stay in step, but a stop signal appears where the two ends join. What that means for dystrophin needs a specialist’s assessment.",
      why: `${counted}: exactly ${formatNumber(words)} three-letter words, with nothing left over, so the later words stay in step. The problem is the one word formed at the join itself.`,
      explanation: "",
      association:
        "The reading-frame rule alone cannot say how a deletion like this behaves, so it has to be assessed by a specialist.",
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
      .map((region) => region.plainName.toLowerCase())
      .join(" and the ");
    notes.push(
      `The missing section includes part of the ${names}. In-frame deletions that affect the ends of the protein can be more severe than the reading-frame rule suggests.`,
    );
  }

  return {
    verdict: "In-frame deletion",
    consequence:
      "The gene’s instructions can still be read to the end, so dystrophin is usually still made, but shorter than normal.",
    why: `${counted}: exactly ${formatNumber(words)} three-letter words, with nothing left over. So the words after the join stay in step.`,
    explanation: "",
    association:
      "In-frame deletions are usually associated with Becker muscular dystrophy.",
    typicalCondition: "Becker",
    notes,
  };
}
