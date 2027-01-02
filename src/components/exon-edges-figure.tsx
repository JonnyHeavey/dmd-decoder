import type { Boundary, BoundaryLetter } from "@/lib/dmd/boundary";
import type { Phase } from "@/lib/dmd/gene";

// Geometry, in SVG units. The tiles are the puzzle pieces of the tool, drawn
// wide enough to show the letters inside them.
const TILE_WIDTH = 168;
const TILE_HEIGHT = 48;
const CAP = 14; // how far a point sticks out, or a notch cuts in
const GAP = 4; // breathing room between two tiles
const TOP = 20; // room above the tiles for the exon names
const BELOW = 32; // room below for the bracket and its label
const LETTER = 13; // width given to one letter
const WORD_GAP = 7; // extra space between three-letter words
const PAD = 9; // space between an edge and the nearest letter
const FADE = 30; // how much of each far end fades out

/** How far the right edge sticks out (+) or cuts in (-) at mid-height. */
const rightOffset = (endPhase: Phase) =>
  endPhase === 1 ? CAP : endPhase === 2 ? -CAP : 0;

/** How far the left edge sticks out (+) or cuts in (-) at mid-height. */
const leftOffset = (startPhase: Phase) =>
  startPhase === 2 ? CAP : startPhase === 1 ? -CAP : 0;

interface Placed extends BoundaryLetter {
  readonly x: number;
}

/** Lays letters out leftwards from `end`, keeping words together. */
function placeBefore(letters: readonly BoundaryLetter[], end: number): Placed[] {
  const placed: Placed[] = [];
  let x = end - LETTER / 2;
  for (let index = letters.length - 1; index >= 0; index--) {
    const letter = letters[index] as BoundaryLetter;
    const next = letters[index + 1];
    if (next) x -= LETTER + (next.word === letter.word ? 0 : WORD_GAP);
    placed.unshift({ ...letter, x });
  }
  return placed;
}

/** Lays letters out rightwards from `start`, keeping words together. */
function placeAfter(letters: readonly BoundaryLetter[], start: number): Placed[] {
  const placed: Placed[] = [];
  let x = start + LETTER / 2;
  letters.forEach((letter, index) => {
    const previous = letters[index - 1];
    if (previous) x += LETTER + (previous.word === letter.word ? 0 : WORD_GAP);
    placed.push({ ...letter, x });
  });
  return placed;
}

function Bracket({ from, to, label }: { from: number; to: number; label: string }) {
  const y = TOP + TILE_HEIGHT + 7;
  return (
    <g>
      <path
        d={`M${from} ${y} v5 H${to} v-5`}
        className="fill-none stroke-foreground/60"
        strokeWidth={1.25}
      />
      <text
        x={(from + to) / 2}
        y={y + 19}
        textAnchor="middle"
        className="fill-muted-foreground font-sans text-[11px] font-medium"
      >
        {label}
      </text>
    </g>
  );
}

const spell = (letters: readonly BoundaryLetter[]) =>
  letters.map(({ letter }) => letter).join("");

function describe({
  left,
  right,
  before,
  after,
  unfinishedWord,
  finishedWord,
  fits,
}: Boundary): string {
  const carried = spell(after.filter(({ word }) => word === finishedWord));
  if (!fits) {
    return `Exon ${left.number} next to exon ${right.number}. Their edges do not fit: exon ${right.number} begins with ${carried}, the end of a word that is no longer started.`;
  }
  if (unfinishedWord === null) {
    return `Exon ${left.number} next to exon ${right.number}. Exon ${left.number} ends at the end of a word, and exon ${right.number} begins a new one.`;
  }
  const started = spell(before.filter(({ word }) => word === unfinishedWord));
  return `Exon ${left.number} next to exon ${right.number}. Exon ${left.number} ends with ${started}, the start of a word, and exon ${right.number} begins with ${carried}, which finishes it.`;
}

/**
 * Two exons drawn as the tool's puzzle pieces, with the real letters at the
 * edge where they meet. Shows why an edge has the shape it has: the shape is
 * where the exon stops within a three-letter word.
 */
