import { ChevronRight } from "lucide-react";
import type { DeletionAnalysis, ProteinEffect } from "@/lib/dmd/analysis";
import { PROTEIN_LENGTH } from "@/lib/dmd/gene";
import { PROTEIN_REGIONS, type ProteinRegion } from "@/lib/dmd/protein";
import { cn, formatNumber, plural } from "@/lib/utils";
import { REGION_FILL } from "./gene-map";

const percent = (residues: number) => `${(residues / PROTEIN_LENGTH) * 100}%`;

/** The part of each region that falls inside an amino-acid range. */
function clip(from: number, to: number) {
  return PROTEIN_REGIONS.flatMap((region) => {
    const start = Math.max(region.from, from);
    const end = Math.min(region.to, to);
    return end >= start ? [{ region, residues: end - start + 1 }] : [];
  });
}

function Segments({ from, to }: { from: number; to: number }) {
  return clip(from, to).map(({ region, residues }) => (
    <div
      key={region.id}
      className={cn("h-full basis-0", REGION_FILL[region.id])}
      style={{ flexGrow: residues }}
    />
  ));
}

function Bar({
  label,
  detail,
  children,
}: {
  label: string;
  detail: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-3">
        <p className="text-[13px] font-medium">{label}</p>
        <p className="font-mono text-xs text-muted-foreground tabular-nums">{detail}</p>
      </div>
      <div className="flex h-7 w-full items-stretch">{children}</div>
    </div>
  );
}

interface ProteinViewProps {
  analysis: DeletionAnalysis;
  /** Exact figures behind the picture, shown only on request. */
  figures: readonly (readonly [label: string, value: string])[];
}

export function ProteinView({ analysis, figures }: ProteinViewProps) {
  const { protein } = analysis;
  if (!protein) return null;

  return (
    <div>
      <div className="mb-2 flex justify-between text-xs text-muted-foreground">
        <span>← holds the muscle’s inner scaffolding</span>
        <span className="text-right">anchors to the cell membrane →</span>
      </div>

      <div className="space-y-5">
        <Bar
          label="Full-length dystrophin"
          detail={`${formatNumber(PROTEIN_LENGTH)} amino acids`}
        >
          <div className="relative flex h-full w-full overflow-hidden rounded-md">
            <Segments from={1} to={PROTEIN_LENGTH} />
            {protein.kind === "shortened" ? (
              <div
                className="hatch absolute inset-y-0 bg-surface/70 ring-1 ring-foreground/60 ring-inset"
                style={{
                  left: percent(protein.missingFrom - 1),
                  width: percent(protein.lostResidues),
                  minWidth: 3,
                }}
              />
            ) : null}
          </div>
        </Bar>

        {protein.kind === "shortened" ? (
          <ShortenedBar protein={protein} />
        ) : (
          <TruncatedBar protein={protein} />
        )}
      </div>

      <ul className="mt-5 grid gap-x-6 gap-y-2 border-t border-border pt-4 sm:grid-cols-2">
        {PROTEIN_REGIONS.map((region) => (
          <RegionKey key={region.id} region={region} />
        ))}
      </ul>

      <details className="group mt-4">
        <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 rounded-sm text-xs text-muted-foreground hover:text-foreground [&::-webkit-details-marker]:hidden">
          <ChevronRight className="size-3.5 transition-transform group-open:rotate-90" />
          Show the numbers
        </summary>
        <dl className="mt-3 grid gap-x-8 gap-y-2 text-xs sm:grid-cols-2">
          {figures.map(([label, value]) => (
            <div
              key={label}
              className="flex justify-between gap-4 border-b border-border pb-2"
            >
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="font-mono tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </details>
    </div>
  );
}

function ShortenedBar({
  protein,
}: {
  protein: Extract<ProteinEffect, { kind: "shortened" }>;
}) {
  return (
    <Bar label="Expected with this deletion" detail="shorter, with both ends present">
      <div
        className="flex h-full overflow-hidden rounded-l-md"
        style={{ width: percent(protein.missingFrom - 1) }}
      >
        <Segments from={1} to={protein.missingFrom - 1} />
      </div>
      <div className="w-0.5 shrink-0 bg-foreground" title="Where the two parts join" />
      <div
        className="flex h-full overflow-hidden rounded-r-md"
        style={{ width: percent(PROTEIN_LENGTH - protein.missingTo) }}
      >
        <Segments from={protein.missingTo + 1} to={PROTEIN_LENGTH} />
      </div>
    </Bar>
  );
}

/**
 * An early stop rarely leaves a stable, shorter protein: cells usually break
 * the message down. So the part the message still codes for is drawn faded
 * and outlined, never as a solid bar that could be read as "58% of the
 * protein is made".
 */
function TruncatedBar({
  protein,
}: {
  protein: Extract<ProteinEffect, { kind: "truncated" }>;
}) {
  return (
    <div>
      <Bar label="Expected with this deletion" detail="usually little or no dystrophin">
        <div
          className="relative flex h-full shrink-0 overflow-hidden rounded-l-md"
          style={{ width: percent(protein.normalResidues) }}
        >
          <div className="flex h-full w-full opacity-25">
            <Segments from={1} to={protein.normalResidues} />
          </div>
          <div className="absolute inset-0 rounded-l-md border border-r-0 border-dashed border-foreground/50" />
        </div>
        {protein.alteredResidues > 0 ? (
          <div
            className="hatch h-full shrink-0 border-y border-dashed border-foreground/50 opacity-60"
            style={{ width: percent(protein.alteredResidues), minWidth: 4 }}
            title={plural(protein.alteredResidues, "misread amino acid")}
          />
        ) : null}
        <div className="w-1 shrink-0 rounded-r-sm bg-foreground" title="Stop signal" />
        <div className="ml-1 flex h-full min-w-0 flex-1 items-center justify-center rounded-md border border-dashed border-border-strong">
          <span className="truncate px-2 text-[11px] text-subtle-foreground">
            never coded for
          </span>
        </div>
      </Bar>
      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
        The faded section is what the message still spells out, up to the stop signal
        after {formatNumber(protein.length)} of {formatNumber(PROTEIN_LENGTH)} amino
        acids. It is drawn faded because cells usually break down a message that stops
        early, rather than making a shorter protein from it.
      </p>
    </div>
  );
}

function RegionKey({ region }: { region: ProteinRegion }) {
  return (
    <li className="flex gap-2.5 text-xs leading-snug">
      <span
        className={cn("mt-0.5 size-2.5 shrink-0 rounded-[2px]", REGION_FILL[region.id])}
        aria-hidden="true"
      />
      <span>
        <span className="font-medium text-foreground">{region.name}.</span>{" "}
        <span className="text-muted-foreground">{region.role}</span>
      </span>
    </li>
  );
}
