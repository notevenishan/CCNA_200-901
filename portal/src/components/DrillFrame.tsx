import type { ReactNode } from "react";
import { domains } from "../data/study";
import { drillModes, type DrillMode } from "../data/modes";
import { href } from "../lib/route";
import { ExamStylePill, Kbd, PageHeader, Segmented } from "./ui";

export function DomainFilter({ value, onChange, counts }: { value: number; onChange: (n: number) => void; counts?: Record<number, number> }) {
  return (
    <Segmented
      label="Domain"
      value={value}
      onChange={onChange}
      options={[
        { value: 0, label: <>All{counts && <span className="text-ink-3"> {counts[0]}</span>}</> },
        ...domains.map((d) => ({
          value: d.n,
          n: d.n,
          label: (
            <>
              D{d.n}
              {counts && <span className="text-ink-3"> {counts[d.n] ?? 0}</span>}
            </>
          ),
        })),
      ]}
    />
  );
}

export function KeyLegend({ keys }: { keys: [ReactNode, string][] }) {
  return (
    <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-1.5 border-t border-hair pt-4 text-[12.5px] text-ink-3">
      <span className="font-medium text-ink-2">Shortcuts</span>
      {keys.map(([k, label], i) => (
        <span key={i} className="flex items-center gap-1.5">
          {k}
          {label}
        </span>
      ))}
    </div>
  );
}

export const K = Kbd;

export function DrillFrame({ mode, controls, children }: { mode: DrillMode["id"]; controls?: ReactNode; children: ReactNode }) {
  const m = drillModes.find((x) => x.id === mode)!;
  return (
    <div className="mx-auto max-w-[1040px] px-5 pt-14 sm:px-8">
      <PageHeader kicker={`Practice · ${m.examType}`} title={m.title} description={m.description} actions={<ExamStylePill />} />
      {controls && <div className="card mb-6 flex flex-wrap items-center gap-3 px-4 py-3">{controls}</div>}
      {children}
    </div>
  );
}

export function DrillHub() {
  return (
    <div className="mx-auto max-w-[1040px] px-5 pt-14 sm:px-8">
      <PageHeader
        kicker="Practice"
        title="Exam-style drills"
        description="200-901 has no live CLI or configuration labs. Every question is objective, so these four drills copy the real item types: read an exhibit, then choose, match or complete."
        actions={<ExamStylePill />}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        {drillModes.map((m, i) => (
          <a key={m.id} href={href(`drill/${m.id}`)} className="card group flex gap-5 p-6">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-[10px] border border-hair-strong text-teal-ink transition-colors group-hover:border-teal">
              <m.icon size={22} />
            </span>
            <span className="flex-1">
              <span className="text-[12.5px] text-ink-3">
                Mode {i + 1} · {m.examType}
              </span>
              <span className="mt-0.5 block font-display text-[18px] font-semibold">{m.title}</span>
              <span className="mt-1.5 block text-[14px] leading-relaxed text-ink-2">{m.description}</span>
              <span className="mt-3 inline-block text-[13px] font-medium text-teal-ink">{m.count} →</span>
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}
