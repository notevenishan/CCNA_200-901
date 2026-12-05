import { useEffect, useMemo, useRef, useState } from "react";
import { CornerDownLeft, Search } from "lucide-react";
import { search } from "../data/study";
import { sectionHref } from "../lib/route";
import { InlineNodes } from "./Markdown";
import { Kbd } from "./ui";

const HINTS = ["830", "429", "squash", "vManage", "Threat Grid", "X-Auth-Token", "/26", "EXPOSE", "CNAME", "PATCH"];

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const results = useMemo(() => search(q), [q]);

  useEffect(() => {
    if (open) {
      setSel(0);
      requestAnimationFrame(() => input.current?.select());
    }
  }, [open]);
  useEffect(() => setSel(0), [q]);
  useEffect(() => {
    list.current?.querySelector(`[data-i="${sel}"]`)?.scrollIntoView({ block: "nearest" });
  }, [sel]);

  if (!open) return null;

  const choose = (i: number) => {
    const r = results[i];
    if (!r) return;
    window.location.hash = sectionHref(r.sectionId).slice(1);
    onClose();
  };

  return (
    <div data-modal-open className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 px-3 pt-[10vh] backdrop-blur-[2px]" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-label="Instant lookup"
        className="page-in w-full max-w-[720px] overflow-hidden rounded-[12px] border border-hair-strong bg-panel shadow-[0_24px_60px_-20px_rgba(0,0,0,0.45)]"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 border-b border-hair px-3">
          <Search size={15} className="text-ink-3" />
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setSel((s) => Math.min(s + 1, results.length - 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setSel((s) => Math.max(s - 1, 0));
              } else if (e.key === "Enter") {
                e.preventDefault();
                choose(sel);
              } else if (e.key === "Escape") onClose();
            }}
            placeholder="Port, status code, Git command, product rename, header…"
            className="h-11 flex-1 bg-transparent font-mono text-[13px] text-ink outline-none placeholder:text-ink-3"
            aria-label="Search the notes"
          />
          <Kbd>esc</Kbd>
        </div>
        {!q && (
          <div className="flex flex-wrap gap-1.5 border-b border-hair px-3 py-2">
            {HINTS.map((h) => (
              <button key={h} onClick={() => setQ(h)} className="rounded-full border border-hair px-2.5 py-0.5 font-mono text-[12px] text-ink-2 hover:border-teal hover:text-ink">
                {h}
              </button>
            ))}
          </div>
        )}
        <ul ref={list} className="max-h-[56vh] overflow-y-auto py-1" role="listbox">
          {results.length === 0 && <li className="px-4 py-6 text-center font-mono text-[12px] text-ink-3">No match in the notes.</li>}
          {results.map((r, i) => (
            <li
              key={r.id}
              data-i={i}
              role="option"
              aria-selected={i === sel}
              onMouseEnter={() => setSel(i)}
              onClick={() => choose(i)}
              className={`ui grid cursor-pointer grid-cols-1 items-baseline gap-x-3 gap-y-0.5 border-l-2 px-3 py-[7px] text-[12.5px] sm:grid-cols-[8.5rem_minmax(7rem,auto)_1fr] ${
                i === sel ? "border-teal bg-teal-wash" : "border-transparent"
              }`}
            >
              <span className="truncate text-[12px] text-ink-3" title={r.cat}>
                {r.cat}
              </span>
              <span className="font-mono text-[12px] font-medium text-ink">
                <InlineNodes nodes={r.key} />
              </span>
              <span className="line-clamp-2 text-ink-2">
                <InlineNodes nodes={r.val} />
              </span>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-3 border-t border-hair px-3 py-2 text-[12px] text-ink-3">
          <span className="flex items-center gap-1">
            <Kbd>↑</Kbd>
            <Kbd>↓</Kbd> move
          </span>
          <span className="flex items-center gap-1">
            <Kbd>
              <CornerDownLeft size={10} />
            </Kbd>
            open source section
          </span>
          <span className="ml-auto hidden sm:inline">{results.length} results</span>
        </div>
      </div>
    </div>
  );
}
