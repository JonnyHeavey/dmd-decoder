"use client";

import { useSyncExternalStore } from "react";
import type { DeletionRange } from "@/lib/dmd/analysis";
import { formatDeletion, parseDeletion } from "@/lib/dmd/parse";

/**
 * Keeps the chosen deletion in the URL (`?del=45-50`) so a result can be
 * bookmarked or shared. The URL is the single source of truth; this is a thin
 * external store over it.
 */
const PARAM = "del";
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("popstate", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("popstate", listener);
  };
}

function getSnapshot(): string {
  return new URLSearchParams(window.location.search).get(PARAM) ?? "";
}

// The page is prerendered without a deletion; the client picks it up on hydration.
function getServerSnapshot(): string {
  return "";
}

function setDeletionParam(deletion: DeletionRange | null) {
  const url = new URL(window.location.href);
  if (deletion) url.searchParams.set(PARAM, formatDeletion(deletion));
  else url.searchParams.delete(PARAM);
  window.history.replaceState(window.history.state, "", url);
  for (const listener of listeners) listener();
}

function safeParse(raw: string): DeletionRange | null {
  try {
    return parseDeletion(raw);
  } catch {
    return null;
  }
}

export function useDeletionParam() {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return [safeParse(raw), setDeletionParam] as const;
}
