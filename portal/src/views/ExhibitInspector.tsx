import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Eye, Timer } from "lucide-react";
import { exhibits } from "../data/exhibits";
import { recordResult, update, useApp } from "../lib/store";
import { go, sectionHref } from "../lib/route";
import { drillKeys } from "../lib/util";
import { CodeBlock, Ticked } from "../components/Markdown";
import { DomainFilter, DrillFrame, K, KeyLegend } from "../components/DrillFrame";
import { Button, domainStyle, DomainTag, ErrataBadge, Meter, Segmented } from "../components/ui";

const READ_SECONDS = 10;

export function ExhibitInspector({ domain }: { domain: number }) {
  const timerMode = useApp((s) => s.exhibitTimer);
  const results = useApp((s) => s.results);
  const list = useMemo(() => exhibits.filter((e) => !domain || e.domain === domain), [domain]);
  const [idx, setIdx] = useState(0);
  const ex = list[Math.min(idx, list.length - 1)];
  const [phase, setPhase] = useState<"exhibit" | "question" | "answered">("exhibit");
  const [choice, setChoice] = useState<number[]>([]);
  const [runId, setRunId] = useState(0);
  const multi = ex ? ex.correct.length > 1 : false;

  useEffect(() => setIdx(0), [domain]);
  useEffect(() => {
    setPhase("exhibit");
    setChoice([]);
    setRunId((r) => r + 1);
  }, [ex]);

  useEffect(() => {
    if (phase !== "exhibit" || timerMode !== "auto") return;
    const t = setTimeout(() => setPhase("question"), READ_SECONDS * 1000);
    return () => clearTimeout(t);
  }, [phase, timerMode, runId]);

  const toggle = (k: number) => {
    if (phase !== "question" || !ex || k >= ex.options.length) return;
    setChoice((c) => (multi ? (c.includes(k) ? c.filter((x) => x !== k) : c.length < ex.correct.length ? [...c, k] : c) : [k]));
  };
  const ok = ex ? choice.length === ex.correct.length && choice.every((c) => ex.correct.includes(c)) : false;
  const submit = () => {
    if (phase !== "question" || !ex || choice.length !== ex.correct.length) return;
    setPhase("answered");
    recordResult(ex.id, ex.domain, ok);
  };
  const step = (d: number) => setIdx((i) => Math.max(0, Math.min(list.length - 1, i + d)));

  useEffect(() => {
    const handlers: Record<string, () => void> = {
      Space: () => (phase === "exhibit" ? setPhase("question") : phase === "question" ? submit() : step(1)),
      Enter: () => (phase === "question" ? submit() : phase === "answered" ? step(1) : setPhase("question")),
      j: () => step(1),
      k: () => step(-1),
      ArrowRight: () => step(1),
      ArrowLeft: () => step(-1),
      t: () => update((s) => ({ exhibitTimer: s.exhibitTimer === "auto" ? "manual" : "auto" })),
    };
    for (let n = 1; n <= 5; n++) handlers[String(n)] = () => toggle(n - 1);
    const onKey = drillKeys(handlers);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const counts: Record<number, number> = { 0: exhibits.length };
  exhibits.forEach((e) => (counts[e.domain] = (counts[e.domain] ?? 0) + 1));

  return (
    <DrillFrame
      mode="exhibit"
      controls={
        <>
          <DomainFilter value={domain} onChange={(n) => go("drill/exhibit", { domain: n || undefined })} counts={counts} />
          <div className="ml-auto">
            <Segmented
              label="Reading time"
              value={timerMode}
              onChange={(m) => update(() => ({ exhibitTimer: m }))}
              options={[
                { value: "auto", label: <><Timer size={13} /> {READ_SECONDS}s timer</> },
                { value: "manual", label: <><Eye size={13} /> Manual</> },
              ]}
            />
          </div>
        </>
      }
    >
      {!ex ? (
        <p className="text-ink-3">No exhibits for this filter.</p>
      ) : (
        <div style={domainStyle(ex.domain)}>
          <div className="mb-3 flex items-center gap-4 text-[13px] text-ink-3">
            <span className="shrink-0">
              Exhibit <b className="text-ink">{idx + 1}</b> of {list.length}
            </span>
            <Meter value={(idx + 1) / list.length} n={ex.domain} className="h-1" />
            <a href={sectionHref(ex.sectionId)} className="shrink-0 hover:text-teal-ink">
              Review topic →
            </a>
          </div>

          <article className="card overflow-hidden">
            <div className="dc-bg h-1" />
            <div className="px-6 pt-5">
              <div className="flex flex-wrap items-center gap-2">
                <DomainTag n={ex.domain} />
                <span className="rounded-full bg-sunk px-2 py-[1px] text-[12px] font-medium text-ink-2">{ex.kind}</span>
                {ex.errata && phase === "answered" && <ErrataBadge label={`Practice key is wrong: ${ex.errata}`} q={ex.errata} />}
                {results[ex.id] && <span className={`text-[12.5px] ${results[ex.id].last ? "text-emerald" : "text-amber-ink"}`}>{results[ex.id].last ? "Right last time" : "Missed last time"}</span>}
              </div>
              <div className="mt-4 text-[14px] font-medium text-ink">Refer to the exhibit.</div>
              <CodeBlock code={ex.exhibit} lang={ex.lang} caption={ex.kind} />
            </div>

            {phase === "exhibit" ? (
              <div className="px-6 pb-6">
                <div className="overflow-hidden rounded-[8px] border border-dashed border-hair-strong">
                  {timerMode === "auto" && <div key={runId} className="drain h-1 bg-teal" style={{ animationDuration: `${READ_SECONDS}s` }} />}
                  <button onClick={() => setPhase("question")} className="flex w-full items-center justify-center gap-2 px-4 py-6 text-[14px] text-ink-2 hover:text-ink">
                    {timerMode === "auto" ? <Timer size={16} /> : <Eye size={16} />}
                    {timerMode === "auto" ? `Read first: the question appears in ${READ_SECONDS} seconds` : "Read the exhibit, then reveal the question"}
                    <K>Space</K>
                  </button>
                </div>
              </div>
            ) : (
              <div className="page-in border-t border-hair px-6 py-5">
                <p className="ui font-display text-[19px] font-medium leading-snug">
                  <Ticked text={ex.question} />
                </p>
                {multi && <div className="mt-1 text-[13px] text-ink-3">Select {ex.correct.length}.</div>}
                <ol className="mt-4 space-y-2">
                  {ex.options.map((o, k) => {
                    const sel = choice.includes(k);
                    const right = ex.correct.includes(k);
                    const state = phase === "answered" ? (right ? "right" : sel ? "wrong" : "dim") : sel ? "sel" : "idle";
                    return (
                      <li key={k}>
                        <button
                          onClick={() => toggle(k)}
                          disabled={phase === "answered"}
                          className={`ui flex w-full items-start gap-3 rounded-[8px] border px-4 py-3 text-left text-[14.5px] leading-snug transition-colors ${
                            state === "right"
                              ? "border-emerald bg-emerald-wash"
                              : state === "wrong"
                                ? "border-danger bg-danger-wash"
                                : state === "sel"
                                  ? "border-teal bg-teal-wash"
                                  : state === "dim"
                                    ? "border-hair opacity-60"
                                    : "border-hair hover:border-teal"
                          }`}
                        >
                          <span
                            className={`grid h-6 w-6 shrink-0 place-items-center text-[12px] font-semibold ${multi ? "rounded-[5px]" : "rounded-full"} ${
                              state === "right" ? "bg-emerald text-on" : state === "wrong" ? "bg-danger text-on" : sel ? "bg-teal text-on" : "bg-sunk text-ink-2"
                            }`}
                          >
                            {state === "right" ? "✓" : state === "wrong" ? "✗" : k + 1}
                          </span>
                          <span className="flex-1 pt-[1px]">
                            <Ticked text={o} />
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
                {phase === "answered" && (
                  <div className={`ui page-in mt-4 rounded-[8px] px-4 py-3 text-[14.5px] leading-relaxed ${ok ? "bg-emerald-wash" : "bg-danger-wash"}`}>
                    <div className={`mb-1 font-semibold ${ok ? "text-emerald" : "text-danger"}`}>{ok ? "Correct" : "Not quite"}</div>
                    <Ticked text={ex.explain} />
                  </div>
                )}
              </div>
            )}

            <div className="flex items-center justify-between gap-3 border-t border-hair bg-sunk/40 px-5 py-3">
              <Button variant="ghost" onClick={() => step(-1)} disabled={idx === 0}>
                <ArrowLeft size={14} /> Previous
              </Button>
              {phase === "question" && (
                <Button variant="primary" onClick={submit} disabled={choice.length !== ex.correct.length}>
                  Submit answer
                </Button>
              )}
              {phase === "answered" && (
                <Button variant="primary" onClick={() => step(1)} disabled={idx >= list.length - 1}>
                  Next exhibit <ArrowRight size={14} />
                </Button>
              )}
              <Button variant="ghost" onClick={() => step(1)} disabled={idx >= list.length - 1}>
                Skip <ArrowRight size={14} />
              </Button>
            </div>
          </article>

          <KeyLegend
            keys={[
              [<K>Space</K>, "reveal / submit / next"],
              [<><K>1</K>–<K>5</K></>, "choose"],
              [<><K>J</K><K>K</K></>, "next / previous"],
              [<K>T</K>, "timer on / off"],
            ]}
          />
        </div>
      )}
    </DrillFrame>
  );
}
