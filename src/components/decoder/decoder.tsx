"use client";

import { MotionConfig } from "motion/react";
import { Panel, PanelBody, PanelHeader } from "@/components/ui/panel";
import { useDeletionParam } from "@/hooks/use-deletion-param";
import { analyseDeletion, type DeletionAnalysis, readJunction } from "@/lib/dmd/analysis";
import { EXON_COUNT, PROTEIN_LENGTH } from "@/lib/dmd/gene";
import { interpret } from "@/lib/dmd/interpretation";
import { describeDeletion, formatDeletion } from "@/lib/dmd/parse";
import { regionsInRange } from "@/lib/dmd/protein";
import { formatNumber, plural } from "@/lib/utils";
import { DeletionForm } from "./deletion-form";
import { GeneMap } from "./gene-map";
import { DeletedHatchDefs, JunctionView } from "./junction-view";
import { Limits } from "./limits";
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
        <Panel aria-labelledby="input-title">
          <PanelHeader
            titleId="input-title"
            title="Which exons are deleted?"
            description="You will find this in the genetic report, written something like “deletion of exons 45–50”. For a single exon, fill in just the first box."
          />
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

        <Limits />
      </div>
    </MotionConfig>
  );
}

function Results({ analysis }: { analysis: DeletionAnalysis }) {
  const interpretation = interpret(analysis);
  const reading = readJunction(analysis);
  const { upstream, downstream } = analysis;

  return (
    <div className="space-y-5" aria-live="polite">
      <ResultSummary analysis={analysis} interpretation={interpretation} />

      {reading && upstream && downstream ? (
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
              <ReadingFrameView analysis={analysis} reading={reading} />
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHeader
              eyebrow="Step 3"
              title="What this means for the protein"
              description={describeProtein(analysis)}
            />
            <PanelBody>
              <ProteinView analysis={analysis} />
            </PanelBody>
          </Panel>
        </>
      ) : null}
    </div>
  );
}

/** One paragraph describing the expected protein, built from the computed effect. */
function describeProtein({ protein, outcome }: DeletionAnalysis): string {
  if (!protein) return "";

  if (protein.kind === "shortened") {
    const share = Math.max(1, Math.round((protein.lostResidues / PROTEIN_LENGTH) * 100));
    const regions = regionsInRange(protein.missingFrom, protein.missingTo)
      .map((region) => region.name.toLowerCase())
      .join(" and ");
    return [
      `Dystrophin links the inside of a muscle cell to its outer membrane. Because the frame is kept, the cell can read the message through to its normal end.`,
      `The protein is expected to be missing ${plural(protein.lostResidues, "amino acid")} (about ${share}% of its length, positions ${formatNumber(protein.missingFrom)}–${formatNumber(protein.missingTo)}) from the ${regions}.`,
      protein.junctionResidueChanged
        ? "One amino acid at the join is also different."
        : "",
    ]
      .filter(Boolean)
      .join(" ");
  }

  const intro = "Dystrophin links the inside of a muscle cell to its outer membrane.";
  if (outcome === "in-frame") {
    // The frame is kept but the join spells a stop codon. This is a fact about
    // the sequence; how such a deletion behaves in a person is not predicted.
    return `${intro} Read letter by letter, this message spells a stop signal at the join, after the first ${plural(protein.normalResidues, "amino acid")}. The reading-frame rule does not account for this, so what it means for the protein in practice needs a specialist's assessment.`;
  }
  const misread =
    protein.alteredResidues === 0
      ? "then a stop signal at the join ends production"
      : `the next ${formatNumber(protein.alteredResidues)} are misread, and then a stop signal ends production`;
  return `${intro} Here the first ${plural(protein.normalResidues, "amino acid")} are normal, ${misread}. The end that anchors to the membrane is never coded for, and cells usually break down messages that stop early, so little or no dystrophin is typically produced.`;
}
