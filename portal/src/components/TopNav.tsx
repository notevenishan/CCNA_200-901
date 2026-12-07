import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronDown, Menu, Moon, PanelRight, Search, Sun, X } from "lucide-react";
import { domainMastery, domains, readiness } from "../data/study";
import { dumpsMeta } from "../data/dumps";
import { BRAND } from "../lib/brand";
import { drillModes } from "../data/modes";
import { setTheme, useApp } from "../lib/store";
import { href, useRoute } from "../lib/route";
import { domainStyle, Kbd } from "./ui";

export function BrandMark() {
  return (
    <span className="grid h-7 w-7 grid-cols-3 place-items-center gap-[2px] rounded-[6px] border border-hair-strong p-[5px]" aria-hidden>
      {Array.from({ length: 9 }, (_, i) => (
        <span key={i} className={`h-[3px] w-[3px] rounded-full ${[1, 3, 4, 5, 7].includes(i) ? "bg-teal" : "bg-ink-3/60"}`} />
      ))}
    </span>
  );
}

function useOutside(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && close();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);
  return ref;
}

function ChapterList({ sections, onPick }: { sections: Record<string, boolean>; onPick?: () => void }) {
  return (
    <div className="grid gap-1 sm:grid-cols-2">
      {domains.map((d) => {
        const m = domainMastery(d, sections);
        return (
          <a key={d.n} href={href(`domain/${d.n}`)} onClick={onPick} style={domainStyle(d.n)} className="group rounded-[8px] p-3 transition-colors hover:bg-teal-wash">
            <div className="flex items-baseline gap-3">
              <span className="dc-text font-mono text-[13px]">0{d.n}</span>
              <span className="flex-1 text-[14px] leading-snug text-ink">{d.name}</span>
              <span className="font-mono text-[12px] text-ink-3">{d.weight}%</span>
            </div>
            <div className="dc-track mt-2 ml-8 h-[3px] overflow-hidden rounded-full">
              <div className="dc-bg h-full rounded-full" style={{ width: `${m.ratio * 100}%` }} />
            </div>
          </a>
        );
      })}
    </div>
  );
}

function PracticeList({ onPick }: { onPick?: () => void }) {
  return (
    <div className="grid gap-1 sm:grid-cols-2">
      {drillModes.map((m) => (
        <a key={m.id} href={href(`drill/${m.id}`)} onClick={onPick} className="flex gap-3 rounded-[8px] p-3 transition-colors hover:bg-teal-wash">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[7px] border border-hair text-teal-ink">
            <m.icon size={16} />
          </span>
          <span>
            <span className="block text-[14px] text-ink">{m.title}</span>
            <span className="block font-mono text-[11.5px] text-ink-3">{m.count}</span>
          </span>
        </a>
      ))}
    </div>
  );
}

function Dropdown({ label, active, children, width }: { label: string; active: boolean; children: (close: () => void) => ReactNode; width: string }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const ref = useOutside(open, close);
  return (
    <div ref={ref} className="relative" onMouseLeave={close}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        onMouseEnter={() => setOpen(true)}
        aria-expanded={open}
        className={`flex items-center gap-1 rounded-[6px] px-3 py-1.5 font-mono text-[13px] transition-colors ${active || open ? "text-ink" : "text-ink-2 hover:text-ink"}`}
      >
        {label}
        <ChevronDown size={13} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="absolute top-full left-1/2 z-50 -translate-x-1/2 pt-2">
          <div className={`page-in rounded-[12px] border border-hair-strong bg-panel p-2 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.7)] ${width}`}>{children(close)}</div>
        </div>
      )}
    </div>
  );
}

function NavLink({ to, active, children }: { to: string; active: boolean; children: ReactNode }) {
  return (
    <a href={to} onClick={() => window.location.hash === to && window.dispatchEvent(new Event("dumps:home"))} className={`rounded-[6px] px-3 py-1.5 font-mono text-[13px] transition-colors ${active ? "text-ink" : "text-ink-2 hover:text-ink"}`}>
      {children}
    </a>
  );
}

