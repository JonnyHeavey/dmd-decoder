"use client";

import { Check, Link as LinkIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { DeletionAnalysis } from "@/lib/dmd/analysis";
import { type Interpretation, RULE_CAVEAT } from "@/lib/dmd/interpretation";
import { describeDeletion } from "@/lib/dmd/parse";
import { formatNumber } from "@/lib/utils";

interface ResultSummaryProps {
  analysis: DeletionAnalysis;
  interpretation: Interpretation;
}

export function ResultSummary({ analysis, interpretation }: ResultSummaryProps) {
  const { removedNucleotides, remainder, upstream, downstream } = analysis;
  const hasJunction = upstream !== null && downstream !== null;

  return (
    <section
      aria-labelledby="result-title"
      className="rounded-panel border border-border-strong bg-surface shadow-panel"
    >
      <div className="flex items-start justify-between gap-4 px-5 pt-5 sm:px-6 sm:pt-6">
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
        </div>
        <CopyLinkButton />
      </div>

      <div className="space-y-2 px-5 pt-3 pb-5 sm:px-6 sm:pb-6">
        <p className="max-w-2xl leading-relaxed text-pretty text-muted-foreground">
          {interpretation.frame}
        </p>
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
          {RULE_CAVEAT}{" "}
          <Link
            href="/about#limits"
            className="rounded-sm text-foreground underline decoration-border-strong underline-offset-4 hover:decoration-foreground"
          >
            What this tool cannot tell you
          </Link>
        </p>
      </div>

      <dl className="grid grid-cols-1 divide-y divide-border border-t border-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <Fact label="Letters removed" value={formatNumber(removedNucleotides)} />
        <Fact
          label="Divided into words of three"
          value={`${formatNumber(Math.floor(removedNucleotides / 3))} words`}
          detail={
            remainder === 0
              ? "nothing left over"
              : `${remainder} ${remainder === 1 ? "letter" : "letters"} left over`
          }
        />
        <Fact
          label="New join"
          value={
            hasJunction ? `Exon ${upstream.number} → exon ${downstream.number}` : "None"
          }
          detail={hasJunction ? undefined : "no exon on one side"}
        />
      </dl>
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

function Fact({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail?: string;
}) {
  return (
    <div className="px-5 py-3.5 sm:px-6">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 font-mono text-[15px] font-medium tabular-nums">
        {value}
        {detail ? (
          <span className="ml-2 font-sans text-xs font-normal text-muted-foreground">
            {detail}
          </span>
        ) : null}
      </dd>
    </div>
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
