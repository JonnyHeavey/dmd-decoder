"use client";

import { Link2, RotateCcw, Unlink2 } from "lucide-react";
import { MotionConfig, motion, useInView, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useElementWidth } from "@/hooks/use-element-width";
import type { DeletionAnalysis } from "@/lib/dmd/analysis";
import { EXON_COUNT, type Exon, getExon } from "@/lib/dmd/gene";
import { describeDeletion } from "@/lib/dmd/parse";
import { cn, plural } from "@/lib/utils";
import { junctionClearance, junctionGapPath, PITCH, TILE, tilePath } from "./exon-shape";

type Stage = "before" | "after";
type Role = "upstream" | "deleted" | "downstream";

type Item =
  | { kind: "exon"; key: string; role: Role; exon: Exon; edge: boolean }
  | { kind: "more"; key: string; role: "deleted"; count: number };

const LABEL_SPACE = 34; // room above the tiles for the bracket label
const VERDICT_SPACE = 46; // room below the tiles for the fit / no-fit label
const PAUSE_BEFORE_MS = 1100;
const SPRING = { type: "spring", stiffness: 90, damping: 18 } as const;

/** Picks which exons to draw so the row fits the available width. */
function layout(analysis: DeletionAnalysis, capacity: number): Item[] {
  const { deletion } = analysis;
  const context = capacity >= 11 ? 3 : capacity >= 8 ? 2 : 1;
  const maxDeleted = Math.max(3, capacity - context * 2);
  const items: Item[] = [];

  const push = (number: number, role: Role, edge = false) =>
    items.push({ kind: "exon", key: `e${number}`, role, exon: getExon(number), edge });

  for (let n = Math.max(1, deletion.start - context); n < deletion.start; n++) {
    push(n, "upstream", n === deletion.start - 1);
  }

  const count = deletion.end - deletion.start + 1;
  if (count <= maxDeleted) {
    for (let n = deletion.start; n <= deletion.end; n++) push(n, "deleted");
  } else {
    const head = Math.ceil((maxDeleted - 1) / 2);
    const tail = maxDeleted - 1 - head;
    for (let n = deletion.start; n < deletion.start + head; n++) push(n, "deleted");
    items.push({
      kind: "more",
      key: "more",
      role: "deleted",
      count: count - head - tail,
    });
    for (let n = deletion.end - tail + 1; n <= deletion.end; n++) push(n, "deleted");
  }

  for (let n = deletion.end + 1; n <= Math.min(EXON_COUNT, deletion.end + context); n++) {
    push(n, "downstream", n === deletion.end + 1);
  }
  return items;
}

const TILE_STYLE: Record<Role | "edge-upstream" | "edge-downstream", string> = {
  upstream: "fill-surface-muted stroke-border-strong",
  downstream: "fill-surface-muted stroke-border-strong",
  "edge-upstream": "fill-upstream-soft stroke-upstream",
  "edge-downstream": "fill-downstream-soft stroke-downstream",
  deleted: "fill-surface stroke-foreground/50",
};

/**
 * The puzzle panel. It owns everything that needs the animation library, so
 * the decoder can load this module only once there is a result to show.
 */
export function JunctionView({ analysis }: { analysis: DeletionAnalysis }) {
  return (
    <MotionConfig reducedMotion="user">
      <HatchDefs />
      <Junction analysis={analysis} />
    </MotionConfig>
  );
}

