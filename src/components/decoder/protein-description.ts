import type { DeletionAnalysis } from "@/lib/dmd/analysis";
import { PROTEIN_LENGTH } from "@/lib/dmd/gene";
import { regionsInRange } from "@/lib/dmd/protein";
import { formatNumber, plural } from "@/lib/utils";

export interface ProteinDescription {
  /** A plain-language paragraph for readers who want more than the picture. */
  readonly summary: string;
  /** The exact figures, shown only on request. */
  readonly figures: readonly (readonly [label: string, value: string])[];
}

/** Describes the expected protein from the computed effect. */
export function describeProtein({
  protein,
  outcome,
}: DeletionAnalysis): ProteinDescription {
  if (!protein) return { summary: "", figures: [] };
  const intro = "Dystrophin links the inside of a muscle cell to its outer membrane.";
  const fullLength = `${formatNumber(PROTEIN_LENGTH)} amino acids`;

  if (protein.kind === "shortened") {
    const share = Math.max(1, Math.round((protein.lostResidues / PROTEIN_LENGTH) * 100));
    const regions = regionsInRange(protein.missingFrom, protein.missingTo)
      .map((region) => region.plainName.toLowerCase())
      .join(" and ");
    return {
      summary: [
        `${intro} Here the cell can read the instructions through to their normal end, so both ends of the protein are present.`,
        `About ${share}% of its length is expected to be missing, from the ${regions}.`,
        protein.junctionResidueChanged
          ? "One building block at the join is also different."
          : "",
      ]
        .filter(Boolean)
        .join(" "),
      figures: [
        ["Full-length dystrophin", fullLength],
        ["Expected length", `${formatNumber(protein.length)} amino acids`],
        [
          "Missing",
          `${plural(protein.lostResidues, "amino acid")}, positions ${formatNumber(protein.missingFrom)}–${formatNumber(protein.missingTo)}`,
        ],
      ],
    };
  }

  const figures = [
    ["Full-length dystrophin", fullLength],
    ["Read normally", plural(protein.normalResidues, "amino acid")],
    ["Misread after the join", plural(protein.alteredResidues, "amino acid")],
    ["Stop signal", `after ${plural(protein.length, "amino acid")}`],
  ] as const;

  if (outcome === "in-frame") {
    // The words stay in step but the join spells a stop codon. This is a fact
    // about the sequence; how such a deletion behaves in a person is not predicted.
    return {
      summary: `${intro} Read letter by letter, these instructions spell a stop signal at the join. The reading-frame rule does not account for this, so what it means for the protein in practice needs a specialist's assessment.`,
      figures,
    };
  }
  return {
    summary: `${intro} Here the instructions are read normally up to the join, then the words are wrong and a stop signal ends production early. The end that anchors to the membrane is never reached, and cells usually destroy instructions that stop early, so little or no dystrophin is typically produced.`,
    figures,
  };
}
