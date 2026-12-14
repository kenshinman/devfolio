"use client";

import { useSyncExternalStore } from "react";
import type { GithubSummary } from "@/content/schema";

export type Theme = "night" | "day";

type State = {
  /** Index of the section nearest the viewport centre. */
  active: number;
  theme: Theme;
  github: GithubSummary | null;
  hoveredSkill: string | null;
  hoveredProject: string | null;
  reducedMotion: boolean;
};

let state: State = {
  active: 0,
  theme: "night",
  github: null,
  hoveredSkill: null,
  hoveredProject: null,
  reducedMotion: false,
};

const listeners = new Set<() => void>();

/**
 * Selected office camera stop.
 * Read every frame by the camera rig, so it lives outside React state.
 */
export const scroll = { stop: 0 };

export const pointer = {
  x: 0,
  y: 0,
  set(x: number, y: number) {
    this.x = x;
    this.y = y;
  },
};

export function setCameraStop(stop: number) {
  scroll.stop = stop;
}

export const store = {
  get: () => state,
  set(patch: Partial<State>) {
    const next = { ...state, ...patch };
    if (Object.keys(patch).every((k) => next[k as keyof State] === state[k as keyof State])) return;
    state = next;
    listeners.forEach((l) => l());
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
};

export function useStore<T>(select: (s: State) => T): T {
  return useSyncExternalStore(
    store.subscribe,
    () => select(state),
    () => select(state),
  );
}
