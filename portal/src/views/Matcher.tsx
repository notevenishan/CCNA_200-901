import { useEffect, useMemo, useState } from "react";
import { GripVertical, RotateCcw } from "lucide-react";
import { matcherSets, type MatchTarget } from "../data/matchers";
import { recordResult, useApp } from "../lib/store";
import { go, sectionHref } from "../lib/route";
import { drillKeys, sample, shuffle } from "../lib/util";
import { InlineNodes } from "../components/Markdown";
import { DrillFrame, K, KeyLegend } from "../components/DrillFrame";
import { Button, domainStyle, DomainTag } from "../components/ui";

interface ChipTok {
  key: number;
  text: string;
}

export function Matcher({ setId }: { setId?: string }) {
  const results = useApp((s) => s.results);
  const set = matcherSets.find((m) => m.id === setId) ?? matcherSets[0];
  const [round, setRound] = useState(0);

  const targets: MatchTarget[] = useMemo(() => (set.round && set.round < set.targets.length ? sample(set.targets, set.round) : shuffle(set.targets)), [set, round]);
  const chips: ChipTok[] = useMemo(() => shuffle(targets.flatMap((t) => t.answers).concat(set.extraChips ?? []).map((text, key) => ({ key, text }))), [targets, set]);

  const [placed, setPlaced] = useState<Record<number, number>>({});
  const [selected, setSelected] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [drag, setDrag] = useState<number | null>(null);

  useEffect(() => {
    setPlaced({});
    setSelected(null);
    setChecked(false);
  }, [targets]);

  const inTarget = (ti: number) => chips.filter((c) => placed[c.key] === ti);
  const bank = chips.filter((c) => placed[c.key] === undefined);

  const drop = (ti: number, key: number | null) => {
    if (key === null || checked) return;
    setPlaced((p) => {
      const next = { ...p };
      if (!set.multi) for (const [k, v] of Object.entries(next)) if (v === ti) delete next[Number(k)];
      next[key] = ti;
      return next;
    });
    setSelected(null);
  };

  const unplace = (key: number) => {
    if (checked) return;
    setPlaced((p) => {
      const next = { ...p };
      delete next[key];
      return next;
    });
  };

  const isRight = (c: ChipTok) => placed[c.key] !== undefined && targets[placed[c.key]].answers.includes(c.text);
  const complete = set.multi ? bank.length === 0 : targets.every((_, i) => inTarget(i).length === 1);
  const rightCount = chips.filter(isRight).length;

  const check = () => {
    if (!complete || checked) return;
    setChecked(true);
    recordResult(set.id, set.domain, rightCount === chips.length);
  };
  const again = () => setRound((r) => r + 1);
  const switchSet = (d: number) => {
    const i = matcherSets.findIndex((m) => m.id === set.id);
    const next = matcherSets[(i + d + matcherSets.length) % matcherSets.length];
    go("drill/match", { set: next.id });
  };

  useEffect(() => {
    const handlers: Record<string, () => void> = {
      Space: () => (checked ? again() : check()),
      Enter: () => (checked ? again() : check()),
      j: () => switchSet(1),
      k: () => switchSet(-1),
      r: again,
      Escape: () => setSelected(null),
    };
    targets.slice(0, 9).forEach((_, i) => (handlers[String(i + 1)] = () => selected !== null && drop(i, selected)));
    const onKey = drillKeys(handlers);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });


  return (
    <DrillFrame mode="match">
      <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        <nav className="card self-start overflow-hidden" aria-label="Matching sets">
          <div className="border-b border-hair px-4 py-2.5 text-[13px] font-semibold">Sets</div>
          <ul className="py-1">
            {matcherSets.map((m) => {
              const r = results[m.id];
              return (
                <li key={m.id} style={domainStyle(m.domain)}>
                  <button
                    onClick={() => go("drill/match", { set: m.id })}
                    className={`flex w-full items-center gap-2.5 border-l-2 px-3.5 py-2 text-left text-[13px] transition-colors ${
                      m.id === set.id ? "dc-border dc-wash font-medium text-ink" : "border-transparent text-ink-2 hover:bg-sunk/60"
                    }`}
                  >
                    <span className={`h-2 w-2 shrink-0 rounded-full ${!r ? "bg-hair-strong" : r.last ? "bg-emerald" : "bg-amber"}`} />
                    <span className="flex-1">{m.title}</span>
                    <span className="dc-text font-mono text-[11px]">D{m.domain}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <section className="card min-w-0 overflow-hidden" style={domainStyle(set.domain)}>
          <div className="dc-bg h-1" />
          <div className="p-6">
            <div className="flex flex-wrap items-center gap-2 text-[13px] text-ink-3">
              <DomainTag n={set.domain} />
              <span>{set.multi ? "Several chips per box" : "One chip per box"}</span>
              {set.round && (
                <span>
                  · {targets.length} of {set.targets.length} rows this round
                </span>
              )}
              <a href={sectionHref(set.sectionId)} className="ml-auto font-mono text-[12px] hover:text-teal-ink">
                Review topic →
              </a>
            </div>
            <h2 className="mt-3 font-display text-[21px] font-semibold">{set.title}</h2>
            <p className="mt-1 text-[14.5px] text-ink-2">{set.instruction}</p>

            <div className="sticky top-0 z-10 -mx-2 mt-5 rounded-[8px] border border-hair bg-paper/95 p-3 backdrop-blur-[2px]">
              <div className="mb-2 text-[13px] text-ink-3">
                <span className="font-medium text-ink">Chips</span> · drag onto a box, or click a chip and then a box (or press the box number)
              </div>
              <div className="flex min-h-[38px] flex-wrap gap-2" onDragOver={(e) => e.preventDefault()} onDrop={() => drag !== null && unplace(drag)}>
                {bank.map((c) => (
                  <button
                    key={c.key}
                    draggable={!checked}
                    onDragStart={() => setDrag(c.key)}
                    onDragEnd={() => setDrag(null)}
                    onClick={() => setSelected(selected === c.key ? null : c.key)}
                    className={`inline-flex max-w-full cursor-grab items-center gap-1 rounded-[6px] border px-2.5 py-1.5 text-left font-mono text-[12.5px] leading-snug shadow-[var(--lift)] transition-colors active:cursor-grabbing ${
                      selected === c.key ? "border-teal bg-teal-wash text-ink ring-2 ring-teal/30" : "border-hair bg-panel text-ink hover:border-teal"
                    }`}
                  >
                    <GripVertical size={12} className="shrink-0 text-ink-3" />
                    <span className="break-words">{c.text}</span>
                  </button>
                ))}
                {bank.length === 0 && <span className="self-center text-[13px] text-ink-3">All chips placed. Press Space to check.</span>}
              </div>
            </div>

            <ol className={`mt-4 grid gap-2.5 ${set.multi ? "md:grid-cols-2 xl:grid-cols-3" : ""}`}>
              {targets.map((t, ti) => {
                const here = inTarget(ti);
                return (
                  <li
                    key={ti}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      drop(ti, drag);
                    }}
                    onClick={() => selected !== null && drop(ti, selected)}
                    className={`grid gap-2.5 rounded-[8px] border bg-panel px-4 py-3 transition-colors ${
                      selected !== null ? "cursor-pointer border-teal/50 hover:border-teal hover:bg-teal-wash/30" : "border-hair"
                    } ${set.multi ? "content-start" : "sm:grid-cols-[1fr_minmax(11rem,40%)] sm:items-center"}`}
                  >
                    <div className="ui flex items-start gap-2.5 text-[14px] leading-snug text-ink">
                      <span className="dc-wash-strong dc-text grid h-5 w-5 shrink-0 place-items-center rounded-full text-[11px] font-semibold">{ti + 1}</span>
                      <span>
                        <InlineNodes nodes={t.label} />
                      </span>
                    </div>
                    <div className={`flex min-h-[36px] flex-wrap gap-1.5 rounded-[6px] border border-dashed p-1.5 ${here.length ? "border-hair" : "border-hair-strong bg-sunk/40"}`}>
                      {here.map((c) => {
                        const ok = isRight(c);
                        return (
                          <button
                            key={c.key}
                            draggable={!checked}
                            onDragStart={(e) => {
                              e.stopPropagation();
                              setDrag(c.key);
                            }}
                            onClick={(e) => {
                              e.stopPropagation();
                              unplace(c.key);
                            }}
                            className={`rounded-[5px] border px-2 py-0.5 text-left font-mono text-[12.5px] leading-snug ${
                              checked ? (ok ? "border-emerald bg-emerald-wash text-emerald" : "border-danger bg-danger-wash text-danger line-through") : "dc-border dc-wash text-ink"
                            }`}
                            title={checked ? undefined : "Click to send back to the chips"}
                          >
                            {c.text}
                          </button>
                        );
                      })}
                      {checked && !set.multi && here.some((c) => !isRight(c)) && <span className="self-center font-mono text-[12px] text-emerald">→ {t.answers[0]}</span>}
                      {checked &&
                        set.multi &&
                        t.answers
                          .filter((a) => !here.some((c) => c.text === a))
                          .map((a) => (
                            <span key={a} className="rounded-[5px] border border-dashed border-emerald px-2 py-0.5 font-mono text-[12px] text-emerald">
                              {a}
                            </span>
                          ))}
                      {!here.length && !checked && <span className="self-center px-1 text-[12.5px] text-ink-3">Drop here</span>}
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hair bg-sunk/40 px-5 py-3">
            <Button variant="ghost" onClick={again}>
              <RotateCcw size={14} /> Shuffle
            </Button>
            {checked && (
              <span className={`text-[13.5px] font-medium ${rightCount === chips.length ? "text-emerald" : "text-amber-ink"}`}>
                {rightCount}/{chips.length} chips placed correctly
              </span>
            )}
            {!checked ? (
              <Button variant="primary" onClick={check} disabled={!complete}>
                Check placement
              </Button>
            ) : (
              <Button variant="primary" onClick={again}>
                New round
              </Button>
            )}
          </div>
        </section>
      </div>

      <KeyLegend
        keys={[
          [<><K>1</K>–<K>9</K></>, "drop the selected chip in a box"],
          [<K>Space</K>, "check / new round"],
          [<><K>J</K><K>K</K></>, "next / previous set"],
          [<K>R</K>, "shuffle"],
        ]}
      />
    </DrillFrame>
  );
}
