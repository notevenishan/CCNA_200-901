import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { cellText, quickRef, type RefRow } from "../data/study";
import { InlineNodes } from "./Markdown";
import { Segmented } from "./ui";

const TABS = [
  { value: "ports", label: "Ports" },
  { value: "http", label: "HTTP codes" },
  { value: "auth", label: "Auth" },
  { value: "renames", label: "v1.1 names" },
] as const;

type TabId = (typeof TABS)[number]["value"];

function codeTone(code: string) {
  if (/^2/.test(code)) return "text-emerald";
  if (/^4/.test(code)) return "text-amber-ink";
  if (/^5/.test(code)) return "text-danger";
  return "text-ink-2";
}

function Rows({ rows, tab }: { rows: RefRow[]; tab: TabId }) {
  const mono = tab === "ports" || tab === "http";
  return (
    <ul className="divide-y divide-hair">
      {rows.map((r, i) => {
        const key = cellText(r.key);
        return (
          <li key={i} className={`ui grid gap-x-4 px-5 py-2.5 text-[13.5px] leading-snug ${mono ? "grid-cols-[5.5rem_1fr]" : "grid-cols-1 gap-y-0.5"}`}>
            <span className={`${mono ? "font-mono text-[13px] font-semibold" : "font-medium"} ${tab === "http" ? codeTone(key) : "text-ink"}`}>
              <InlineNodes nodes={r.key} />
            </span>
            <span className="text-ink-2">
              <InlineNodes nodes={r.val} />
              {r.extra && cellText(r.extra) && cellText(r.extra) !== "–" ? (
                <span className="mt-0.5 block text-[12.5px] text-ink-3">
                  <InlineNodes nodes={r.extra} />
                </span>
              ) : null}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

export function QuickRefDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [tab, setTab] = useState<TabId>("ports");
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  const rows = quickRef[tab];
  return (
    <div data-modal-open className="fixed inset-0 z-40 flex justify-end bg-black/50" onMouseDown={onClose}>
      <aside
        className="page-in flex h-full w-full max-w-[420px] flex-col border-l border-hair bg-panel shadow-[-12px_0_40px_-20px_rgba(0,0,0,0.4)]"
        aria-label="Quick reference"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 pt-5 pb-3">
          <div>
            <h2 className="font-display text-[18px] font-semibold">Quick reference</h2>
          </div>
          <button type="button" onClick={onClose} className="grid h-8 w-8 place-items-center rounded-[6px] text-ink-3 hover:bg-sunk hover:text-ink" aria-label="Close">
            <X size={17} />
          </button>
        </div>
        <div className="px-5 pb-3">
          <Segmented label="Reference table" value={tab} options={TABS.map((t) => ({ value: t.value, label: t.label }))} onChange={setTab} />
        </div>
        <div className="flex-1 overflow-y-auto border-t border-hair">
          <Rows rows={rows} tab={tab} />
        </div>
      </aside>
    </div>
  );
}