function Junction({ analysis }: { analysis: DeletionAnalysis }) {
  const reduceMotion = useReducedMotion() ?? false;
  const [containerRef, width] = useElementWidth<HTMLDivElement>();
  const [stage, setStage] = useState<Stage>(reduceMotion ? "after" : "before");
  const [run, setRun] = useState(0);
  const [showCounts, setShowCounts] = useState(false);

  // Show the intact gene briefly, then take the exons out. Wait until the step
  // is actually on screen, or the animation plays where nobody is looking.
  const stageRef = useRef<HTMLDivElement>(null);
  const inView = useInView(stageRef, { once: true, amount: 0.6 });
  // biome-ignore lint/correctness/useExhaustiveDependencies: `run` restarts the sequence on replay.
  useEffect(() => {
    if (reduceMotion || !inView) return;
    const timer = setTimeout(() => setStage("after"), PAUSE_BEFORE_MS);
    return () => clearTimeout(timer);
  }, [reduceMotion, run, inView]);

  const { upstream, downstream, deletion } = analysis;
  const inFrame = analysis.outcome === "in-frame";
  const after = stage === "after";

  const items = layout(analysis, Math.floor((width ?? 720) / PITCH));
  const deletedCount = items.filter((item) => item.role === "deleted").length;
  const firstDeleted = items.findIndex((item) => item.role === "deleted");
  const upstreamCount = firstDeleted;

  const clearance =
    upstream && downstream
      ? junctionClearance(upstream.endPhase, downstream.startPhase)
      : 0;
  // Closing the gap moves the two sides towards each other by half each, so the
  // join ends up in the middle of the space the deleted exons occupied.
  const closing = deletedCount * PITCH - clearance;
  const shift = (role: Role) =>
    !after || !upstream || !downstream
      ? 0
      : role === "upstream"
        ? closing / 2
        : role === "downstream"
          ? -closing / 2
          : 0;

  const margin = TILE.cap + 2;
  const viewWidth = items.length * PITCH - TILE.gap + margin * 2;
  const viewHeight = LABEL_SPACE + TILE.height + VERDICT_SPACE;
  const deletedLeft = margin + firstDeleted * PITCH;
  const deletedWidth = deletedCount * PITCH - TILE.gap;
  const deletedCentre = deletedLeft + deletedWidth / 2;
  // Body edges of the two exons that meet, once the gap has closed.
  const joinLeft = upstreamCount * PITCH - TILE.gap + closing / 2;
  const joinRight = joinLeft + TILE.gap + clearance;
  const joinX = margin + (joinLeft + joinRight) / 2;

  const removedLabel = `${describeDeletion(deletion)} · ${plural(analysis.removedNucleotides, "letter")}`;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <fieldset className="inline-flex rounded-lg border border-border bg-surface-muted p-0.5">
          <legend className="sr-only">Show the gene before or after the deletion</legend>
          {(["before", "after"] as const).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={stage === option}
              onClick={() => setStage(option)}
              className={cn(
                "h-7 rounded-md px-3 text-[13px] font-medium capitalize transition-colors",
                stage === option
                  ? "bg-surface text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {option}
            </button>
          ))}
        </fieldset>
        {reduceMotion ? null : (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setStage("before");
              setRun((n) => n + 1);
            }}
          >
            <RotateCcw />
            Replay
          </Button>
        )}
      </div>

      <div ref={stageRef}>
        <div ref={containerRef} className="w-full">
          {width === null ? (
            <div style={{ height: viewHeight }} />
          ) : (
            <svg
              viewBox={`0 0 ${viewWidth} ${viewHeight}`}
              width={viewWidth}
              height={viewHeight}
              className="mx-auto block h-auto max-w-full overflow-visible"
              role="img"
              aria-label={
                upstream && downstream
                  ? `Exon ${upstream.number} and exon ${downstream.number} ${inFrame ? "fit together" : "do not fit together"} once ${describeDeletion(deletion)} ${deletion.start === deletion.end ? "is" : "are"} removed.`
                  : `${describeDeletion(deletion)} removed.`
              }
            >
              {/* Bracket and label over the deleted exons */}
              <motion.g
                initial={false}
                animate={{ opacity: after ? 0 : 1 }}
                transition={{ duration: 0.3 }}
              >
                <path
                  d={`M${deletedLeft} ${LABEL_SPACE - 6} v-6 h${deletedWidth} v6`}
                  className="fill-none stroke-foreground/40"
                  strokeWidth={1.25}
                />
                <text
                  x={deletedCentre}
                  y={LABEL_SPACE - 18}
                  textAnchor="middle"
                  className="fill-muted-foreground font-sans text-[11px] font-medium"
                >
                  Deleted: {removedLabel}
                </text>
              </motion.g>

              <g transform={`translate(${margin} ${LABEL_SPACE})`}>
                {items.map((item, index) => {
                  const gone = after && item.role === "deleted";
                  return (
                    <motion.g
                      key={item.key}
                      initial={false}
                      animate={{
                        x: index * PITCH + shift(item.role),
                        y: gone ? -22 : 0,
                        opacity: gone ? 0 : 1,
                      }}
                      transition={
                        reduceMotion
                          ? { duration: 0 }
                          : gone
                            ? { duration: 0.45, ease: "easeIn" }
                            : { ...SPRING, delay: after ? 0.4 : 0 }
                      }
                    >
                      {item.kind === "exon" ? (
                        <ExonTile item={item} showCount={showCounts} />
                      ) : (
                        <MoreTile count={item.count} />
                      )}
                    </motion.g>
                  );
                })}
              </g>

              {/* The join itself: a closed seam when the edges fit, a marked gap when they do not */}
              {upstream && downstream ? (
                <motion.path
                  d={junctionGapPath(
                    upstream.endPhase,
                    downstream.startPhase,
                    joinLeft,
                    joinRight,
                  )}
                  transform={`translate(${margin} ${LABEL_SPACE})`}
                  initial={false}
                  animate={{ opacity: after ? 1 : 0 }}
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : { duration: 0.3, delay: after ? 1.05 : 0 }
                  }
                  className={
                    inFrame
                      ? "fill-foreground/70 stroke-foreground/70"
                      : "fill-[url(#misfit-hatch)] stroke-foreground"
                  }
                  strokeWidth={inFrame ? 0.5 : 1.5}
                  strokeLinejoin="round"
                />
              ) : null}

              {/* Verdict under the join */}
              {upstream && downstream ? (
                <motion.g
                  initial={false}
                  animate={{ opacity: after ? 1 : 0, y: after ? 0 : 6 }}
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : { duration: 0.35, delay: after ? 1.15 : 0 }
                  }
                >
                  <path
                    d={`M${joinX} ${LABEL_SPACE + TILE.height + 6} v10`}
                    className="stroke-foreground/50"
                    strokeWidth={1.25}
                  />
                  <foreignObject
                    x={joinX - 140}
                    y={LABEL_SPACE + TILE.height + 18}
                    width={280}
                    height={28}
                  >
                    <div className="flex justify-center">
                      <span className="inline-flex h-6 items-center gap-1.5 rounded-full bg-foreground px-2.5 text-[11.5px] font-medium whitespace-nowrap text-background">
                        {inFrame ? (
                          <Link2 className="size-3.5" />
                        ) : (
                          <Unlink2 className="size-3.5" />
                        )}
                        {inFrame
                          ? "Edges fit: words stay in step"
                          : "Edges don’t fit: words fall out of step"}
                      </span>
                    </div>
                  </foreignObject>
                </motion.g>
              ) : null}
            </svg>
          )}
        </div>
      </div>
      <EdgeLegend showCounts={showCounts} onShowCounts={setShowCounts} />
    </div>
  );
}

