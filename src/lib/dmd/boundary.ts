import { type Exon, getExon } from "./gene";
import { CODING_SEQUENCE } from "./reference.generated";

/** One DNA letter near an exon boundary. */
export interface BoundaryLetter {
  readonly letter: string;
  /** Coding position, c. coordinate (1-based). */
  readonly position: number;
  /** Which three-letter word of the unchanged gene the letter belongs to. */
  readonly word: number;
}

/**
 * The letters either side of the point where one exon meets another, grouped
 * as the unchanged gene groups them. The two exons need not be neighbours:
 * pairing exon 44 with exon 51 shows what a deletion of 45-50 leaves.
 */
export interface Boundary {
  readonly left: Exon;
  readonly right: Exon;
  /** The last letters of the left exon, in reading order. */
  readonly before: readonly BoundaryLetter[];
  /** The first letters of the right exon, in reading order. */
  readonly after: readonly BoundaryLetter[];
  /** The word the left exon leaves unfinished, if it ends part-way through one. */
  readonly unfinishedWord: number | null;
  /** The word the right exon finishes, if it starts part-way through one. */
  readonly finishedWord: number | null;
  /** Whether the left exon's end matches the right exon's start. */
  readonly fits: boolean;
}

const wordOf = (position: number) => Math.floor((position - 1) / 3);

function letters(from: number, to: number): BoundaryLetter[] {
  const result: BoundaryLetter[] = [];
  for (let position = from; position <= to; position++) {
    const letter = CODING_SEQUENCE[position - 1];
    if (letter === undefined) {
      throw new RangeError(`c.${position} is outside the coding region`);
    }
    result.push({ letter, position, word: wordOf(position) });
  }
  return result;
}

/**
 * Reads the letters around the meeting point of two exons: `words` complete
 * words on each side, plus whatever part of a word each exon carries at the
 * edge.
 */
export function readBoundary(
  leftNumber: number,
  rightNumber: number,
  words = 2,
): Boundary {
  const left = getExon(leftNumber);
  const right = getExon(rightNumber);
  const carried = (3 - right.startPhase) % 3;
  return {
    left,
    right,
    before: letters(left.codingEnd - left.endPhase - 3 * words + 1, left.codingEnd),
    after: letters(right.codingStart, right.codingStart + carried + 3 * words - 1),
    unfinishedWord: left.endPhase === 0 ? null : wordOf(left.codingEnd),
    finishedWord: right.startPhase === 0 ? null : wordOf(right.codingStart),
    fits: left.endPhase === right.startPhase,
  };
}
