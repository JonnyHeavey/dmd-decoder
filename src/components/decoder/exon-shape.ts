import type { Phase } from "@/lib/dmd/gene";

/**
 * Geometry for the "puzzle piece" exon tiles.
 *
 * The edge of a tile shows where the exon boundary falls within a three-letter
 * codon. A boundary between codons is flat. A boundary one letter into a codon
 * is a point on the right edge with a matching notch on the next exon's left
 * edge; two letters in is the mirror image. Neighbouring tiles therefore nest
 * exactly when the first exon's end phase equals the second one's start phase,
 * which is the reading-frame rule drawn as a shape.
 */
export const TILE = { width: 58, height: 60, cap: 15, gap: 5 } as const;
export const PITCH = TILE.width + TILE.gap;

/** How far the right edge sticks out (+) or cuts in (-) at mid-height. */
function rightOffset(endPhase: Phase): number {
  return endPhase === 1 ? TILE.cap : endPhase === 2 ? -TILE.cap : 0;
}

/** How far the left edge sticks out (+) or cuts in (-) at mid-height. */
function leftOffset(startPhase: Phase): number {
  return startPhase === 2 ? TILE.cap : startPhase === 1 ? -TILE.cap : 0;
}

export function tilePath(startPhase: Phase, endPhase: Phase): string {
  const { width, height } = TILE;
  const mid = height / 2;
  const right = rightOffset(endPhase);
  const left = leftOffset(startPhase);
  return [
    "M0 0",
    `H${width}`,
    right === 0 ? `V${height}` : `L${width + right} ${mid} L${width} ${height}`,
    "H0",
    left === 0 ? "Z" : `L${-left} ${mid} Z`,
  ].join(" ");
}

/**
 * Extra space needed between two tiles so that mismatched edges touch rather
 * than overlap. Zero when the edges nest (or leave a hole).
 */
export function junctionClearance(endPhase: Phase, startPhase: Phase): number {
  return Math.max(0, rightOffset(endPhase) + leftOffset(startPhase));
}

/**
 * The space between two tiles that have been brought together, as a closed
 * path. `left` is the x of the first tile's right body edge and `right` the x
 * of the second tile's left body edge. For edges that nest this is a thin,
 * even strip; for edges that do not, it is the hole or wedge the eye should
 * land on.
 */
export function junctionGapPath(
  endPhase: Phase,
  startPhase: Phase,
  left: number,
  right: number,
): string {
  const { height } = TILE;
  const mid = height / 2;
  return [
    `M${left} 0`,
    `L${left + rightOffset(endPhase)} ${mid}`,
    `L${left} ${height}`,
    `H${right}`,
    `L${right - leftOffset(startPhase)} ${mid}`,
    `L${right} 0`,
    "Z",
  ].join(" ");
}
