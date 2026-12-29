"use client";

import { Check, Link as LinkIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { DeletionAnalysis } from "@/lib/dmd/analysis";
import {
  type Interpretation,
  MISMATCH_NOTE,
  RULE_CAVEAT,
} from "@/lib/dmd/interpretation";
import { describeDeletion } from "@/lib/dmd/parse";
import { describeProtein } from "./protein-description";
import { ProteinView } from "./protein-view";

interface ResultSummaryProps {
  analysis: DeletionAnalysis;
  interpretation: Interpretation;
}

export function ResultSummary({ analysis, interpretation }: ResultSummaryProps) {
  return (
    <section
      aria-labelledby="result-title"
      className="rounded-panel border border-border-strong bg-surface shadow-panel"
    >
      <div className="flex flex-col items-start gap-3 px-5 pt-5 sm:flex-row sm:justify-between sm:gap-4 sm:px-6 sm:pt-6">
        <div>
          <p className="font-mono text-[11px] font-medium tracking-wider text-subtle-foreground uppercase">
            Deletion of {describeDeletion(analysis.deletion)}
          </p>
          <h2
            id="result-title"
            className="mt-1.5 text-2xl font-semibold tracking-tight text-balance sm:text-[28px]"
          >
            {interpretation.verdict}
          </h2>
          {interpretation.consequence ? (
            <p className="mt-2 max-w-2xl text-[17px] leading-relaxed text-pretty">
              {interpretation.consequence}
            </p>
          ) : null}
        </div>
        <CopyLinkButton />
      </div>

      {analysis.protein ? (
        <div className="px-5 pt-6 sm:px-6">
          <ProteinView analysis={analysis} description={describeProtein(analysis)} />
        </div>
      ) : null}

      <div className="space-y-2 px-5 pt-5 pb-5 sm:px-6 sm:pb-6">
        {interpretation.explanation ? (
          <p className="max-w-2xl leading-relaxed text-pretty text-muted-foreground">
            {interpretation.explanation}
          </p>
        ) : null}
        <p className="max-w-2xl leading-relaxed font-medium text-pretty">
          {interpretation.association}
        </p>
        {interpretation.notes.map((note) => (
          <p
            key={note}
            className="max-w-2xl text-sm leading-relaxed text-pretty text-muted-foreground"
          >
            {note}
          </p>
        ))}
        <p className="max-w-2xl border-l-2 border-border-strong pl-3 text-sm leading-relaxed text-pretty text-muted-foreground">
          {RULE_CAVEAT} {interpretation.typicalCondition ? `${MISMATCH_NOTE} ` : null}
          <Link
            href="/about#limits"
            className="rounded-sm text-foreground underline decoration-border-strong underline-offset-4 hover:decoration-foreground"
          >
            What this tool cannot tell you
          </Link>
        </p>
      </div>

      <p className="border-t border-border px-5 py-2.5 text-xs text-subtle-foreground sm:px-6">
        Worked out from the NCBI reference sequence for the DMD gene (NM_004006.3).{" "}
        <Link
          href="/about#sources"
          className="rounded-sm underline decoration-border-strong underline-offset-4 hover:text-foreground"
        >
          Sources
        </Link>
      </p>
    </section>
  );
}

function CopyLinkButton() {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard access can be denied; the address bar already holds the link.
    }
  }

  return (
    <Button size="sm" onClick={copy} aria-live="polite">
      {copied ? <Check /> : <LinkIcon />}
      {copied ? "Copied" : "Copy link"}
    </Button>
  );
}
