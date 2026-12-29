import { Panel, PanelBody, PanelHeader } from "@/components/ui/panel";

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
              : "rounded-[5px] bg-accent-soft px-1.5 py-1 text-foreground"
          }
        >
          {word}
        </span>
      ))}
    </p>
  );
}

/** Shown before a deletion is chosen: the idea behind the tool in one analogy. */
export function Primer() {
  return (
    <Panel>
      <PanelHeader
        title="The idea in one minute"
        description="A gene is a long message that the cell reads three letters at a time. The DMD gene’s message is split across 79 pieces called exons, and it tells muscle cells how to build a protein called dystrophin."
      />
      <PanelBody className="grid gap-6 md:grid-cols-3">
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
            <strong className="font-medium text-foreground">out-of-frame</strong>{" "}
            deletion.
          </p>
        </div>
      </PanelBody>
    </Panel>
  );
}
