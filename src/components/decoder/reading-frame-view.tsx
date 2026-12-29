import type { Base, Codon, DeletionAnalysis, JunctionReading } from "@/lib/dmd/analysis";
import { isStop } from "@/lib/dmd/genetic-code";
import { cn, plural } from "@/lib/utils";

interface ReadingFrameViewProps {
  analysis: DeletionAnalysis;
  reading: JunctionReading;
}

const CELL = "1.375rem"; // width of one letter

/**
 * Shows the real DNA letters either side of the join, grouped into the
 * three-letter words the cell would read. Both rows share one column grid, so
 * the same letter sits directly above itself and only the grouping changes.
 */
export function ReadingFrameView({ analysis, reading }: ReadingFrameViewProps) {
  const { upstream, downstream, normal, spliced, joinIndex, codonsToStop } = reading;
  const shifted = analysis.outcome === "out-of-frame";
  const endsInStop = spliced.some((codon) => isStop(codon.translation));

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
  const columns = lastColumn - firstColumn + 1;
  const gridColumn = (codon: Codon, row: "normal" | "spliced") =>
    `${column(codon.bases[0], row) - firstColumn + 1} / span 3`;

  const sideOf = (base: Base) =>
    base.exon === upstream.number
      ? "upstream"
      : base.position >= downstream.codingStart
        ? "downstream"
        : "removed";

  const remaining = codonsToStop - (spliced.length - joinIndex - 1);

  return (
    <div>
      <div className="-mx-5 overflow-x-auto px-5 pb-2 sm:-mx-6 sm:px-6">
        <div
          className="relative grid w-max min-w-full gap-y-1"
          style={{ gridTemplateColumns: `repeat(${columns}, ${CELL})` }}
        >
          {/* The join: a line between the last upstream and first downstream letter */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 border-l border-dashed border-foreground/40"
            style={{ left: `calc(${-firstColumn} * ${CELL})` }}
          />

          <RowLabel columns={columns}>
            In the healthy gene, exon {downstream.number} is read like this
          </RowLabel>
          {normal.map((codon) => (
            <CodonCell
              key={codon.bases[0].position}
              codon={codon}
              style={{ gridColumn: gridColumn(codon, "normal"), gridRow: 2 }}
              sideOf={sideOf}
            />
          ))}

          <RowLabel columns={columns} row={3} className="mt-5">
            After the deletion, exon {upstream.number} runs straight into exon{" "}
            {downstream.number}
          </RowLabel>
          {spliced.map((codon, index) => (
            <CodonCell
              key={codon.bases[0].position}
              codon={codon}
              style={{ gridColumn: gridColumn(codon, "spliced"), gridRow: 4 }}
              sideOf={sideOf}
              misread={shifted && index >= joinIndex}
            />
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
        <Swatch className="bg-upstream-soft text-upstream">Exon {upstream.number}</Swatch>
        <Swatch className="bg-downstream-soft text-downstream">
          Exon {downstream.number}
        </Swatch>
        {normal[0]?.bases.some((base) => sideOf(base) === "removed") ? (
          <Swatch className="bg-surface-muted text-subtle-foreground">
            Exon {downstream.number - 1} (deleted)
          </Swatch>
        ) : null}
        <span className="flex items-center gap-1.5">
          <span
            className="h-3.5 border-l border-dashed border-foreground/50"
            aria-hidden="true"
          />
          The join
        </span>
      </div>

      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-pretty text-muted-foreground">
        {endsInStop ? null : shifted ? (
          <>
            The misread words continue for {plural(remaining, "more word")} until the cell
            reaches a stop signal.
          </>
        ) : (
          <>
            From here the message carries on exactly as in the healthy gene, to its normal
            end.
          </>
        )}{" "}
        Under each word is the amino acid (protein building block) it stands for.
      </p>
    </div>
  );
}

function RowLabel({
  columns,
  row = 1,
  className,
  children,
}: {
  columns: number;
  row?: number;
  className?: string;
  children: React.ReactNode;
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

function Swatch({
  className,
  children,
}: {
  className: string;
  children: React.ReactNode;
}) {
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
  misread = false,
}: {
  codon: Codon;
  style: React.CSSProperties;
  sideOf: (base: Base) => keyof typeof LETTER_STYLE;
  misread?: boolean;
}) {
  const stop = isStop(codon.translation);
  return (
    <div style={style} className="px-px">
      <div
        className={cn(
          "flex overflow-hidden rounded-[5px] ring-1 ring-inset",
          stop ? "ring-2 ring-foreground" : "ring-foreground/10",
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
      <div
        className={cn(
          "mt-1 text-center font-mono text-[10.5px] leading-4",
          stop
            ? "rounded-[4px] bg-foreground font-semibold tracking-wide text-background"
            : misread
              ? "font-semibold text-foreground underline decoration-dotted underline-offset-2"
              : "text-muted-foreground",
        )}
        title={
          codon.translation.kind === "amino-acid" ? codon.translation.name : "Stop signal"
        }
      >
        {codon.translation.kind === "amino-acid"
          ? codon.translation.abbreviation
          : "STOP"}
      </div>
    </div>
  );
}
