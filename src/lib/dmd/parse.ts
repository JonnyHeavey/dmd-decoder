import { type DeletionRange, InvalidDeletionError } from "./analysis";
import { EXON_COUNT } from "./gene";

/**
 * Reads a deletion the way it tends to be written in reports and letters:
 * "45-50", "exons 45 to 50", "del ex45_ex50", "deletion of exon 51".
 *
 * Only exon numbers are understood. Returns null for empty input and throws
 * InvalidDeletionError with a user-facing message for anything else it cannot
 * interpret.
 */
export function parseDeletion(text: string): DeletionRange | null {
  const trimmed = text.trim();
  if (trimmed === "") return null;

  const numbers = trimmed.match(/\d+/g)?.map(Number) ?? [];
  if (numbers.length === 0 || numbers.length > 2) {
    throw new InvalidDeletionError(
      "Enter one exon number, or a first and last exon such as 45-50.",
    );
  }

  const [first, last = first] = numbers as [number, number?];
  const start = Math.min(first, last);
  const end = Math.max(first, last);
  if (start < 1 || end > EXON_COUNT) {
    throw new InvalidDeletionError(`The DMD gene has exons 1 to ${EXON_COUNT}.`);
  }
  return { start, end };
}

/** Compact form used in the URL and headings: "45-50", or "51" for one exon. */
export function formatDeletion({ start, end }: DeletionRange): string {
  return start === end ? String(start) : `${start}-${end}`;
}

/** Human-readable label: "exons 45–50" or "exon 51". */
export function describeDeletion({ start, end }: DeletionRange): string {
  return start === end ? `exon ${start}` : `exons ${start}–${end}`;
}
