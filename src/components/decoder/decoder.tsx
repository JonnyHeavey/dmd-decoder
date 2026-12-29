"use client";

import { MotionConfig } from "motion/react";
import { Panel, PanelBody, PanelHeader } from "@/components/ui/panel";
import { useDeletionParam } from "@/hooks/use-deletion-param";
import { analyseDeletion, type DeletionAnalysis } from "@/lib/dmd/analysis";
import { EXON_COUNT, PROTEIN_LENGTH } from "@/lib/dmd/gene";
import { interpret } from "@/lib/dmd/interpretation";
import { describeDeletion, formatDeletion } from "@/lib/dmd/parse";
import { regionsInRange } from "@/lib/dmd/protein";
import { formatNumber, plural } from "@/lib/utils";
import { DeletionForm } from "./deletion-form";
import { GeneMap } from "./gene-map";
import { DeletedHatchDefs, JunctionView } from "./junction-view";
import { Primer } from "./primer";
import { ProteinView } from "./protein-view";
import { ReadingFrameView } from "./reading-frame-view";
import { ResultSummary } from "./result-summary";

export function Decoder() {
  const [deletion, setDeletion] = useDeletionParam();
  const analysis = deletion ? analyseDeletion(deletion) : null;

  return (
    <MotionConfig reducedMotion="user">
      <DeletedHatchDefs />
      <div className="space-y-5">
        <Panel
          aria-labelledby="input-title"
          className="border-border-strong shadow-[0_1px_2px_oklch(0.2_0.02_255/0.06),0_16px_40px_-16px_oklch(0.2_0.02_255/0.18)] dark:shadow-none"
        >
          <PanelHeader titleId="input-title" title="Which exons are deleted?" />
          <PanelBody className="space-y-6">
            <DeletionForm deletion={deletion} onChange={setDeletion} />
            <div className="border-t border-border pt-5">
              <p className="mb-3 text-[13px] font-medium text-muted-foreground">
                The DMD gene: {EXON_COUNT} exons
              </p>
              <GeneMap deletion={deletion} onSelect={setDeletion} />
            </div>
          </PanelBody>
        </Panel>

        {analysis ? (
          <Results key={formatDeletion(analysis.deletion)} analysis={analysis} />
        ) : (
          <Primer />
        )}
      </div>
    </MotionConfig>
  );
}

function Results({ analysis }: { analysis: DeletionAnalysis }) {
  const interpretation = interpret(analysis);
  const { upstream, downstream } = analysis;
  const protein = describeProtein(analysis);

  return (
    <div className="space-y-5" aria-live="polite">
      <ResultSummary analysis={analysis} interpretation={interpretation} />
      <Primer collapsed />

      {upstream && downstream ? (
        <>
          <Panel>
            <PanelHeader
              eyebrow="Step 1"
              title="Do the ends still fit?"
              description={`Each exon is drawn as a puzzle piece. Take out ${describeDeletion(analysis.deletion)} and exon ${upstream.number} has to join directly to exon ${downstream.number}.`}
            />
            <PanelBody>
              <JunctionView analysis={analysis} />
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHeader
              eyebrow="Step 2"
              title="How the message is read"
              description="These are the actual DNA letters on either side of the join. The cell reads them three at a time."
            />
            <PanelBody>
              <ReadingFrameView analysis={analysis} />
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHeader
              eyebrow="Step 3"
              title="What this means for the protein"
              description={protein.summary}
            />
            <PanelBody>
              <ProteinView analysis={analysis} figures={protein.figures} />
            </PanelBody>
          </Panel>
        </>
      ) : null}
    </div>
  );
}

interface ProteinDescription {
  /** Plain-language paragraph, free of positions and counts where possible. */
  summary: string;
  /** The exact figures, shown only on request. */
  figures: readonly (readonly [label: string, value: string])[];
}

/** Describes the expected protein from the computed effect. */
function describeProtein({ protein, outcome }: DeletionAnalysis): ProteinDescription {
  if (!protein) return { summary: "", figures: [] };
  const intro = "Dystrophin links the inside of a muscle cell to its outer membrane.";
  const fullLength = `${formatNumber(PROTEIN_LENGTH)} amino acids`;

  if (protein.kind === "shortened") {
    const share = Math.max(1, Math.round((protein.lostResidues / PROTEIN_LENGTH) * 100));
    const regions = regionsInRange(protein.missingFrom, protein.missingTo)
      .map((region) => region.name.toLowerCase())
      .join(" and ");
    return {
      summary: [
        `${intro} Because the frame is kept, the cell can read the message through to its normal end.`,
        `The protein is expected to be missing about ${share}% of its length, from the ${regions}.`,
        protein.junctionResidueChanged
          ? "One amino acid at the join is also different."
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
    // The frame is kept but the join spells a stop codon. This is a fact about
    // the sequence; how such a deletion behaves in a person is not predicted.
    return {
      summary: `${intro} Read letter by letter, this message spells a stop signal at the join. The reading-frame rule does not account for this, so what it means for the protein in practice needs a specialist's assessment.`,
      figures,
    };
  }
  return {
    summary: `${intro} Here the message is read normally up to the join, then the words are wrong and a stop signal ends production early. The end that anchors to the membrane is never coded for, and cells usually break down messages that stop early, so little or no dystrophin is typically produced.`,
    figures,
  };
}