function ExonTile({
  item,
  showCount,
}: {
  item: Extract<Item, { kind: "exon" }>;
  showCount: boolean;
}) {
  const { exon, role, edge } = item;
  const style = edge
    ? TILE_STYLE[`edge-${role as "upstream" | "downstream"}`]
    : TILE_STYLE[role];
  const path = tilePath(exon.startPhase, exon.endPhase);
  return (
    <g>
      <path d={path} className={style} strokeWidth={1.5} strokeLinejoin="round" />
      {role === "deleted" ? (
        <path d={path} fill="url(#deleted-hatch)" stroke="none" />
      ) : null}
      <text
        x={TILE.width / 2}
        y={TILE.height / 2 + (showCount ? -2 : 1)}
        textAnchor="middle"
        dominantBaseline="middle"
        className="fill-foreground font-mono text-[17px] font-semibold tabular-nums"
      >
        {exon.number}
      </text>
      {showCount ? (
        <text
          x={TILE.width / 2}
          y={TILE.height - 11}
          textAnchor="middle"
          className="fill-muted-foreground font-mono text-[9.5px] tabular-nums"
        >
          {exon.codingLength}
        </text>
      ) : null}
    </g>
  );
}

function MoreTile({ count }: { count: number }) {
  return (
    <g>
      <rect
        width={TILE.width}
        height={TILE.height}
        rx={4}
        className="fill-none stroke-foreground/35"
        strokeWidth={1.25}
        strokeDasharray="3 3"
      />
      <text
        x={TILE.width / 2}
        y={TILE.height / 2 - 4}
        textAnchor="middle"
        dominantBaseline="middle"
        className="fill-muted-foreground font-mono text-[15px]"
      >
        ···
      </text>
      <text
        x={TILE.width / 2}
        y={TILE.height - 11}
        textAnchor="middle"
        className="fill-muted-foreground font-sans text-[9.5px]"
      >
        {count} more
      </text>
    </g>
  );
}

