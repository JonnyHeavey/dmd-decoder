import { ChevronDown } from "lucide-react";

function Sentence({ words, strike }: { words: readonly string[]; strike?: number }) {
  return (
    <p className="flex flex-wrap gap-1.5 font-mono text-[13px] font-semibold tracking-wide">
      {words.map((word, index) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: static list, words repeat
          key={index}
          className={
            index === strike
              ? "rounded-[5px] bg-surface-muted px-1.5 py-1 text-subtle-foreground line-through"
              : "rounded-[5px] bg-surface px-1.5 py-1 text-foreground ring-1 ring-border-strong ring-inset"
          }
        >
          {word}
        </span>
      ))}
    </p>
  );
}

const INTRO =
  "A gene is a long message that the cell reads three letters at a time. The DMD gene’s message is split across 79 pieces called exons, and it tells muscle cells how to build a protein called dystrophin.";

function Analogy() {
  return (
    <div className="grid gap-6 md:grid-cols-3">
      <div className="space-y-2.5">
        <p className="text-[13px] font-medium">The message, read in threes</p>
        <Sentence words={["THE", "BIG", "DOG", "RAN", "OUT"]} />
        <p className="text-sm leading-relaxed text-muted-foreground">
          Every word has three letters, so the reader always knows where a word begins.
        </p>
      </div>
      <div className="space-y-2.5">
        <p className="text-[13px] font-medium">Remove a whole word</p>
        <Sentence words={["THE", "DOG", "RAN", "OUT"]} />
        <p className="text-sm leading-relaxed text-muted-foreground">
          Something is missing, but the rest still reads correctly. This is an{" "}
          <strong className="font-medium text-foreground">in-frame</strong> deletion.
        </p>
      </div>
      <div className="space-y-2.5">
        <p className="text-[13px] font-medium">Remove four letters instead</p>
        <Sentence words={["THE", "OGR", "ANO", "UT"]} />
        <p className="text-sm leading-relaxed text-muted-foreground">
          Every word after the gap is now wrong. This is an{" "}
          <strong className="font-medium text-foreground">out-of-frame</strong> deletion.
        </p>
      </div>
    </div>
  );
}

/**
 * The idea behind the tool in one analogy.
 *
 * Before a deletion is chosen it sits open beneath the tool as supporting
 * text, deliberately without a card so the tool stays the only strong surface.
 * Once a result is showing it folds into a single line, still within reach at
 * the moment "in-frame" and "out-of-frame" first need explaining.
 */
export function Primer({ collapsed = false }: { collapsed?: boolean }) {
  if (collapsed) {
    return (
      <details className="group rounded-panel border border-dashed border-border-strong">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-panel px-5 py-3 text-sm sm:px-6 [&::-webkit-details-marker]:hidden">
          <span>
            <span className="font-medium">New to this?</span>{" "}
            <span className="text-muted-foreground">The idea in one minute</span>
          </span>
          <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
        </summary>
        <div className="space-y-5 px-5 pt-1 pb-5 sm:px-6 sm:pb-6">
          <p className="max-w-2xl text-sm leading-relaxed text-pretty text-muted-foreground">
            {INTRO}
          </p>
          <Analogy />
        </div>
      </details>
    );
  }

  return (
    <section aria-labelledby="primer-title" className="px-1 pt-6 sm:px-2">
      <h2 id="primer-title" className="text-[17px] font-semibold tracking-tight">
        The idea in one minute
      </h2>
      <p className="mt-1 mb-6 max-w-2xl text-sm leading-relaxed text-pretty text-muted-foreground">
        {INTRO}
      </p>
      <Analogy />
    </section>
  );
}
