import { useSyncExternalStore } from 'react';
import { applyChange, blankLine, restoreDrafts, type DraftLine } from './workload';

/**
 * The workload being typed, kept in localStorage so a reload or a trip to the results page
 * never loses it. A small external store rather than React state, so the form and the results
 * page read the same data and the server render (no storage) hydrates cleanly.
 */
const KEY = 'tokentrim.workload.v1';
const EMPTY: DraftLine[] = [blankLine('line-1')];

let current: DraftLine[] | null = null;
const listeners = new Set<() => void>();

function read(): DraftLine[] {
  if (current) return current;
  try {
    current = restoreDrafts(window.localStorage.getItem(KEY)) ?? EMPTY;
  } catch {
    current = EMPTY; // storage blocked (private mode): the form still works, it just won't persist
  }
  return current;
}

export function saveDrafts(next: DraftLine[]): void {
  current = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Same as above: keep working in memory.
  }
  listeners.forEach(notify => notify());
}

export function updateDraft(id: string, change: Partial<DraftLine>): void {
  saveDrafts(read().map(draft => (draft.id === id ? applyChange(draft, change) : draft)));
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** null while rendering on the server and during hydration, i.e. "not known yet". */
export function useDrafts(): DraftLine[] | null {
  return useSyncExternalStore<DraftLine[] | null>(subscribe, read, () => null);
}
