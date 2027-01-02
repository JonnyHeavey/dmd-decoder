"use client";

import { ArrowUp, ChevronRight } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Panel, PanelBody, PanelHeader } from "@/components/ui/panel";
import { useDeletionParam } from "@/hooks/use-deletion-param";
import { analyseDeletion, type DeletionAnalysis } from "@/lib/dmd/analysis";
import { EXON_COUNT } from "@/lib/dmd/gene";
import { interpret } from "@/lib/dmd/interpretation";
import { describeDeletion, formatDeletion } from "@/lib/dmd/parse";
import { SUPPORT_ORGANISATIONS } from "@/lib/support";
import { cn, formatNumber } from "@/lib/utils";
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

const linkClass =
  "rounded-sm text-foreground underline decoration-border-strong underline-offset-4 hover:decoration-foreground";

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
 * see why, then where to go next. Each idea is introduced where it is first
 * needed, and the deeper detail is there for anyone who asks for it.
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
        <PanelHeader titleId="input-title" title="Which exons are deleted?" />
        <PanelBody className="space-y-6">
          <DeletionForm deletion={deletion} onChange={setDeletion} />
          <div className="border-t border-border pt-5">
            <p className="mb-3 text-[13px] font-medium text-muted-foreground">
              The {EXON_COUNT} exons, coloured by the part of dystrophin each one codes
              for
            </p>
            <GeneMap deletion={deletion} onSelect={setDeletion} />
          </div>
          <p className="border-t border-border pt-4 text-sm leading-relaxed text-pretty text-muted-foreground">
            Whole-exon deletions only. Duplications and changes within an exon are not
            covered.{" "}
            <Link href="/about#limits" className={linkClass}>
              What this does not cover
            </Link>
          </p>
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
  const { upstream, downstream, removedNucleotides, remainder, deletion } = analysis;
  const [showLetters, setShowLetters] = useState(false);
  const single = deletion.start === deletion.end;
  const what = describeDeletion(deletion);
  // States the reason itself, so the heading makes sense on its own.
  const whyHeading =
    analysis.outcome === "out-of-frame"
      ? "Why: the missing letters do not divide into threes"
      : analysis.protein?.kind === "truncated"
        ? "Why: the letters divide into threes, but the join spells a stop signal"
        : "Why: the missing letters divide exactly into threes";

  return (
    <div className="space-y-5" aria-live="polite">
      <ResultSummary analysis={analysis} interpretation={interpretation} />

      {upstream && downstream ? (
        <section aria-labelledby="why-title" className="space-y-5 pt-6">
          <div className="px-1 sm:px-2">
            <h2 id="why-title" className="text-xl font-semibold tracking-tight">
              {whyHeading}
            </h2>
            <p className="mt-3 max-w-2xl leading-relaxed text-pretty">
              The cell reads the gene’s letters three at a time, like three-letter words.
            </p>
            <p className="mt-3 rounded-lg border border-border bg-surface px-4 py-3.5 font-mono text-[15px] leading-relaxed font-medium tabular-nums">
              {what.charAt(0).toUpperCase()}
              {what.slice(1)} {single ? "holds" : "hold"}{" "}
              {formatNumber(removedNucleotides)} letters
              <br />= {formatNumber(Math.floor(removedNucleotides / 3))} words, with{" "}
              {remainder === 0 ? (
                <span className="whitespace-nowrap">nothing left over</span>
              ) : (
                <span className="inline-block rounded-[4px] bg-foreground px-1.5 py-0.5 whitespace-nowrap text-background">
                  {remainder} {remainder === 1 ? "letter" : "letters"} left over
                </span>
              )}
            </p>
            <p className="mt-3 max-w-2xl leading-relaxed text-pretty">
              {interpretation.why}
            </p>
          </div>

          <Panel>
            <PanelHeader
              title="How the exons fit together"
              description={
                <>
                  An exon does not always end on a complete word. Its edge shows where it
                  stops, and the next exon is shaped to finish the word, so in the normal
                  gene every neighbour fits.
                  <span className="mt-2 block">
                    Without {what}, exon {upstream.number} has to join exon{" "}
                    {downstream.number}. They were never neighbours.
                  </span>
                </>
              }
            />
            <PanelBody>
              <JunctionView analysis={analysis} />
            </PanelBody>
          </Panel>

          <div>
            <button
              type="button"
              aria-expanded={showLetters}
              onClick={() => setShowLetters((shown) => !shown)}
              className="inline-flex items-center gap-1.5 rounded-sm px-1 text-[15px] font-medium text-muted-foreground hover:text-foreground sm:px-2"
            >
              <ChevronRight
                className={cn("size-4 transition-transform", showLetters && "rotate-90")}
              />
              See the actual letters at the join
            </button>
            {showLetters ? (
              <Panel className="mt-3">
                <PanelHeader
                  title="How the letters are read at the join"
                  description="The DNA letters either side of the join, in the three-letter words the cell reads."
                />
                <PanelBody>
                  <ReadingFrameView analysis={analysis} />
                </PanelBody>
              </Panel>
            ) : null}
          </div>
        </section>
      ) : null}

      <section aria-labelledby="next-title" className="px-1 pt-6 sm:px-2">
        <h2 id="next-title" className="text-xl font-semibold tracking-tight">
          Where to go from here
        </h2>
        <ul className="mt-3 max-w-2xl list-disc space-y-2 pl-5 leading-relaxed text-pretty marker:text-subtle-foreground">
          <li>
            A neuromuscular team or genetic counsellor can say what a deletion means for a
            particular person.
          </li>
          <li>
            For information and support:{" "}
            {SUPPORT_ORGANISATIONS.map(({ label, href }, index) => (
              <span key={href}>
                {index > 0 ? ", " : null}
                <a href={href} target="_blank" rel="noreferrer" className={linkClass}>
                  {label}
                </a>
              </span>
            ))}
            .
          </li>
          <li>
            New to the terms used here?{" "}
            <Link href="/key-terms" className={linkClass}>
              Key terms
            </Link>
          </li>
        </ul>
        <Button className="mt-5" onClick={returnToInput}>
          <ArrowUp />
          Try another deletion
        </Button>
      </section>
    </div>
  );
}
