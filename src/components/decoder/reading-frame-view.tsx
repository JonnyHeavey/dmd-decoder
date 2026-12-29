"use client";

import { type CSSProperties, type ReactNode, useState } from "react";
import { useElementWidth } from "@/hooks/use-element-width";
import {
  type Base,
  type Codon,
  type DeletionAnalysis,
  readJunction,
} from "@/lib/dmd/analysis";
import { isStop } from "@/lib/dmd/genetic-code";
import { cn, plural } from "@/lib/utils";

const CELL_PX = 22; // width of one letter

/** How many words to show either side of the join for a given width. */
function windowFor(width: number) {
  const cells = Math.floor(width / CELL_PX);
  const lead = cells >= 24 ? 3 : cells >= 18 ? 2 : 1;
  // Two spare cells: a split codon at the join, and the trailing ellipsis.
  const after = Math.min(9, Math.max(3, Math.floor((cells - lead * 3 - 4) / 3)));
  return { lead, window: after };
}

/**
 * Shows the real DNA letters either side of the join, grouped into the
 * three-letter words the cell would read. Both rows share one column grid, so
 * each letter sits directly above itself and only the grouping changes.
 */
export function ReadingFrameView({ analysis }: { analysis: DeletionAnalysis }) {
  const [containerRef, width] = useElementWidth<HTMLDivElement>();
  const [showAminoAcids, setShowAminoAcids] = useState(false);

  const reading = width === null ? null : readJunction(analysis, windowFor(width));

  return (
    <div ref={containerRef}>
      {reading ? (
        <Reading
          analysis={analysis}
          reading={reading}
          showAminoAcids={showAminoAcids}
          onToggleAminoAcids={setShowAminoAcids}
        />
      ) : (
        <div className="h-48" />
      )}
    </div>
  );
}

