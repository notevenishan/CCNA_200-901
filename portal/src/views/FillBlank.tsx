import { Fragment, useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import { fillBlanks } from "../data/fillBlanks";
import { recordResult, useApp } from "../lib/store";
import { go, sectionHref } from "../lib/route";
import { drillKeys, shuffle } from "../lib/util";
import { Ticked } from "../components/Markdown";
import { DomainFilter, DrillFrame, K, KeyLegend } from "../components/DrillFrame";
import { Button, domainStyle, DomainTag, ErrataBadge } from "../components/ui";
interface Token {
  key: number;
  text: string;
}

export function FillBlank({ domain, start }: { domain: number; start?: string }) {
  const results = useApp((s) => s.results);
  const list = useMemo(() => fillBlanks.filter((f) => !domain || f.domain === domain), [domain]);
  const [idx, setIdx] = useState(() => Math.max(0, list.findIndex((f) => f.id === start)));
  const ex = list[Math.min(idx, list.length - 1)];

  const [seed, setSeed] = useState(1);
  const bank: Token[] = useMemo(
    () => (ex ? shuffle([...ex.answers, ...ex.distractors].map((text, key) => ({ key, text })), ex.id.length * 31 + seed) : []),
    [ex, seed],
  );
  const [filled, setFilled] = useState<(Token | null)[]>([]);
  const [active, setActive] = useState(0);
  const [checked, setChecked] = useState(false);
  const [dragKey, setDragKey] = useState<number | null>(null);

  useEffect(() => {
    setFilled(ex ? ex.answers.map(() => null) : []);
    setActive(0);
    setChecked(false);
  }, [ex, seed]);

  useEffect(() => setIdx(0), [domain]);

  const used = new Set(filled.filter(Boolean).map((t) => t!.key));
  const allFilled = filled.length > 0 && filled.every(Boolean);
  const correctness = ex ? filled.map((t, i) => t?.text === ex.answers[i]) : [];
  const score = correctness.filter(Boolean).length;

  const place = (slot: number, tok: Token) => {
    if (checked) return;
    const next = filled.map((t) => (t?.key === tok.key ? null : t));
    next[slot] = tok;
    setFilled(next);
    const after = next.findIndex((t, i) => !t && i > slot);
    const anyEmpty = after >= 0 ? after : next.findIndex((t) => !t);
    setActive(anyEmpty >= 0 ? anyEmpty : slot);
  };

  const clear = (slot: number) => {
    if (checked) return;
    setFilled((f) => f.map((t, i) => (i === slot ? null : t)));
    setActive(slot);
  };

  const check = () => {
    if (!ex || !allFilled || checked) return;
    setChecked(true);
    recordResult(ex.id, ex.domain, correctness.every(Boolean));
  };

  const step = (d: number) => setIdx((i) => Math.max(0, Math.min(list.length - 1, i + d)));

  useEffect(() => {
    const avail = bank.filter((t) => !used.has(t.key));
    const handlers: Record<string, () => void> = {
      j: () => step(1),
      k: () => step(-1),
      Space: () => (checked ? step(1) : check()),
      Enter: () => (checked ? step(1) : check()),
      Backspace: () => clear(active),
      ArrowRight: () => setActive((a) => (a + 1) % Math.max(1, filled.length)),
      ArrowLeft: () => setActive((a) => (a - 1 + filled.length) % Math.max(1, filled.length)),
      r: () => setSeed((s) => s + 1),
    };
    avail.slice(0, 9).forEach((t, n) => (handlers[String(n + 1)] = () => place(active, t)));
    const onKey = drillKeys(handlers);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!ex) return null;
  const segments = ex.template.split(/(\[\[\d+\]\])/g);
  const avail = bank.filter((t) => !used.has(t.key));
  const counts: Record<number, number> = { 0: fillBlanks.length };
  fillBlanks.forEach((f) => (counts[f.domain] = (counts[f.domain] ?? 0) + 1));

  return (
    <DrillFrame mode="fill" controls={<DomainFilter value={domain} onChange={(n) => go("drill/fill", { domain: n || undefined })} counts={counts} />}>
      <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        <nav className="card hidden self-start overflow-hidden lg:block" aria-label="Exercises">
          <div className="border-b border-hair px-4 py-2.5 text-[13px] font-semibold">Exercises</div>
          <ol className="max-h-[68vh] overflow-y-auto py-1">
            {list.map((f, i) => {
              const r = results[f.id];
              return (
                <li key={f.id} style={domainStyle(f.domain)}>
                  <button
                    onClick={() => setIdx(i)}
                    className={`flex w-full items-start gap-2.5 border-l-2 px-3.5 py-2 text-left text-[13px] leading-snug transition-colors ${
                      i === idx ? "dc-border dc-wash text-ink" : "border-transparent text-ink-2 hover:bg-sunk/60"
                    }`}
                  >
                    <span className={`mt-[5px] h-2 w-2 shrink-0 rounded-full ${!r ? "bg-hair-strong" : r.last ? "bg-emerald" : "bg-amber"}`} title={!r ? "Not tried" : r.last ? "Correct last time" : "Missed last time"} />
                    <span>{f.title}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        <section className="card min-w-0 overflow-hidden" style={domainStyle(ex.domain)}>
          <div className="dc-bg h-1" />
          <div className="p-6">
            <div className="flex flex-wrap items-center gap-2 text-[13px] text-ink-3">
              <DomainTag n={ex.domain} />
              <span>
                Exercise {idx + 1} of {list.length}
              </span>
              {ex.errata && <ErrataBadge label={`Practice key is wrong: ${ex.errata}`} q={ex.errata} />}
              <a href={sectionHref(ex.sectionId)} className="ml-auto hover:text-teal-ink">
                Review topic →
              </a>
            </div>
            <h2 className="mt-3 font-display text-[21px] font-semibold">{ex.title}</h2>
            <p className="ui mt-1 text-[14.5px] leading-relaxed text-ink-2">
              <Ticked text={ex.prompt} />
            </p>

            <div className="mt-5 overflow-hidden rounded-[8px] border border-plate-hair bg-plate">
              <div className="flex items-center justify-between border-b border-plate-hair px-4 py-2 text-[12.5px] text-[#8b96a2]">
                <span>Complete the blanks</span>
                <span>
                  {filled.filter(Boolean).length}/{filled.length} filled
                </span>
              </div>
              <pre className="overflow-x-auto px-5 py-4 font-mono text-[13.5px] leading-[2.1] text-plate-ink">
                {segments.map((seg, i) => {
                  const m = seg.match(/^\[\[(\d+)\]\]$/);
                  if (!m) return <Fragment key={i}>{seg}</Fragment>;
                  const slot = Number(m[1]);
                  const tok = filled[slot];
                  const ok = correctness[slot];
                  const tone = checked
                    ? ok
                      ? "border-emerald bg-emerald/20 text-[#9be7c6]"
                      : "border-danger bg-danger/25 text-[#ffb4aa]"
                    : slot === active
                      ? "border-teal bg-teal/20 text-white"
                      : "border-[#3a4552] text-plate-ink";
                  return (
                    <span key={i} className="relative inline-flex flex-col align-baseline">
                      <button
                        type="button"
                        onClick={() => (tok ? clear(slot) : setActive(slot))}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                          e.preventDefault();
                          const t = bank.find((b) => b.key === dragKey);
                          if (t) place(slot, t);
                        }}
                        className={`mx-[1px] inline-block min-w-[4.5ch] rounded-[5px] border border-dashed px-1.5 leading-[1.55] transition-colors ${tok ? "border-solid" : ""} ${tone}`}
                        aria-label={`Blank ${slot + 1}${tok ? `: ${tok.text}` : ""}`}
                      >
                        {tok ? tok.text : <span className="text-[#66727f]">{slot + 1}</span>}
                      </button>
                      {checked && !ok && <span className="absolute top-full left-0 -mt-1 font-mono text-[11px] leading-none whitespace-nowrap text-[#9be7c6]">{ex.answers[slot]}</span>}
                    </span>
                  );
                })}
              </pre>
            </div>

            <div className="mt-4">
              <div className="mb-2 flex items-center justify-between text-[13px]">
                <span className="font-medium text-ink">
                  Token bank <span className="font-normal text-ink-3">· click or drag into blank {active + 1}</span>
                </span>
                <Button variant="ghost" onClick={() => setSeed((s) => s + 1)}>
                  <RotateCcw size={13} /> Reset
                </Button>
              </div>
              <div className="flex min-h-[40px] flex-wrap gap-2">
                {avail.map((t, n) => (
                  <button
                    key={t.key}
                    draggable={!checked}
                    onDragStart={() => setDragKey(t.key)}
                    onDragEnd={() => setDragKey(null)}
                    onClick={() => place(active, t)}
                    disabled={checked}
                    className="group inline-flex cursor-grab items-center gap-2 rounded-[6px] border border-hair bg-paper px-2.5 py-1.5 font-mono text-[13px] text-ink shadow-[var(--lift)] transition-colors hover:border-teal active:cursor-grabbing disabled:opacity-50"
                  >
                    {n < 9 && <span className="font-display text-[11px] text-ink-3 group-hover:text-teal-ink">{n + 1}</span>}
                    {t.text}
                  </button>
                ))}
                {avail.length === 0 && <span className="self-center text-[13px] text-ink-3">All tokens placed.</span>}
              </div>
            </div>

            {checked && (
              <div className={`ui page-in mt-5 rounded-[8px] px-4 py-3 text-[14.5px] leading-relaxed text-ink ${score === ex.answers.length ? "bg-emerald-wash" : "bg-amber-wash"}`}>
                <div className={`mb-1 font-semibold ${score === ex.answers.length ? "text-emerald" : "text-amber-ink"}`}>
                  {score === ex.answers.length ? "All blanks correct" : `${score} of ${ex.answers.length} blanks correct`}
                </div>
                <Ticked text={ex.explain} />
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-hair bg-sunk/40 px-5 py-3">
            <Button variant="ghost" onClick={() => step(-1)} disabled={idx === 0}>
              <ArrowLeft size={14} /> Previous
            </Button>
            {!checked ? (
              <Button variant="primary" onClick={check} disabled={!allFilled}>
                Check answers
              </Button>
            ) : (
              <Button variant="primary" onClick={() => step(1)} disabled={idx >= list.length - 1}>
                Next exercise <ArrowRight size={14} />
              </Button>
            )}
            <Button variant="ghost" onClick={() => step(1)} disabled={idx >= list.length - 1}>
              Skip <ArrowRight size={14} />
            </Button>
          </div>
        </section>
      </div>

      <KeyLegend
        keys={[
          [<><K>1</K>–<K>9</K></>, "place token"],
          [<><K>←</K><K>→</K></>, "move between blanks"],
          [<K>⌫</K>, "clear blank"],
          [<K>Space</K>, "check / next"],
          [<><K>J</K><K>K</K></>, "next / previous exercise"],
        ]}
      />
    </DrillFrame>
  );
}
