"use client";

import { Check, Info, Link as LinkIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { DeletionAnalysis } from "@/lib/dmd/analysis";
import {
  type Interpretation,
  MISMATCH_NOTE,
  RULE_CAVEAT_BODY,
  RULE_CAVEAT_LEAD,
} from "@/lib/dmd/interpretation";
import { describeDeletion } from "@/lib/dmd/parse";
import { describeProtein } from "./protein-description";
import { ProteinView } from "./protein-view";

interface ResultSummaryProps {
  analysis: DeletionAnalysis;
  interpretation: Interpretation;
}

const linkClass =
  "rounded-sm text-foreground underline decoration-border-strong underline-offset-4 hover:decoration-foreground";

/**
 * The answer, in the order a reader needs it: what the deletion usually means,
 * the term for it, the condition it is associated with and how far to trust
 * that, and only then the picture.
 */
export function ResultSummary({ analysis, interpretation }: ResultSummaryProps) {
  return (
    <section
      aria-labelledby="result-title"
      className="rounded-panel border border-border-strong bg-surface shadow-panel"
    >
      <div className="flex flex-col items-start gap-3 px-5 pt-5 sm:flex-row sm:justify-between sm:gap-4 sm:px-6 sm:pt-6">
        <div>
          <p className="text-[13px] font-medium text-muted-foreground">
            Deletion of {describeDeletion(analysis.deletion)}
          </p>
          <h2
            id="result-title"
            className="mt-1.5 text-2xl font-semibold tracking-tight text-balance sm:text-[28px]"
          >
            {interpretation.headline}
          </h2>
          <p className="mt-2 max-w-2xl text-[17px] leading-relaxed text-pretty">
            {interpretation.summary}
            {interpretation.term ? (
              <>
                {" "}
                {interpretation.term}{" "}
                <Link href="/key-terms#frame" className={linkClass}>
                  What that means
                </Link>
              </>
            ) : null}
          </p>
        </div>
        <CopyLinkButton />
      </div>

      <div className="space-y-3 px-5 pt-5 sm:px-6">
        <p className="max-w-2xl leading-relaxed font-medium text-pretty">
          {interpretation.association}
        </p>
        {interpretation.notes.map((note) => (
          <p key={note} className="max-w-2xl leading-relaxed text-pretty">
            {note}
          </p>
        ))}
        <div className="flex gap-3 rounded-lg border border-border bg-surface-muted px-4 py-3.5">
          <Info
            className="mt-1 size-4 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
          <p className="leading-relaxed text-pretty">
            <strong className="font-semibold">{RULE_CAVEAT_LEAD}</strong>{" "}
            {RULE_CAVEAT_BODY}{" "}
            {interpretation.typicalCondition ? `${MISMATCH_NOTE} ` : null}
            <Link href="/about#limits" className={linkClass}>
              What this tool cannot tell you
            </Link>
          </p>
        </div>
      </div>

      {analysis.protein ? (
        <div className="px-5 pt-7 sm:px-6">
          <ProteinView analysis={analysis} description={describeProtein(analysis)} />
        </div>
      ) : null}

      <p className="mt-5 border-t border-border px-5 py-2.5 text-xs text-subtle-foreground sm:mt-6 sm:px-6">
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
