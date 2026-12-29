"use client";

import { type PointerEvent, useState } from "react";
import type { DeletionRange } from "@/lib/dmd/analysis";
import { EXON_COUNT, EXONS, type Exon } from "@/lib/dmd/gene";
import { PROTEIN_REGIONS, type RegionId, regionOfExon } from "@/lib/dmd/protein";
import { cn, plural } from "@/lib/utils";

export const REGION_FILL: Record<RegionId, string> = {
  "actin-binding": "bg-region-actin-binding",
  rod: "bg-region-rod",
  "cysteine-rich": "bg-region-cysteine-rich",
  "c-terminal": "bg-region-c-terminal",
};

const LABELLED = new Set([1, 10, 20, 30, 40, 50, 60, 70, EXON_COUNT]);

interface GeneMapProps {
  deletion: DeletionRange | null;
  onSelect: (deletion: DeletionRange) => void;
}

function exonFromPoint(x: number, y: number): number | null {
  const target = document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-exon]");
  return target ? Number(target.dataset.exon) : null;
}

/**
 * All 79 exons at a glance. Click one exon or drag across several to choose a
 * deletion. Pointer-only by design: the number fields above are the keyboard
 * and screen-reader route to the same state.
 */
export function GeneMap({ deletion, onSelect }: GeneMapProps) {
  const [drag, setDrag] = useState<{ anchor: number; current: number } | null>(null);
  const [hovered, setHovered] = useState<Exon | null>(null);

  const shown: DeletionRange | null = drag
    ? {
        start: Math.min(drag.anchor, drag.current),
        end: Math.max(drag.anchor, drag.current),
      }
    : deletion;

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    const exon = exonFromPoint(event.clientX, event.clientY);
    if (exon === null) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setDrag({ anchor: exon, current: exon });
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const exon = exonFromPoint(event.clientX, event.clientY);
    setHovered(exon === null ? null : (EXONS[exon - 1] ?? null));
    if (drag && exon !== null && exon !== drag.current) {
      setDrag({ ...drag, current: exon });
    }
  }

  function handlePointerUp() {
    if (drag && shown) onSelect(shown);
    setDrag(null);
  }

  const summary = shown
    ? shown.start === shown.end
      ? `exon ${shown.start} marked as deleted`
      : `exons ${shown.start} to ${shown.end} marked as deleted`
    : "no exons marked as deleted";

  return (
    <div>
      <div
        role="img"
        aria-label={`Map of the ${EXON_COUNT} exons of the DMD gene, ${summary}.`}
        className="grid cursor-pointer touch-pan-y grid-cols-[repeat(40,minmax(0,1fr))] gap-x-px gap-y-2 select-none lg:grid-cols-[repeat(79,minmax(0,1fr))]"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => setDrag(null)}
        onPointerLeave={() => setHovered(null)}
      >
        {EXONS.map((exon) => {
          const deleted =
            shown !== null && exon.number >= shown.start && exon.number <= shown.end;
          return (
            <div
              key={exon.number}
              data-exon={exon.number}
              className="group/exon relative pb-4"
            >
              <div
                className={cn(
                  "relative h-9 overflow-hidden rounded-[3px] transition-[opacity,transform] duration-150",
                  "group-hover/exon:-translate-y-0.5",
                  deleted
                    ? "bg-surface-muted ring-1 ring-foreground/60 ring-inset"
                    : REGION_FILL[regionOfExon(exon).id],
                  !deleted && shown !== null && "opacity-45",
                )}
              >
                {deleted ? <div className="hatch absolute inset-0" /> : null}
              </div>
              {LABELLED.has(exon.number) ? (
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 font-mono text-[10px] leading-none text-subtle-foreground tabular-nums">
                  {exon.number}
                </span>
              ) : null}
            </div>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div>
          <ul className="flex flex-wrap gap-x-4 gap-y-1.5">
            {PROTEIN_REGIONS.map((region) => (
              <li
                key={region.id}
                className="flex items-center gap-1.5 text-xs text-muted-foreground"
              >
                <span
                  className={cn("size-2.5 rounded-[2px]", REGION_FILL[region.id])}
                  aria-hidden="true"
                />
                {region.plainName}
              </li>
            ))}
          </ul>
        </div>
        <p
          className="min-h-4 font-mono text-xs text-muted-foreground tabular-nums"
          aria-hidden="true"
        >
          {hovered
            ? `Exon ${hovered.number} · ${plural(hovered.codingLength, "letter")}`
            : "Click an exon, or drag across several"}
        </p>
      </div>
    </div>
  );
}
