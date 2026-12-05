import { useSyncExternalStore } from "react";

export interface Route {
  parts: string[];
  params: URLSearchParams;
}

function parse(): Route {
  const raw = window.location.hash.replace(/^#\/?/, "");
  const [path, query = ""] = raw.split("?");
  const parts = path.split("/").filter(Boolean);
  return { parts: parts.length ? parts : ["bench"], params: new URLSearchParams(query) };
}

let current = parse();
const listeners = new Set<() => void>();
window.addEventListener("hashchange", () => {
  current = parse();
  listeners.forEach((l) => l());
});

export function useRoute(): Route {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => current,
  );
}

export function href(path: string, params?: Record<string, string | number | undefined>) {
  const q = new URLSearchParams();
  Object.entries(params ?? {}).forEach(([k, v]) => {
    if (v !== undefined && v !== "") q.set(k, String(v));
  });
  const qs = q.toString();
  return `#/${path}${qs ? `?${qs}` : ""}`;
}

export function go(path: string, params?: Record<string, string | number | undefined>) {
  window.location.hash = href(path, params);
}

export function sectionHref(sectionId: string) {
  const m = sectionId.match(/^d(\d)-/);
  if (m) return href(`domain/${m[1]}`, { s: sectionId });
  if (sectionId.startsWith("cram-")) return href("cram", { s: sectionId });
  return href("roadmap", { s: sectionId });
}