export function ExonEdgesFigure({ id, boundary }: { id: string; boundary: Boundary }) {
  const { left, right, fits, unfinishedWord, finishedWord } = boundary;
  const mid = TILE_HEIGHT / 2;
  const out = rightOffset(left.endPhase);
  const into = leftOffset(right.startPhase);
  // Mismatched edges are moved apart just enough that they never overlap.
  const rightX = TILE_WIDTH + GAP + Math.max(0, out + into);
  const width = rightX + TILE_WIDTH;
  const height = TOP + TILE_HEIGHT + BELOW;

  const before = placeBefore(boundary.before, TILE_WIDTH + out - PAD);
  const after = placeAfter(boundary.after, rightX - into + PAD);
  const isSplit = (letter: BoundaryLetter) =>
    letter.word === unfinishedWord || letter.word === finishedWord;
  const splitLetters = [...before, ...after].filter(isSplit);
  const firstSplit = splitLetters[0];
  const lastSplit = splitLetters.at(-1);

  return (
    <svg
      viewBox={`-2 0 ${width + 4} ${height}`}
      width={width + 4}
      height={height}
      className="block h-auto max-w-full"
      role="img"
      aria-label={describe(boundary)}
    >
      <defs>
        <linearGradient
          id={`${id}-fade`}
          gradientUnits="userSpaceOnUse"
          x1={0}
          x2={width}
          y1={0}
          y2={0}
        >
          <stop offset={0} stopColor="white" stopOpacity={0} />
          <stop offset={FADE / width} stopColor="white" />
          <stop offset={1 - FADE / width} stopColor="white" />
          <stop offset={1} stopColor="white" stopOpacity={0} />
        </linearGradient>
        <mask id={`${id}-mask`} maskUnits="userSpaceOnUse">
          <rect
            x={-4}
            y={-4}
            width={width + 8}
            height={height + 8}
            fill={`url(#${id}-fade)`}
          />
        </mask>
        <pattern
          id={`${id}-hatch`}
          width="5"
          height="5"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-45)"
        >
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

      <text x={FADE} y={12} className="fill-upstream font-sans text-[11px] font-medium">
        Exon {left.number}
      </text>
      <text
        x={width - FADE}
        y={12}
        textAnchor="end"
        className="fill-downstream font-sans text-[11px] font-medium"
      >
        Exon {right.number}
      </text>

      {/* The far end of each tile is left open and faded: the exon carries on. */}
      <g mask={`url(#${id}-mask)`} transform={`translate(0 ${TOP})`}>
        <path
          d={`M0 0 H${TILE_WIDTH} L${TILE_WIDTH + out} ${mid} L${TILE_WIDTH} ${TILE_HEIGHT} H0`}
          className="fill-upstream-soft stroke-upstream"
          strokeWidth={1.5}
          strokeLinejoin="round"
        />
        <path
          d={`M${width} 0 H${rightX} L${rightX - into} ${mid} L${rightX} ${TILE_HEIGHT} H${width}`}
          className="fill-downstream-soft stroke-downstream"
          strokeWidth={1.5}
          strokeLinejoin="round"
        />
        {[...before, ...after].map((letter) => (
          <text
            key={letter.position}
            x={letter.x}
            y={mid}
            textAnchor="middle"
            dominantBaseline="central"
            className={
              isSplit(letter)
                ? "fill-foreground font-mono text-[13px] font-bold"
                : "fill-muted-foreground font-mono text-[13px]"
            }
          >
            {letter.letter}
          </text>
        ))}
      </g>

      {/* The hole left where two edges do not fit. */}
      {fits ? null : (
        <path
          d={`M${TILE_WIDTH} 0 L${TILE_WIDTH + out} ${mid} L${TILE_WIDTH} ${TILE_HEIGHT} H${rightX} L${rightX - into} ${mid} L${rightX} 0 Z`}
          transform={`translate(0 ${TOP})`}
          fill={`url(#${id}-hatch)`}
          className="stroke-foreground"
          strokeWidth={1.5}
          strokeLinejoin="round"
        />
      )}

      {firstSplit && lastSplit ? (
        <Bracket
          from={firstSplit.x - LETTER / 2 - 1}
          to={lastSplit.x + LETTER / 2 + 1}
          label={fits ? "one word" : "end of a word with no start"}
        />
      ) : (
        <Bracket
          from={TILE_WIDTH + GAP / 2 - 4}
          to={TILE_WIDTH + GAP / 2 + 4}
          label="between two words"
        />
      )}
    </svg>
  );
}
