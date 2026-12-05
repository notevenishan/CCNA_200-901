import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Eye, RotateCcw, X } from "lucide-react";
import { data, type Inline } from "../data/study";
import { recordResult, resetResults, useApp } from "../lib/store";
import { go, sectionHref } from "../lib/route";
import { drillKeys, shuffle } from "../lib/util";
import { InlineNodes } from "../components/Markdown";
import { DomainFilter, DrillFrame, K, KeyLegend } from "../components/DrillFrame";
import { Button, domainStyle, DomainTag, ErrataBadge, errataForPattern, Meter, Segmented } from "../components/ui";

type Mode = "recall" | "mcq";

const STOP = new Set("which what that this with from into does the and for are two three choose pick when your than over only".split(" "));
const words = (s: string) => new Set(s.toLowerCase().match(/[a-z0-9_.\-/]{3,}/g)?.filter((w) => !STOP.has(w)) ?? []);
const overlap = (a: Set<string>, b: Set<string>) => [...a].filter((w) => b.has(w)).length;

/** Distractors are real answers from the same domain, preferring patterns whose question or answer shares vocabulary. */
function optionsFor(id: string, seed: number): { a: Inline[]; correct: boolean }[] {
  const p = data.patterns.find((x) => x.id === id)!;
  const qw = words(p.qText);
  const aw = words(p.aText);
  const pool = data.patterns
    .filter((x) => x.domain === p.domain && x.id !== p.id && x.aText.toLowerCase() !== p.aText.toLowerCase())
    .map((x) => ({ x, score: 2 * overlap(qw, words(x.qText)) + overlap(aw, words(x.aText)) + Math.abs(x.aText.length - p.aText.length) * -0.01 }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map((s) => s.x);
  const seen = new Set([p.aText.toLowerCase()]);
  const picks: Inline[][] = [];
  for (const x of shuffle(pool, seed)) {
    const k = x.aText.toLowerCase();
    if (seen.has(k)) continue;
    seen.add(k);
    picks.push(x.a);
    if (picks.length === 3) break;
  }
  return shuffle([{ a: p.a, correct: true }, ...picks.map((a) => ({ a, correct: false }))], seed + 7);
}

export function FlashDrill({ domain }: { domain: number }) {
  const results = useApp((s) => s.results);
  const [mode, setMode] = useState<Mode>("recall");
  const [weakFirst, setWeakFirst] = useState(true);
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1e6));
  const [i, setI] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const [session, setSession] = useState({ right: 0, done: 0 });

  const deck = useMemo(() => {
    const base = shuffle(
      data.patterns.filter((p) => !domain || p.domain === domain),
      seed,
    );
    if (!weakFirst) return base;
    const rank = (id: string) => {
      const r = results[id];
      return !r ? 1 : r.last === 0 ? 0 : 2;
    };
    return [...base].sort((a, b) => rank(a.id) - rank(b.id));
    // results deliberately excluded so the deck does not reshuffle mid-session
  }, [domain, seed, weakFirst]);

  const card = deck[Math.min(i, deck.length - 1)];
  const options = useMemo(() => (card ? optionsFor(card.id, seed + i) : []), [card, seed, i]);
  const counts = useMemo(() => {
    const c: Record<number, number> = { 0: data.patterns.length };
    data.patterns.forEach((p) => (c[p.domain] = (c[p.domain] ?? 0) + 1));
    return c;
  }, []);

  const reset = () => {
    setI(0);
    setRevealed(false);
    setPicked(null);
  };
  useEffect(reset, [domain, mode, seed, weakFirst]);

  const step = (d: number) => {
    setI((x) => Math.max(0, Math.min(deck.length - 1, x + d)));
    setRevealed(false);
    setPicked(null);
  };

  const grade = (ok: boolean) => {
    if (!card) return;
    recordResult(card.id, card.domain, ok);
    setSession((s) => ({ right: s.right + (ok ? 1 : 0), done: s.done + 1 }));
    step(1);
  };

  const pick = (k: number) => {
    if (picked !== null || !options[k]) return;
    setPicked(k);
    setRevealed(true);
    recordResult(card.id, card.domain, options[k].correct);
    setSession((s) => ({ right: s.right + (options[k].correct ? 1 : 0), done: s.done + 1 }));
  };

  useEffect(() => {
    const onKey = drillKeys({
      Space: () => (mode === "recall" ? setRevealed((r) => !r) : picked !== null ? step(1) : setRevealed(true)),
      j: () => step(1),
      k: () => step(-1),
      ArrowRight: () => step(1),
      ArrowLeft: () => step(-1),
      "1": () => (mode === "recall" ? revealed && grade(false) : pick(0)),
      "2": () => (mode === "recall" ? revealed && grade(true) : pick(1)),
      "3": () => mode === "mcq" && pick(2),
      "4": () => mode === "mcq" && pick(3),
    });
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const errata = card ? errataForPattern(card.qText) : [];
  const past = card ? results[card.id] : undefined;

  return (
    <DrillFrame
      mode="flash"
      controls={
        <>
          <DomainFilter value={domain} onChange={(n) => go("drill/flash", { domain: n || undefined })} counts={counts} />
          <div className="ml-auto flex flex-wrap items-center gap-3">
            <Segmented
              label="Answer style"
              value={mode}
              onChange={setMode}
              options={[
                { value: "recall", label: "Recall" },
                { value: "mcq", label: "Multiple choice" },
              ]}
            />
            <label className="flex cursor-pointer items-center gap-2 text-[13px] text-ink-2">
              <input type="checkbox" checked={weakFirst} onChange={(e) => setWeakFirst(e.target.checked)} className="h-4 w-4 accent-[var(--teal)]" />
              Missed first
            </label>
            <Button variant="ghost" onClick={() => setSeed(Math.floor(Math.random() * 1e6))} title="Shuffle the deck">
              <RotateCcw size={14} /> Shuffle
            </Button>
          </div>
        </>
      }
    >
      {!card ? (
        <p className="text-ink-3">No patterns for this filter.</p>
      ) : (
        <div style={domainStyle(card.domain)}>
          <div className="mb-3 flex items-center gap-4 text-[13px] text-ink-3">
            <span className="shrink-0">
              Card <b className="text-ink">{i + 1}</b> of {deck.length}
            </span>
            <Meter value={(i + 1) / deck.length} n={card.domain} className="h-1" />
            <span className="shrink-0">
              This session <b className="text-ink">{session.right}</b>/{session.done}
            </span>
          </div>

          <article className="card overflow-hidden">
            <div className="dc-bg h-1" />
            <div className="px-7 pt-6 pb-7">
              <div className="flex flex-wrap items-center gap-2">
                <DomainTag n={card.domain} />
                {past && <span className={`text-[12.5px] ${past.last ? "text-emerald" : "text-amber-ink"}`}>{past.last ? "You got this right last time" : "You missed this last time"}</span>}
                {errata.map((e) => (
                  <ErrataBadge key={e.id} label={`Practice key is wrong: ${e.qs.join(", ")}`} q={e.qs[0]} title={e.title} />
                ))}
              </div>
              <p className="ui mt-4 font-display text-[24px] font-medium leading-snug text-ink">
                <InlineNodes nodes={card.q} />
              </p>
            </div>

            {mode === "recall" ? (
              <div className="border-t border-hair px-7 py-6">
                {revealed ? (
                  <div className="page-in">
                    <div className="dc-text text-[13px] font-medium">Answer to pick</div>
                    <p className="ui mt-1 text-[20px] leading-snug text-ink">
                      <InlineNodes nodes={card.a} />
                    </p>
                    <div className="mt-6 grid gap-2 sm:grid-cols-2">
                      <button onClick={() => grade(false)} className="flex items-center justify-center gap-2 rounded-[8px] border border-amber/50 bg-amber-wash px-4 py-2.5 text-[14px] font-medium text-amber-ink hover:border-amber">
                        <X size={16} /> I missed it <K>1</K>
                      </button>
                      <button onClick={() => grade(true)} className="flex items-center justify-center gap-2 rounded-[8px] border border-emerald/50 bg-emerald-wash px-4 py-2.5 text-[14px] font-medium text-emerald hover:border-emerald">
                        <Check size={16} /> I knew it <K>2</K>
                      </button>
                    </div>
                  </div>
                ) : (
                  <button onClick={() => setRevealed(true)} className="flex w-full items-center justify-center gap-2 rounded-[8px] border border-dashed border-hair-strong py-7 text-[14px] text-ink-2 transition-colors hover:border-teal hover:text-ink">
                    <Eye size={16} /> Answer in your head, then reveal <K>Space</K>
                  </button>
                )}
              </div>
            ) : (
              <ol className="space-y-2 border-t border-hair px-7 py-6">
                {options.map((o, k) => {
                  const state = picked === null ? "idle" : o.correct ? "right" : picked === k ? "wrong" : "dim";
                  return (
                    <li key={k}>
                      <button
                        onClick={() => pick(k)}
                        disabled={picked !== null}
                        className={`ui flex w-full items-start gap-3 rounded-[8px] border px-4 py-3 text-left text-[15px] transition-colors ${
                          state === "right" ? "border-emerald bg-emerald-wash" : state === "wrong" ? "border-danger bg-danger-wash" : state === "dim" ? "border-hair opacity-60" : "border-hair hover:border-teal hover:bg-teal-wash/40"
                        }`}
                      >
                        <span
                          className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[12px] font-semibold ${
                            state === "right" ? "bg-emerald text-on" : state === "wrong" ? "bg-danger text-on" : "bg-sunk text-ink-2"
                          }`}
                        >
                          {state === "right" ? "✓" : state === "wrong" ? "✗" : k + 1}
                        </span>
                        <span className="flex-1 pt-[1px] text-ink">
                          <InlineNodes nodes={o.a} />
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            )}

            <div className="flex items-center justify-between border-t border-hair bg-sunk/40 px-5 py-2.5 text-[13px]">
              <Button variant="ghost" onClick={() => step(-1)} disabled={i === 0}>
                <ArrowLeft size={14} /> Previous
              </Button>
              <a href={sectionHref(card.sectionId)} className="hidden font-mono text-[12px] text-ink-3 hover:text-teal-ink sm:inline">
                Review topic
              </a>
              <Button variant="ghost" onClick={() => step(1)} disabled={i >= deck.length - 1}>
                Next <ArrowRight size={14} />
              </Button>
            </div>
          </article>

          <KeyLegend
            keys={
              mode === "recall"
                ? [
                    [<K>Space</K>, "reveal"],
                    [<><K>1</K><K>2</K></>, "missed / knew it"],
                    [<><K>J</K><K>K</K></>, "next / previous"],
                  ]
                : [
                    [<><K>1</K>–<K>4</K></>, "choose"],
                    [<K>Space</K>, "next card"],
                    [<><K>J</K><K>K</K></>, "next / previous"],
                  ]
            }
          />
          <button onClick={() => resetResults("d")} className="mt-2 text-[12px] text-ink-3 hover:text-danger">
            Reset flash-drill history
          </button>
        </div>
      )}
    </DrillFrame>
  );
}
