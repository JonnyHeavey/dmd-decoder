import { type Exon, PROTEIN_LENGTH } from "./gene";

/**
 * Functional regions of dystrophin, by amino-acid position.
 *
 * Boundaries follow the UniProt annotations for human dystrophin (P11532):
 * the actin-binding region (1-240), the 24 spectrin repeats (ending at 3040),
 * and the WW (3055-3088) and ZZ (3308-3364) domains that bracket the
 * dystroglycan-binding region. Different sources draw these lines a few
 * residues apart, so the UI describes them as approximate.
 */
export type RegionId = "actin-binding" | "rod" | "cysteine-rich" | "c-terminal";

export interface ProteinRegion {
  readonly id: RegionId;
  readonly name: string;
  /** Everyday label for places where the technical name would get in the way. */
  readonly plainName: string;
  /** One-line plain-language description of what the region does. */
  readonly role: string;
  /** First and last amino acid, 1-based inclusive. */
  readonly from: number;
  readonly to: number;
}

export const PROTEIN_REGIONS: readonly ProteinRegion[] = [
  {
    id: "actin-binding",
    name: "Actin-binding end",
    plainName: "Scaffold-gripping end",
    role: "Grips the muscle cell's internal scaffolding (actin).",
    from: 1,
    to: 240,
  },
  {
    id: "rod",
    name: "Central rod",
    plainName: "Middle rod",
    role: "A long, flexible middle section made of 24 repeating units.",
    from: 241,
    to: 3054,
  },
  {
    id: "cysteine-rich",
    name: "Dystroglycan-binding region",
    plainName: "Membrane anchor",
    role: "Anchors the protein to the muscle cell's outer membrane.",
    from: 3055,
    to: 3364,
  },
  {
    id: "c-terminal",
    name: "C-terminal end",
    plainName: "Tail end",
    role: "Connects to partner proteins at the membrane.",
    from: 3365,
    to: PROTEIN_LENGTH,
  },
];

export function regionAtResidue(residue: number): ProteinRegion {
  const region = PROTEIN_REGIONS.find((r) => residue >= r.from && residue <= r.to);
  if (!region) throw new RangeError(`No amino acid ${residue} in dystrophin`);
  return region;
}

/** Regions overlapping an inclusive amino-acid range, in protein order. */
export function regionsInRange(from: number, to: number): ProteinRegion[] {
  return PROTEIN_REGIONS.filter((r) => r.from <= to && r.to >= from);
}

/** The region that the middle of an exon codes for (used to tint the map). */
export function regionOfExon(exon: Exon): ProteinRegion {
  const midpoint = (exon.codingStart + exon.codingEnd) / 2;
  const residue = Math.min(PROTEIN_LENGTH, Math.max(1, Math.ceil(midpoint / 3)));
  return regionAtResidue(residue);
}