function Reading({
  analysis,
  reading,
  showAminoAcids,
  onToggleAminoAcids,
}: {
  analysis: DeletionAnalysis;
  reading: NonNullable<ReturnType<typeof readJunction>>;
  showAminoAcids: boolean;
  onToggleAminoAcids: (show: boolean) => void;
}) {
  const { upstream, downstream, normal, spliced, joinIndex, codonsToStop } = reading;
  const shifted = analysis.outcome === "out-of-frame";
  const stopIndex = spliced.findIndex((codon) => isStop(codon.translation));
  const continues = stopIndex === -1;
  const remaining = codonsToStop - (spliced.length - joinIndex - 1);

  // Column 0 is the first letter of the downstream exon.
  const column = (base: Base, row: "normal" | "spliced") =>
    row === "spliced" && base.position <= upstream.codingEnd
      ? base.position - upstream.codingEnd - 1
      : base.position - downstream.codingStart;

  const firstColumn = Math.min(
    column(spliced[0]?.bases[0] as Base, "spliced"),
    column(normal[0]?.bases[0] as Base, "normal"),
  );
  const lastColumn = Math.max(
    column(spliced.at(-1)?.bases[2] as Base, "spliced"),
    column(normal.at(-1)?.bases[2] as Base, "normal"),
  );
  const letterColumns = lastColumn - firstColumn + 1;
  const columns = letterColumns + (continues ? 2 : 0);
  const start = (codon: Codon, row: "normal" | "spliced") =>
    column(codon.bases[0], row) - firstColumn + 1;
  const span = (codon: Codon, row: "normal" | "spliced") =>
    `${start(codon, row)} / span 3`;

  const sideOf = (base: Base) =>
    base.exon === upstream.number
      ? "upstream"
      : base.position >= downstream.codingStart
        ? "downstream"
        : "removed";

  // The run of wrongly grouped words: from the join up to (not including) the stop.
  const misreadFrom = spliced[joinIndex];
  const misreadCount = (continues ? spliced.length : stopIndex) - joinIndex;
  const stopCodon = continues ? undefined : spliced[stopIndex];

  return (
    <div>
      <div className="-mx-5 overflow-x-auto px-5 pb-2 sm:-mx-6 sm:px-6">
        <div
          className="relative grid w-max min-w-full gap-y-1"
          style={{ gridTemplateColumns: `repeat(${columns}, ${CELL_PX}px)` }}
        >
          {/* The join: a line between the last upstream and first downstream letter,
              drawn beside each row's labels and letters but not its heading. */}
          {[2, 5].map((row) => (
            <div
              key={row}
              aria-hidden="true"
              className="pointer-events-none -my-0.5 border-l border-dashed border-foreground/40"
              style={{ gridColumn: -firstColumn + 1, gridRow: `${row} / span 2` }}
            />
          ))}

          <RowLabel columns={columns} row={1}>
            Unchanged gene
          </RowLabel>
          <SideLabels
            row={2}
            before={-firstColumn}
            columns={columns}
            left={`end of exon ${downstream.number - 1}`}
            leftClassName="text-subtle-foreground"
            right={`start of exon ${downstream.number}`}
          />
          {normal.map((codon) => (
            <CodonCell
              key={codon.bases[0].position}
              codon={codon}
              style={{ gridColumn: span(codon, "normal"), gridRow: 3 }}
              sideOf={sideOf}
              showAminoAcid={showAminoAcids}
            />
          ))}
          {continues ? <Ellipsis column={letterColumns + 1} row={3} /> : null}

          <RowLabel columns={columns} row={4} className="mt-5">
            After the deletion
          </RowLabel>
          <SideLabels
            row={5}
            before={-firstColumn}
            columns={columns}
            left={`end of exon ${upstream.number}`}
            leftClassName="text-upstream"
            right={`start of exon ${downstream.number}`}
          />
          {spliced.map((codon, index) => (
            <CodonCell
              key={codon.bases[0].position}
              codon={codon}
              style={{ gridColumn: span(codon, "spliced"), gridRow: 6 }}
              sideOf={sideOf}
              showAminoAcid={showAminoAcids}
              misread={shifted && index >= joinIndex}
            />
          ))}
          {continues ? <Ellipsis column={letterColumns + 1} row={6} /> : null}

          {/* What the second row shows, marked on the row itself */}
          {shifted && misreadFrom && misreadCount > 0 ? (
            <div
              className="mx-[2.5px] mt-1 border-t-2 border-foreground pt-1 text-[11px] leading-tight font-medium whitespace-nowrap"
              style={{
                gridColumn: `${start(misreadFrom, "spliced")} / span ${misreadCount * 3}`,
                gridRow: 7,
              }}
            >
              wrong words
            </div>
          ) : null}
          {stopCodon ? (
            <div
              className="mx-[2.5px] mt-1 rounded-[4px] bg-foreground py-0.5 text-center font-mono text-[10.5px] leading-4 font-semibold tracking-wide text-background"
              style={{ gridColumn: span(stopCodon, "spliced"), gridRow: 7 }}
            >
              STOP
            </div>
          ) : null}
        </div>
      </div>

      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-pretty">
        {shifted ? (
          <>
            <strong className="font-medium">Same letters, grouped differently.</strong>{" "}
            <span className="text-muted-foreground">
              Each letter of exon {downstream.number} sits directly below itself, but the
              three-letter words now start in a different place, so every word after the
              join is wrong
              {continues
                ? `. They stay wrong for ${plural(remaining, "more word")} until the cell reaches a stop signal.`
                : " until the cell reaches a stop signal."}
            </span>
          </>
        ) : stopCodon ? (
          <>
            <strong className="font-medium">
              Same grouping, but the join spells STOP.
            </strong>{" "}
            <span className="text-muted-foreground">
              The letters left at the end of exon {upstream.number} combine with the first
              letters of exon {downstream.number} into a word that means “stop”.
            </span>
          </>
        ) : (
          <>
            <strong className="font-medium">Same letters, same grouping.</strong>{" "}
            <span className="text-muted-foreground">
              Each word of exon {downstream.number} is read exactly as in the unchanged
              gene, and the instructions carry on to their normal end.
            </span>
          </>
        )}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border pt-4 text-xs text-muted-foreground">
        <Swatch className="bg-upstream-soft text-upstream">Exon {upstream.number}</Swatch>
        <Swatch className="bg-downstream-soft text-downstream">
          Exon {downstream.number}
        </Swatch>
        <Swatch className="bg-surface-muted text-subtle-foreground">
          Exon {downstream.number - 1} (deleted)
        </Swatch>
        <span className="flex items-center gap-1.5">
          <span
            className="h-3.5 border-l border-dashed border-foreground/50"
            aria-hidden="true"
          />
          The join
        </span>
        <label className="ml-auto flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={showAminoAcids}
            onChange={(event) => onToggleAminoAcids(event.target.checked)}
            className="size-3.5 accent-foreground"
          />
          Show amino acids
        </label>
      </div>
      {showAminoAcids ? (
        <p className="mt-2 text-xs leading-relaxed text-subtle-foreground">
          Under each word is the amino acid (protein building block) it stands for.
        </p>
      ) : null}
    </div>
  );
}

