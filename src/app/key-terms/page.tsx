import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { ExonEdgesFigure } from "@/components/exon-edges-figure";
import { type Boundary, readBoundary } from "@/lib/dmd/boundary";
import { CONDITIONS_EXPLAINER } from "@/lib/dmd/interpretation";

export const metadata: Metadata = {
  title: "Key terms",
  description:
    "The DMD gene, exons, how a gene is read, and what in-frame and out-of-frame mean, in plain language.",
};

const linkClass =
  "rounded-sm text-foreground underline decoration-border-strong underline-offset-4 transition-colors hover:decoration-foreground";

function Topic({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-20 border-t border-border py-10"
    >
      <h2 id={`${id}-title`} className="mb-4 text-xl font-semibold tracking-tight">
        {title}
      </h2>
      <div className="space-y-3 text-[15px] leading-relaxed text-pretty text-muted-foreground">
        {children}
      </div>
    </section>
  );
}

const EDGE_NAMES = ["Flat", "Point", "Notch"] as const;

/** One real pair of neighbours for each of the three edge shapes. */
const NEIGHBOURS = [readBoundary(44, 45), readBoundary(50, 51), readBoundary(45, 46)];

/** What a deletion of exons 45–50 leaves side by side. */
const AFTER_DELETION = readBoundary(44, 51);

const count = (letters: number) => (letters === 1 ? "one letter" : "two letters");

function edgeSentence({ left, right }: Boundary): string {
  if (left.endPhase === 0) {
    return `Exon ${left.number} ends exactly at the end of a word, so exon ${right.number} begins a new one.`;
  }
  const carried = 3 - left.endPhase;
  return `Exon ${left.number} ends ${count(left.endPhase)} into a word. Exon ${right.number} begins with the ${count(carried)} that ${carried === 1 ? "finishes" : "finish"} it.`;
}

function EdgeExample({
  id,
  boundary,
  children,
}: {
  id: string;
  boundary: Boundary;
  children: ReactNode;
}) {
  return (
    <div className="grid items-center gap-x-6 gap-y-2 sm:grid-cols-[minmax(0,344px)_minmax(0,1fr)]">
      <ExonEdgesFigure id={id} boundary={boundary} />
      <p>{children}</p>
    </div>
  );
}

/**
 * Every background idea the tool relies on, explained in the order each builds
 * on the last, ending with how the tool's own puzzle pieces draw them.
 */
export default function KeyTerms() {
  return (
    <main className="mx-auto max-w-3xl px-4 pt-10 sm:px-6 sm:pt-14">
      <div className="pb-10">
        <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-[40px] sm:leading-[1.1]">
          Key terms
        </h1>
        <p className="mt-4 text-[17px] leading-relaxed text-pretty text-muted-foreground">
          The ideas behind the words on a genetic report, and behind what the tool shows.
        </p>
        <Link href="/" className={`${linkClass} mt-5 inline-block text-[15px]`}>
          ← Back to the tool
        </Link>
      </div>

      <Topic id="gene" title="What is the DMD gene?">
        <p>
          The DMD gene holds the instructions for making dystrophin, a protein that helps
          protect muscle fibres from damage as they contract and relax. It is one of the
          largest human genes.
        </p>
        <p>
          It sits on the X chromosome, which is why Duchenne and Becker muscular dystrophy
          mostly affect boys and men.
        </p>
      </Topic>

      <Topic id="exons" title="What is an exon?">
        <p>
          The parts of a gene that carry its instructions are called exons. The DMD gene
          has 79, numbered in the order they are read.
        </p>
        <p>
          Between the exons are long stretches the cell cuts out, joining the exons end to
          end into one continuous set of instructions. If some exons are deleted, the
          exons on either side of the deletion are joined to each other instead.
        </p>
      </Topic>

      <Topic id="reading" title="How is a gene read?">
        <p>
          The instructions are written in four chemical letters: A, C, G and T. The cell
          reads them three at a time. Each three-letter “word” stands for one building
          block (amino acid) of the protein, and a few words are stop signals, which end
          the protein.
        </p>
        <p>
          There are no gaps between words, so where each word starts depends only on
          counting in threes from the beginning. Exons do not always begin or end on a
          whole word: a word can start at the end of one exon and finish in the next.
        </p>
      </Topic>

      <Topic id="frame" title="What do in-frame and out-of-frame mean?">
        <p>
          The grouping of letters into threes is called the reading frame. What matters is
          whether the deleted exons contain a number of letters that divides exactly by
          three.
        </p>
        <p>
          <strong className="font-medium text-foreground">In-frame:</strong> it does. The
          words after the deletion still line up, so dystrophin is usually still made,
          with a section missing from the middle.
        </p>
        <p>
          <strong className="font-medium text-foreground">Out-of-frame:</strong> it does
          not. Every word after the join is read wrongly and a stop signal usually appears
          soon after, so little or no dystrophin is usually made.
        </p>
        <p>
          This is known as the reading-frame rule. It matches what doctors see in roughly
          nine out of ten people, and it has known exceptions:{" "}
          <Link href="/about#limits" className={linkClass}>
            what the tool cannot tell you
          </Link>
          .
        </p>
      </Topic>

      <Topic id="pieces" title="How does the tool draw exons?">
        <p>
          The tool draws each exon as a puzzle piece. The shape of a piece’s edge shows
          where the exon stops in relation to the three-letter words. There are three
          shapes, shown here with the real letters at each edge.
        </p>
        <div className="space-y-5 py-2">
          {NEIGHBOURS.map((boundary) => {
            const name = EDGE_NAMES[boundary.left.endPhase];
            return (
              <EdgeExample
                key={name}
                id={`edge-${name.toLowerCase()}`}
                boundary={boundary}
              >
                <strong className="font-medium text-foreground">{name}.</strong>{" "}
                {edgeSentence(boundary)}
              </EdgeExample>
            );
          })}
        </div>
        <p>
          Each exon is shaped to finish the word its neighbour started, so in the
          unchanged gene every pair of neighbours fits.
        </p>
        <p>
          A deletion puts two exons side by side that were never neighbours. If their
          edges happen to match, the words stay in step: that is an in-frame deletion. If
          they do not, the piece after the gap begins part-way through a word that is no
          longer started, and every word from there on is read in the wrong groups of
          three: that is an out-of-frame deletion.
        </p>
        <div className="py-2">
          <EdgeExample id="edge-misfit" boundary={AFTER_DELETION}>
            <strong className="font-medium text-foreground">No fit.</strong> Without exons
            45–50, exon {AFTER_DELETION.left.number} meets exon{" "}
            {AFTER_DELETION.right.number}. Exon {AFTER_DELETION.left.number} ends on a
            complete word, but exon {AFTER_DELETION.right.number} begins with two letters
            meant to finish a word that exon 50 started.
          </EdgeExample>
        </div>
      </Topic>

      <Topic id="conditions" title={CONDITIONS_EXPLAINER.title}>
        <p>{CONDITIONS_EXPLAINER.body}</p>
      </Topic>
    </main>
  );
}
