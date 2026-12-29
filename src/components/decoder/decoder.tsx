"use client";

import { ArrowUp } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Panel, PanelBody, PanelHeader } from "@/components/ui/panel";
import { useDeletionParam } from "@/hooks/use-deletion-param";
import { analyseDeletion, type DeletionAnalysis } from "@/lib/dmd/analysis";
import { EXON_COUNT } from "@/lib/dmd/gene";
import { interpret } from "@/lib/dmd/interpretation";
import { describeDeletion, formatDeletion } from "@/lib/dmd/parse";
import { formatNumber } from "@/lib/utils";
import { DeletionForm } from "./deletion-form";
import { GeneMap } from "./gene-map";
import { ReadingFrameView } from "./reading-frame-view";
import { ResultSummary } from "./result-summary";

// The puzzle is the only part that needs the animation library, and it only
// appears once there is a result, so its code is loaded on demand.
const JunctionView = dynamic(
  () => import("./junction-view").then((module) => module.JunctionView),
  { ssr: false, loading: () => <div className="h-72" aria-hidden="true" /> },
);

const INPUT_ID = "deletion-input";

/** From the end of a long result, go back to the input ready to type. */
function returnToInput() {
  const input = document.getElementById(INPUT_ID);
  input?.scrollIntoView({ block: "start" });
  const field = input?.querySelector("input");
  field?.focus({ preventScroll: true });
  field?.select();
}

/**
 * The page reads top to bottom as: choose a deletion, see what it means, then
 * see why. Each idea is introduced once, where it is first needed, so the
 * result itself relies on nothing beyond "dystrophin".
 */
export function Decoder() {
  const [deletion, setDeletion] = useDeletionParam();
  const analysis = deletion ? analyseDeletion(deletion) : null;

  return (
    <div className="space-y-5">
      <Panel
        id={INPUT_ID}
        aria-labelledby="input-title"
        className="scroll-mt-20 border-border-strong shadow-[0_1px_2px_oklch(0.2_0.02_255/0.06),0_16px_40px_-16px_oklch(0.2_0.02_255/0.18)] dark:shadow-none"
      >
        <PanelHeader
          titleId="input-title"
          title="Which exons are deleted?"
          action={
            <Link
              href="/about#limits"
              className="inline-flex rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground hover:border-border-strong hover:text-foreground"
            >
              Whole-exon deletions only
            </Link>
          }
        />
        <PanelBody className="space-y-6">
          <DeletionForm deletion={deletion} onChange={setDeletion} />
          <div className="border-t border-border pt-5">
            <p className="mb-3 text-[13px] font-medium text-muted-foreground">
              The {EXON_COUNT} exons, coloured by the part of dystrophin each one codes
              for
            </p>
            <GeneMap deletion={deletion} onSelect={setDeletion} />
          </div>
        </PanelBody>
      </Panel>

      {analysis ? (
        <Results key={formatDeletion(analysis.deletion)} analysis={analysis} />
      ) : null}
    </div>
  );
}

function Results({ analysis }: { analysis: DeletionAnalysis }) {
  const interpretation = interpret(analysis);
  const { upstream, downstream, removedNucleotides, remainder } = analysis;
  // Names the result it explains, so the heading makes sense on its own.
  const whyHeading =
    analysis.outcome === "out-of-frame"
      ? "Why this is an out-of-frame deletion"
      : analysis.protein?.kind === "truncated"
        ? "Why this in-frame deletion creates a stop signal"
        : "Why this is an in-frame deletion";

  return (
    <div className="space-y-5" aria-live="polite">
      <ResultSummary analysis={analysis} interpretation={interpretation} />

      {upstream && downstream ? (
        <section aria-labelledby="why-title" className="space-y-5 pt-6">
          <div className="px-1 sm:px-2">
            <h2 id="why-title" className="text-xl font-semibold tracking-tight">
              {whyHeading}
            </h2>
            <div className="mt-3 rounded-lg border border-border bg-surface px-4 py-3.5">
              <p className="font-mono text-[15px] font-medium tabular-nums">
                {formatNumber(removedNucleotides)} letters removed ={" "}
                {formatNumber(Math.floor(removedNucleotides / 3))} words{" "}
                {remainder === 0 ? (
                  <span className="whitespace-nowrap text-muted-foreground">
                    + nothing left over
                  </span>
                ) : (
                  <span className="inline-block rounded-[4px] bg-foreground px-1.5 py-0.5 whitespace-nowrap text-background">
                    + {remainder} left over
                  </span>
                )}
              </p>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-pretty text-muted-foreground">
                {interpretation.why}
              </p>
            </div>
          </div>

          <Panel>
            <PanelHeader
              eyebrow="The pieces"
              title="Which exons now have to join?"
              description={`Without ${describeDeletion(analysis.deletion)}, exon ${upstream.number} joins directly to exon ${downstream.number}.`}
            />
            <PanelBody>
              <JunctionView analysis={analysis} />
            </PanelBody>
          </Panel>

          <Panel>
            <PanelHeader
              eyebrow="The letters"
              title="How the letters are read at the join"
              description="The DNA letters either side of the join, in the three-letter words the cell reads."
            />
            <PanelBody>
              <ReadingFrameView analysis={analysis} />
            </PanelBody>
          </Panel>
        </section>
      ) : null}

      <div className="px-1 pt-4 sm:px-2">
        <Button onClick={returnToInput}>
          <ArrowUp />
          Try another deletion
        </Button>
      </div>

      <p className="max-w-2xl px-1 pt-2 text-[15px] leading-relaxed text-pretty text-muted-foreground sm:px-2">
        Your neuromuscular team or a genetic counsellor can tell you what this means for
        you or your child. For information and support from people who know these
        conditions, see the{" "}
        <Link
          href="/about#support"
          className="rounded-sm text-foreground underline decoration-border-strong underline-offset-4 hover:decoration-foreground"
        >
          support organisations
        </Link>
        .
      </p>
    </div>
  );
}
