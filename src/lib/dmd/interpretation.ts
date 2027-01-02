import type { DeletionAnalysis } from "./analysis";
import { regionsInRange } from "./protein";

/**
 * Plain-language reading of an analysis.
 *
 * Wording here is deliberately careful: the reading-frame rule describes what
 * usually happens, not what will happen to an individual, so nothing in this
 * file states a diagnosis. Keep it that way when editing.
 */
export interface Interpretation {
  /**
   * What the deletion usually means for dystrophin, as a short heading in plain
   * words. When the rule makes no prediction, it says so.
   */
  readonly headline: string;
  /** One or two plain sentences giving the reason behind the headline. */
  readonly summary: string;
  /**
   * A sentence naming the term a report or doctor would use ("in-frame",
   * "out-of-frame"), so the reader can connect the two. Empty when neither
   * term applies.
   */
  readonly term: string;
  /**
   * What the sum behind the result leads to, in a sentence. Empty when there
   * is no join to reason about.
   */
  readonly why: string;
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
export const RULE_CAVEAT_LEAD = "This is a rule of thumb, not a diagnosis.";
export const RULE_CAVEAT_BODY =
  "It matches what doctors see in roughly nine out of ten cases, and a diagnosis is made by a specialist from symptoms, examination and tests.";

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
  const { outcome, protein, upstream, downstream } = analysis;

  if (outcome === "all-removed") {
    return {
      headline: "No dystrophin can be made from this copy of the gene",
      summary: "Every exon is missing, so none of the gene’s instructions are left.",
      term: "",
      why: "",
      association:
        "Deletions of the whole gene are usually associated with Duchenne muscular dystrophy.",
      typicalCondition: "Duchenne",
      notes: [],
    };
  }

  if (outcome === "start-removed") {
    return {
      headline: "No general prediction for this deletion",
      summary:
        "Exon 1 carries the start signal for muscle dystrophin. With it missing there is no exon before the deletion to join to, so the reading-frame rule cannot make a prediction.",
      term: "",
      why: "",
      association:
        "How deletions that include exon 1 affect a person varies and has to be assessed by a specialist.",
      typicalCondition: null,
      notes: [],
    };
  }

  if (outcome === "end-removed") {
    return {
      headline: "No general prediction for this deletion",
      summary:
        "Exon 79 carries the normal stop signal and the end of the instructions. With it missing there is no exon after the deletion to join to, so the reading-frame rule cannot make a prediction.",
      term: "",
      why: "",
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
    const leftover =
      analysis.remainder === 1
        ? "That one leftover letter shifts"
        : "Those two leftover letters shift";
    return {
      headline: "Little or no dystrophin is usually made",
      summary: "The gene’s instructions cannot be read correctly past the deletion.",
      term: "This is called an out-of-frame deletion.",
      why: `${leftover} every word after the join, so the rest of the instructions are misread until the cell reaches a stop signal.`,
      association:
        "This kind of deletion is usually associated with Duchenne muscular dystrophy.",
      typicalCondition: "Duchenne",
      notes: [],
    };
  }

  if (protein.kind === "truncated") {
    return {
      headline: "A stop signal appears where the two ends join",
      summary:
        "The instructions stay in step, but the join itself spells a stop signal. What that means for dystrophin needs a specialist’s assessment.",
      term: "This is an in-frame deletion, but not one the usual rule covers.",
      why: "Nothing is left over, so the later words stay in step. The problem is the one word formed at the join itself.",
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
    headline: "Dystrophin is usually still made, but shorter than normal",
    summary: "The gene’s instructions can still be read to the end.",
    term: "This is called an in-frame deletion.",
    why: "Nothing is left over, so the words after the join are read exactly as before.",
    association:
      "This kind of deletion is usually associated with Becker muscular dystrophy.",
    typicalCondition: "Becker",
    notes,
  };
}
