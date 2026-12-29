"use client";

import { X } from "lucide-react";
import { useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { type DeletionRange, InvalidDeletionError } from "@/lib/dmd/analysis";
import { EXON_COUNT } from "@/lib/dmd/gene";
import { formatDeletion, parseDeletion } from "@/lib/dmd/parse";
import { cn } from "@/lib/utils";

/** Deletions that families commonly look up; purely a convenience. */
const EXAMPLES: readonly DeletionRange[] = [
  { start: 45, end: 50 },
  { start: 45, end: 47 },
  { start: 51, end: 51 },
  { start: 48, end: 50 },
  { start: 45, end: 55 },
  { start: 3, end: 7 },
];

/** How long to wait after a keystroke before treating the input as finished. */
const TYPING_PAUSE_MS = 450;

interface DeletionFormProps {
  deletion: DeletionRange | null;
  onChange: (deletion: DeletionRange | null) => void;
}

interface Draft {
  first: string;
  last: string;
}

const toDraft = (deletion: DeletionRange | null): Draft =>
  deletion
    ? { first: String(deletion.start), last: String(deletion.end) }
    : { first: "", last: "" };

/** An empty "last" field means a single-exon deletion. */
function readDraft({ first, last }: Draft): DeletionRange | null {
  if (first.trim() === "" && last.trim() === "") return null;
  if (first.trim() === "") {
    throw new InvalidDeletionError("Enter the first deleted exon.");
  }
  if (!/^\d+$/.test(first.trim()) || !/^\d*$/.test(last.trim())) {
    throw new InvalidDeletionError("Exon numbers must be whole numbers.");
  }
  if (last.trim() !== "" && Number(last) < Number(first)) {
    throw new InvalidDeletionError("The last deleted exon cannot come before the first.");
  }
  return parseDeletion(`${first} ${last}`);
}

export function DeletionForm({ deletion, onChange }: DeletionFormProps) {
  const id = useId();
  const [draft, setDraft] = useState<Draft>(() => toDraft(deletion));
  const [error, setError] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // When the deletion changes from outside (map, example, shared link), show it.
  const [seen, setSeen] = useState(deletion);
  if (deletion !== seen && formatKey(deletion) !== formatKey(seen)) {
    setSeen(deletion);
    setDraft(toDraft(deletion));
    setError(null);
  }

  function commit(next: Draft) {
    try {
      const parsed = readDraft(next);
      setError(null);
      setSeen(parsed);
      onChange(parsed);
    } catch (e) {
      setError(
        e instanceof InvalidDeletionError ? e.message : "That range is not valid.",
      );
    }
  }

  function edit(next: Draft) {
    setDraft(next);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => commit(next), TYPING_PAUSE_MS);
  }

  function commitNow(next: Draft) {
    if (timer.current) clearTimeout(timer.current);
    setDraft(next);
    commit(next);
  }

  const activeKey = formatKey(deletion);

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        commitNow(draft);
      }}
    >
      <div className="flex flex-wrap items-end gap-3">
        <ExonField
          id={`${id}-first`}
          label="First deleted exon"
          value={draft.first}
          invalid={error !== null}
          describedBy={error ? `${id}-error` : undefined}
          onChange={(first) => edit({ ...draft, first })}
          onEnter={() => commitNow(draft)}
        />
        <span className="pb-2.5 text-sm text-subtle-foreground" aria-hidden="true">
          to
        </span>
        <ExonField
          id={`${id}-last`}
          label="Last deleted exon"
          value={draft.last}
          placeholder={draft.first || undefined}
          invalid={error !== null}
          describedBy={error ? `${id}-error` : undefined}
          onChange={(last) => edit({ ...draft, last })}
          onEnter={() => commitNow(draft)}
        />
        {deletion || draft.first || draft.last ? (
          <Button
            variant="ghost"
            className="mb-0.5"
            onClick={() => commitNow({ first: "", last: "" })}
          >
            <X />
            Clear
          </Button>
        ) : null}
      </div>

      <p className="mt-2.5 text-[13px] leading-relaxed text-muted-foreground">
        Reports write this as, for example, “deletion of exons 45–50”. For a single exon,
        fill in just the first box.
      </p>

      <p
        id={`${id}-error`}
        role="alert"
        className={cn("mt-2 text-sm font-medium text-foreground", !error && "hidden")}
      >
        {error}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-[13px] text-muted-foreground">Try an example:</span>
        {EXAMPLES.map((example) => {
          const key = formatDeletion(example);
          return (
            <button
              key={key}
              type="button"
              aria-pressed={key === activeKey}
              onClick={() => commitNow(toDraft(example))}
              className={cn(
                "h-7 rounded-full border px-2.5 font-mono text-xs transition-colors",
                key === activeKey
                  ? "border-foreground bg-foreground text-background"
                  : "border-border-strong bg-surface text-muted-foreground hover:border-foreground/40 hover:text-foreground",
              )}
            >
              {key.replace("-", "–")}
            </button>
          );
        })}
      </div>
    </form>
  );
}

function formatKey(deletion: DeletionRange | null) {
  return deletion ? formatDeletion(deletion) : "";
}

interface ExonFieldProps {
  id: string;
  label: string;
  value: string;
  placeholder?: string;
  invalid: boolean;
  describedBy?: string;
  onChange: (value: string) => void;
  /** Enter finishes typing straight away instead of waiting for the pause. */
  onEnter: () => void;
}

function ExonField({
  id,
  label,
  value,
  placeholder,
  invalid,
  describedBy,
  onChange,
  onEnter,
}: ExonFieldProps) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-[13px] font-medium text-muted-foreground"
      >
        {label}
      </label>
      <input
        id={id}
        inputMode="numeric"
        autoComplete="off"
        maxLength={2}
        value={value}
        placeholder={placeholder ?? `1–${EXON_COUNT}`}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        onChange={(event) => onChange(event.target.value.replace(/\D/g, ""))}
        onKeyDown={(event) => {
          if (event.key === "Enter") onEnter();
        }}
        className={cn(
          "h-11 w-28 rounded-lg border border-border-strong bg-surface px-3 font-mono text-lg tabular-nums",
          "placeholder:text-subtle-foreground/70 placeholder:text-base",
          "transition-shadow focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/25",
        )}
      />
    </div>
  );
}
