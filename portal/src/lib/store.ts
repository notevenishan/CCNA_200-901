import { useSyncExternalStore } from "react";

export interface DrillResult {
  d: number;
  c: number;
  w: number;
  last: 0 | 1;
  at: number;
}

export interface AppState {
  /** 2 = dark-navy redesign; older saves are moved to the new default theme once */
  v?: number;
  theme: "light" | "dark";
  drawer: boolean;
  sections: Record<string, boolean>;
  results: Record<string, DrillResult>;
  roadmap: Record<string, boolean>;
  exhibitTimer: "auto" | "manual";
}

const KEY = "ccnaauto.fieldmanual.v1";

const defaults: AppState = {
  v: 2,
  theme: "dark",
  drawer: true,
  sections: {},
  results: {},
  roadmap: {},
  exhibitTimer: "auto",
};

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaults;
    const saved = JSON.parse(raw);
    return saved.v === 2 ? { ...defaults, ...saved } : { ...defaults, ...saved, v: 2, theme: "dark" };
  } catch {
    return defaults;
  }
}

let state: AppState = load();
const listeners = new Set<() => void>();

export function getState() {
  return state;
}

export function update(fn: (s: AppState) => Partial<AppState>) {
  state = { ...state, ...fn(state) };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // storage full or blocked: keep the in-memory state
  }
  listeners.forEach((l) => l());
}

export function useApp<T>(select: (s: AppState) => T): T {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => select(state),
  );
}

export function toggleSection(id: string) {
  update((s) => ({ sections: { ...s.sections, [id]: !s.sections[id] } }));
}

export function setSections(ids: string[], value: boolean) {
  update((s) => {
    const next = { ...s.sections };
    ids.forEach((id) => (next[id] = value));
    return { sections: next };
  });
}

export function recordResult(id: string, domain: number, ok: boolean) {
  update((s) => {
    const prev = s.results[id] ?? { d: domain, c: 0, w: 0, last: 0, at: 0 };
    return {
      results: {
        ...s.results,
        [id]: { d: domain, c: prev.c + (ok ? 1 : 0), w: prev.w + (ok ? 0 : 1), last: ok ? 1 : 0, at: Date.now() },
      },
    };
  });
}

export function resetResults(prefix?: string) {
  update((s) => {
    if (!prefix) return { results: {} };
    const next: Record<string, DrillResult> = {};
    for (const [k, v] of Object.entries(s.results)) if (!k.startsWith(prefix)) next[k] = v;
    return { results: next };
  });
}

export function setTheme(theme: AppState["theme"]) {
  document.documentElement.dataset.theme = theme;
  update(() => ({ theme }));
}