/** Shared SVG pattern for deleted tiles; rendered once per page. */
function HatchDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <defs>
        <pattern
          id="deleted-hatch"
          width="6"
          height="6"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="6"
            className="stroke-foreground/25"
            strokeWidth="1.5"
          />
        </pattern>
        <pattern
          id="misfit-hatch"
          width="5"
          height="5"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-45)"
        >
          <rect width="5" height="5" className="fill-surface" />
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="5"
            className="stroke-foreground"
            strokeWidth="3"
          />
        </pattern>
      </defs>
    </svg>
  );
}

const LEGEND = [
  { start: 0, end: 0, text: "Flat: ends on a complete word" },
  { start: 0, end: 1, text: "Point: ends one letter into a word" },
  { start: 0, end: 2, text: "Notch: ends two letters into a word" },
] as const;

function EdgeLegend({
  showCounts,
  onShowCounts,
}: {
  showCounts: boolean;
  onShowCounts: (show: boolean) => void;
}) {
  return (
    <div className="mt-5 border-t border-border pt-4">
      <ul className="grid gap-x-6 gap-y-2 sm:grid-cols-3">
        {LEGEND.map(({ start, end, text }) => (
          <li
            key={end}
            className="flex items-center gap-2.5 text-xs leading-snug text-muted-foreground"
          >
            <svg
              viewBox={`-2 -2 ${TILE.width + TILE.cap + 4} ${TILE.height + 4}`}
              className="h-7 w-auto shrink-0"
              aria-hidden="true"
            >
              <path
                d={tilePath(start, end)}
                className="fill-surface-muted stroke-border-strong"
                strokeWidth={3}
                strokeLinejoin="round"
              />
            </svg>
            {text}
          </li>
        ))}
      </ul>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
        <p className="max-w-xl text-xs leading-relaxed text-subtle-foreground">
          <Link
            href="/key-terms#pieces"
            className="rounded-sm text-muted-foreground underline decoration-border-strong underline-offset-4 hover:text-foreground"
          >
            What do the edges mean?
          </Link>
          {showCounts
            ? " The small number on each exon is how many letters (nucleotides) it contains."
            : null}
        </p>
        <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
          <input
            type="checkbox"
            checked={showCounts}
            onChange={(event) => onShowCounts(event.target.checked)}
            className="size-3.5 accent-foreground"
          />
          Show letter counts
        </label>
      </div>
    </div>
  );
}