export function TopNav({ onPalette, onRef }: { onPalette: () => void; onRef: () => void }) {
  const theme = useApp((s) => s.theme);
  const sections = useApp((s) => s.sections);
  const { parts } = useRoute();
  const [view] = parts;
  const [menu, setMenu] = useState(false);
  const ready = Math.round(readiness(sections) * 100);
  const icon = "grid h-9 w-9 place-items-center rounded-[6px] text-ink-2 transition-colors hover:bg-teal-wash hover:text-ink";

  return (
    <div className="sticky top-0 z-30 px-3 pt-3 sm:px-6">
      <nav className="mx-auto flex h-14 max-w-[1240px] items-center gap-2 rounded-[10px] border border-hair bg-paper/80 px-3 backdrop-blur-md">
        <a href={href("bench")} className="flex items-center gap-2.5 pr-3 pl-1">
          <BrandMark />
          <span className="text-[15px] font-medium tracking-[-0.01em] whitespace-nowrap text-ink">{BRAND}</span>
          <span className="hidden font-mono text-[11.5px] text-ink-3 sm:inline">200-901</span>
        </a>

        <div className="hidden flex-1 items-center justify-center gap-0.5 lg:flex">
          <Dropdown label="Chapters" active={view === "domain"} width="w-[600px]">
            {(close) => <ChapterList sections={sections} onPick={close} />}
          </Dropdown>
          <Dropdown label="Practice" active={view === "drill"} width="w-[520px]">
            {(close) => <PracticeList onPick={close} />}
          </Dropdown>
          <NavLink to={href("dumps")} active={view === "dumps"}>
            Practice dumps <span className="text-teal-ink">{dumpsMeta.total}</span>
          </NavLink>
          <NavLink to={href("cram")} active={view === "cram"}>
            Cram sheet
          </NavLink>
          <NavLink to={href("roadmap")} active={view === "roadmap"}>
            Study plan
          </NavLink>
        </div>
        <div className="flex-1 lg:hidden" />

        <button type="button" onClick={onPalette} className="hidden h-9 items-center gap-2 rounded-[6px] border border-hair px-2.5 font-mono text-[12.5px] text-ink-3 transition-colors hover:border-hair-strong hover:text-ink sm:flex">
          <Search size={14} /> Search <Kbd>⌘K</Kbd>
        </button>
        <button type="button" onClick={onPalette} className={`${icon} sm:hidden`} aria-label="Search">
          <Search size={17} />
        </button>
        <button type="button" onClick={onRef} className={icon} aria-label="Quick reference" title="Quick reference ( \\ )">
          <PanelRight size={17} />
        </button>
        <button type="button" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} className={icon} aria-label="Toggle theme" title={theme === "dark" ? "Day mode" : "Night mode"}>
          {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
        </button>
        <a href={href("bench")} className="btn btn-primary ml-1 hidden md:inline-flex" title="Weighted exam readiness">
          {ready}% ready
        </a>
        <button type="button" onClick={() => setMenu(true)} className={`${icon} lg:hidden`} aria-label="Open menu">
          <Menu size={18} />
        </button>
      </nav>

      {menu && (
        <div data-modal-open className="fixed inset-0 z-50 overflow-y-auto bg-paper/95 px-4 pt-4 pb-10 backdrop-blur-md lg:hidden">
          <div className="mx-auto max-w-[640px]">
            <div className="flex items-center justify-between">
              <span className="text-[15px] font-medium">{BRAND}</span>
              <button type="button" onClick={() => setMenu(false)} className={icon} aria-label="Close menu">
                <X size={18} />
              </button>
            </div>
            <div className="mt-6 font-mono text-[12px] text-ink-3">Chapters</div>
            <ChapterList sections={sections} onPick={() => setMenu(false)} />
            <div className="mt-6 font-mono text-[12px] text-ink-3">Practice</div>
            <PracticeList onPick={() => setMenu(false)} />
            <div className="mt-6 grid gap-1 font-mono text-[14px]">
              {[
                ["Home", "bench"],
                ["Practice dumps", "dumps"],
                ["Cram sheet", "cram"],
                ["Study plan", "roadmap"],
              ].map(([l, to]) => (
                <a key={to} href={href(to)} onClick={() => (setMenu(false), window.location.hash === href(to) && window.dispatchEvent(new Event("dumps:home")))} className="rounded-[8px] p-3 text-ink-2 hover:bg-teal-wash hover:text-ink">
                  {l}
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