function RowLabel({
  columns,
  row,
  className,
  children,
}: {
  columns: number;
  row: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <p
      className={cn("text-[13px] font-medium text-foreground", className)}
      style={{ gridColumn: `1 / span ${columns}`, gridRow: row }}
    >
      {children}
    </p>
  );
}

/**
 * Names the exon on each side of the join, directly above its letters. The
 * left side differs between the two rows; the right side is the same exon.
 */
function SideLabels({
  row,
  before,
  columns,
  left,
  leftClassName,
  right,
}: {
  row: number;
  /** Letter columns to the left of the join. */
  before: number;
  columns: number;
  left: string;
  leftClassName: string;
  right: string;
}) {
  const labelClass = "flex text-[11px] leading-tight font-medium whitespace-nowrap";
  return (
    <>
      <span
        className={cn(labelClass, "justify-end pr-1.5", leftClassName)}
        style={{ gridColumn: `1 / span ${before}`, gridRow: row }}
      >
        {left}
      </span>
      <span
        className={cn(labelClass, "pl-1.5 text-downstream")}
        style={{ gridColumn: `${before + 1} / span ${columns - before}`, gridRow: row }}
      >
        {right}
      </span>
    </>
  );
}

function Ellipsis({ column, row }: { column: number; row: number }) {
  return (
    <span
      aria-hidden="true"
      className="flex h-7 items-center justify-center font-mono text-sm text-subtle-foreground"
      style={{ gridColumn: `${column} / span 2`, gridRow: row }}
    >
      ···
    </span>
  );
}

function Swatch({ className, children }: { className: string; children: ReactNode }) {
  return (
    <span className="flex items-center gap-1.5">
      <span
        className={cn(
          "rounded-[3px] px-1 font-mono text-[11px] leading-4 font-semibold",
          className,
        )}
        aria-hidden="true"
      >
        A
      </span>
      {children}
    </span>
  );
}

const LETTER_STYLE = {
  upstream: "bg-upstream-soft text-upstream",
  downstream: "bg-downstream-soft text-downstream",
  removed: "bg-surface-muted text-subtle-foreground",
} as const;

function CodonCell({
  codon,
  style,
  sideOf,
  showAminoAcid,
  misread = false,
}: {
  codon: Codon;
  style: CSSProperties;
  sideOf: (base: Base) => keyof typeof LETTER_STYLE;
  showAminoAcid: boolean;
  misread?: boolean;
}) {
  const stop = isStop(codon.translation);
  return (
    // The padding is the visible gap between words, in both rows.
    <div style={style} className="px-[2.5px]">
      <div
        className={cn(
          "relative flex overflow-hidden rounded-[5px]",
          // Drawn as an overlay so the letters' own backgrounds cannot cover it.
          "after:pointer-events-none after:absolute after:inset-0 after:rounded-[5px] after:border",
          stop || misread
            ? "after:border-2 after:border-foreground"
            : "after:border-foreground/30",
        )}
      >
        {codon.bases.map((base) => (
          <span
            key={base.position}
            className={cn(
              "flex h-7 flex-1 items-center justify-center font-mono text-[13px] font-semibold",
              LETTER_STYLE[sideOf(base)],
            )}
          >
            {base.letter}
          </span>
        ))}
      </div>
      {showAminoAcid && codon.translation.kind === "amino-acid" ? (
        <div
          className="mt-1 text-center font-mono text-[10.5px] leading-4 text-muted-foreground"
          title={codon.translation.name}
        >
          {codon.translation.abbreviation}
        </div>
      ) : null}
    </div>
  );
}
