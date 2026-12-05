import type { CSSProperties, ReactNode } from "react";
import { TriangleAlert } from "lucide-react";
import { data, domainMastery, domains } from "../data/study";
import { errataLinks } from "../data/traps";
import { href } from "../lib/route";

export const domainStyle = (n: number) => ({ "--dc": `var(--d${n})` }) as CSSProperties;

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex min-w-[1.5em] items-center justify-center rounded-[4px] border border-hair-strong border-b-2 bg-panel px-1 font-mono text-[11px] leading-[1.55] text-ink-2">
      {children}
    </kbd>
  );
}

/** One header pattern for every page. */
export function PageHeader({ kicker, title, description, actions, n }: { kicker?: ReactNode; title: ReactNode; description?: ReactNode; actions?: ReactNode; n?: number }) {
  return (
    <header className="mb-10 flex flex-wrap items-end justify-between gap-x-6 gap-y-4" style={n ? domainStyle(n) : undefined}>
      <div className="min-w-0 max-w-[62ch]">
        {kicker && <div className={`mb-3 font-mono text-[13px] ${n ? "dc-text" : "text-teal-ink"}`}>{kicker}</div>}
        <h1 className="display text-[44px] text-ink sm:text-[52px]">{title}</h1>
        {description && <p className="mt-4 text-[17px] leading-relaxed text-teal-ink/90">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

export function SectionTitle({ title, aside, description }: { title: ReactNode; aside?: ReactNode; description?: ReactNode }) {
  return (
    <div className="mb-6 mt-20 flex flex-wrap items-end justify-between gap-3 first:mt-0">
      <div>
        <h2 className="display text-[34px] text-ink sm:text-[40px]">{title}</h2>
        {description && <p className="mt-2 text-[15.5px] text-ink-2">{description}</p>}
      </div>
      {aside}
    </div>
  );
}

export function Button({
  children,
  onClick,
  href: to,
  variant = "secondary",
  disabled,
  title,
}: {
  children: ReactNode;
  onClick?: () => void;
  href?: string;
  variant?: "primary" | "secondary" | "ghost";
  disabled?: boolean;
  title?: string;
}) {
  const base = `btn btn-${variant}`;
  if (to)
    return (
      <a href={to} className={base} title={title}>
        {children}
      </a>
    );
  return (
    <button type="button" onClick={onClick} disabled={disabled} className={base} title={title}>
      {children}
    </button>
  );
}

export function Segmented<T extends string | number>({ value, options, onChange, label }: { value: T; options: { value: T; label: ReactNode; n?: number }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div className="inline-flex flex-wrap rounded-[8px] border border-hair bg-sunk p-0.5" role="radiogroup" aria-label={label}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={String(o.value)}
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            style={o.n ? domainStyle(o.n) : undefined}
            className={`flex items-center gap-1.5 rounded-[6px] px-2.5 py-1 font-mono text-[12.5px] transition-colors ${active ? "bg-panel text-ink ring-1 ring-hair-strong" : "text-ink-3 hover:text-ink"}`}
          >
            {o.n && <span className="dc-bg h-2 w-2 rounded-full" />}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function Meter({ value, className = "h-1.5", n }: { value: number; className?: string; n?: number }) {
  return (
    <div className={`relative w-full overflow-hidden rounded-full ${n ? "dc-track" : "bg-hair/70"} ${className}`} style={n ? domainStyle(n) : undefined}>
      <div
        className={`absolute inset-y-0 left-0 rounded-full transition-[width] duration-500 ${n ? "dc-bg" : value >= 1 ? "bg-emerald" : "bg-teal"}`}
        style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%` }}
      />
    </div>
  );
}

export function Chip({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "teal" | "amber" | "emerald" | "danger" }) {
  const tones = {
    neutral: "border-hair text-ink-2 bg-sunk",
    teal: "border-teal/40 text-teal-ink bg-teal-wash",
    amber: "border-amber/50 text-amber-ink bg-amber-wash",
    emerald: "border-emerald/40 text-emerald bg-emerald-wash",
    danger: "border-danger/40 text-danger bg-danger-wash",
  };
  return <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-[1px] text-[12px] font-medium ${tones[tone]}`}>{children}</span>;
}

export function DomainTag({ n, withName = false }: { n: number; withName?: boolean }) {
  const d = domains.find((x) => x.n === n)!;
  return (
    <span style={domainStyle(n)} className="dc-wash dc-text inline-flex items-center gap-1.5 rounded-full px-2 py-[1px] text-[12px] font-medium">
      <span className="dc-bg h-1.5 w-1.5 rounded-full" />
      Domain {n}
      {withName && <span className="text-ink-2">· {d.name}</span>}
    </span>
  );
}

/** Donut split by exam weight; each arc fills with that domain's mastery. */
export function ReadinessRing({ sections, size = 168, stroke = 14 }: { sections: Record<string, boolean>; size?: number; stroke?: number }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const gap = 3;
  let offset = 0;
  const total = domains.reduce((a, d) => a + d.weight * domainMastery(d, sections).ratio, 0);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`Weighted readiness ${Math.round(total)}%`}>
      <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
        {domains.map((d) => {
          const len = (d.weight / 100) * c - gap;
          const fill = len * domainMastery(d, sections).ratio;
          const start = offset;
          offset += (d.weight / 100) * c;
          return (
            <g key={d.n} style={domainStyle(d.n)}>
              <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--dc)" strokeOpacity="0.16" strokeWidth={stroke} strokeDasharray={`${len} ${c}`} strokeDashoffset={-start} />
              <circle
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke="var(--dc)"
                strokeWidth={stroke}
                strokeDasharray={`${fill} ${c}`}
                strokeDashoffset={-start}
                style={{ transition: "stroke-dasharray .6s ease" }}
              />
            </g>
          );
        })}
      </g>
      <text x="50%" y="48%" textAnchor="middle" className="fill-ink font-display" fontSize={size * 0.24} fontWeight="300" letterSpacing="-0.04em">
        {Math.round(total)}
        <tspan fontSize={size * 0.11}>%</tspan>
      </text>
      <text x="50%" y="63%" textAnchor="middle" className="fill-ink-3 font-mono" fontSize={size * 0.07}>
        ready
      </text>
    </svg>
  );
}

/** Errata parsed from the Markdown whose link points at a given section. */
export function errataForSection(sectionId: string) {
  return data.errata.filter((e) => errataLinks.some((l) => l.sectionId === sectionId && l.test.test(e.text)));
}

export function errataForPattern(qText: string) {
  return data.errata.filter((e) => errataLinks.some((l) => l.patternMatch?.test(qText) && l.test.test(e.text)));
}

export function ErrataBadge({ label, q, title }: { label: string; q?: string; title?: string }) {
  return (
    <a
      href={href("errata", { q })}
      title={title ?? "Answer-key warning: open in Traps & errata"}
      className="inline-flex items-center gap-1 rounded-full border border-amber/50 bg-amber-wash px-2 py-[1px] text-[12px] font-medium text-amber-ink hover:border-amber"
    >
      <TriangleAlert size={12} strokeWidth={2.2} />
      {label}
    </a>
  );
}

export function NoLabsBanner({ children }: { children?: ReactNode }) {
  return (
    <div className="flex items-center gap-3 rounded-[10px] border border-hair bg-teal-wash px-4 py-3">
      <span className="shrink-0 rounded-[5px] border border-teal/40 px-2 py-0.5 font-mono text-[12px] text-teal-ink">No live labs</span>
      <p className="text-[14.5px] leading-snug text-ink-2">{children ?? "Every 200-901 question is objective: read an exhibit, then choose, match or fill a blank."}</p>
    </div>
  );
}

export function ExamStylePill() {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-hair px-3 py-1 font-mono text-[12px] text-ink-2" title="200-901 has no live CLI or configuration labs">
      <span className="h-1.5 w-1.5 rounded-full bg-teal" />
      no live labs
    </span>
  );
}
