import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Flag, GripVertical, RotateCcw } from "lucide-react";
import bank from "../data/practice-papers.json";
import { domainByN, domains } from "../data/study";
import { isAnswered, isCorrect, MOCK_PLAN, resultId, typeLabel, type PaperAnswer, type PaperQ } from "../data/practicePapers";
import { recordResult, useApp } from "../lib/store";
import { go, href } from "../lib/route";
import { drillKeys, pct, shuffle } from "../lib/util";
import { CodeBlock } from "../components/Markdown";
import { DomainFilter, K, KeyLegend } from "../components/DrillFrame";
import { Button, domainStyle, DomainTag, ExamStylePill, Meter, PageHeader } from "../components/ui";

const questions = bank as PaperQ[];

function buildMock(): PaperQ[] {
  const usedGroups = new Set<number>();
  const picks: PaperQ[] = [];
  for (const d of domains) {
    let need = MOCK_PLAN[d.n] ?? 0;
    for (const q of shuffle(questions.filter((x) => x.domain === d.n))) {
      if (!need) break;
      if (q.group && usedGroups.has(q.group)) continue;
      if (q.group) usedGroups.add(q.group);
      picks.push(q);
      need--;
    }
  }
  return shuffle(picks);
}

function Prompt({ q }: { q: PaperQ }) {
  return (
    <div className="ui space-y-3 text-[18px] leading-relaxed text-ink">
      {q.prompt.map((b, i) =>
        b.kind === "pre" ? (
          <CodeBlock key={i} code={b.spans.map((s) => s.text).join("")} lang="text" caption="Snippet" />
        ) : (
          <p key={i}>
            {b.spans.map((s, j) =>
              s.code ? (
                <code key={j} className="inl">
                  {s.text}
                </code>
              ) : (
                <span key={j}>{s.text}</span>
              ),
            )}
          </p>
        ),
      )}
    </div>
  );
}

function Choices({ q, answer, onChange, revealed }: { q: PaperQ; answer?: PaperAnswer; onChange: (a: PaperAnswer) => void; revealed: boolean }) {
  const choice = answer && "choice" in answer ? answer.choice : [];
  const need = (q.options ?? []).filter((o) => o.correct).length;
  const toggle = (k: number) => {
    if (revealed) return;
    if (need === 1) onChange({ choice: [k] });
    else onChange({ choice: choice.includes(k) ? choice.filter((x) => x !== k) : choice.length < need ? [...choice, k] : choice });
  };
  return (
    <ol className="space-y-2">
      {(q.options ?? []).map((o, k) => {
        const sel = choice.includes(k);
        const state = revealed ? (o.correct ? "right" : sel ? "wrong" : "dim") : sel ? "sel" : "idle";
        return (
          <li key={k}>
            <button
              type="button"
              onClick={() => toggle(k)}
              disabled={revealed}
              className={`ui flex w-full items-start gap-3 rounded-[8px] border px-4 py-3 text-left text-[15px] leading-snug transition-colors ${
                state === "right"
                  ? "border-emerald bg-emerald-wash"
                  : state === "wrong"
                    ? "border-danger bg-danger-wash"
                    : state === "sel"
                      ? "border-teal bg-teal-wash"
                      : state === "dim"
                        ? "border-hair opacity-55"
                        : "border-hair hover:border-hair-strong hover:bg-teal-wash/50"
              }`}
            >
              <span
                className={`grid h-6 w-6 shrink-0 place-items-center font-mono text-[12px] ${need > 1 ? "rounded-[5px]" : "rounded-full"} ${
                  state === "right" ? "bg-emerald text-on" : state === "wrong" ? "bg-danger text-on" : sel ? "bg-teal text-on" : "bg-sunk text-ink-2"
                }`}
              >
                {state === "right" ? "✓" : state === "wrong" ? "✗" : String.fromCharCode(65 + k)}
              </span>
              {o.code ? <pre className="min-w-0 flex-1 overflow-x-auto pt-[2px] font-mono text-[13px] leading-[1.55] whitespace-pre-wrap text-ink">{o.text}</pre> : <span className="flex-1 pt-[1px] text-ink">{o.text}</span>}
            </button>
          </li>
        );
      })}
    </ol>
  );
}

function DragDrop({ q, answer, onChange, revealed }: { q: PaperQ; answer?: PaperAnswer; onChange: (a: PaperAnswer) => void; revealed: boolean }) {
  const placed = answer && "placed" in answer ? answer.placed : {};
  const [selected, setSelected] = useState<string | null>(null);
  const [drag, setDrag] = useState<string | null>(null);
  const chips = useMemo(() => shuffle(q.chips ?? [], q.id * 7919), [q]);
  const text = (id: string) => q.chips?.find((c) => c.id === id)?.text ?? id;

  const drop = (tid: string, cid: string | null) => {
    if (!cid || revealed) return;
    onChange({ placed: { ...placed, [cid]: tid } });
    setSelected(null);
  };
  const unplace = (cid: string) => {
    if (revealed) return;
    const next = { ...placed };
    delete next[cid];
    onChange({ placed: next });
  };
  const bank = chips.filter((c) => !placed[c.id]);
  const chipCls = q.codeChips ? "font-mono text-[12.5px]" : "text-[13.5px]";

  return (
    <div>
      <div className="rounded-[8px] border border-hair bg-sunk/50 p-3" onDragOver={(e) => e.preventDefault()} onDrop={() => drag && unplace(drag)}>
        <div className="mb-2 font-mono text-[12px] text-ink-3">Drag onto a box, or click a chip and then a box</div>
        <div className="flex min-h-[36px] flex-wrap gap-2">
          {bank.map((c) => (
            <button
              key={c.id}
              type="button"
              draggable={!revealed}
              onDragStart={() => setDrag(c.id)}
              onDragEnd={() => setDrag(null)}
              onClick={() => setSelected(selected === c.id ? null : c.id)}
              className={`inline-flex max-w-full items-center gap-1 rounded-[6px] border px-2.5 py-1.5 text-left leading-snug transition-colors ${chipCls} ${
                selected === c.id ? "border-teal bg-teal-wash text-ink" : "border-hair-strong bg-panel text-ink hover:border-teal"
              }`}
            >
              <GripVertical size={12} className="shrink-0 text-ink-3" />
              <span className="break-words">{c.text}</span>
            </button>
          ))}
          {!bank.length && <span className="self-center text-[13px] text-ink-3">All chips placed.</span>}
        </div>
      </div>
      <ol className="mt-3 space-y-2">
        {(q.targets ?? []).map((t) => {
          const here = Object.entries(placed)
            .filter(([, tid]) => tid === t.id)
            .map(([cid]) => cid);
          const ok = revealed && here.map(text).sort().join("|") === t.answer.map(text).sort().join("|");
          return (
            <li
              key={t.id}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                drop(t.id, drag);
              }}
              onClick={() => selected && drop(t.id, selected)}
              className={`grid gap-2 rounded-[8px] border px-4 py-3 sm:grid-cols-[1fr_minmax(12rem,45%)] sm:items-center ${
                revealed ? (ok ? "border-emerald/60" : "border-danger/60") : selected ? "cursor-pointer border-teal/50 hover:border-teal" : "border-hair"
              }`}
            >
              <span className="text-[14.5px] text-ink">{t.label}</span>
              <span className="flex min-h-[34px] flex-wrap gap-1.5 rounded-[6px] border border-dashed border-hair-strong p-1.5">
                {here.map((cid) => (
                  <button
                    key={cid}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      unplace(cid);
                    }}
                    className={`rounded-[5px] border px-2 py-0.5 text-left leading-snug ${chipCls} ${revealed ? (ok ? "border-emerald bg-emerald-wash" : "border-danger bg-danger-wash line-through") : "border-teal/60 bg-teal-wash text-ink"}`}
                  >
                    {text(cid)}
                  </button>
                ))}
                {revealed && !ok && <span className={`self-center text-emerald ${chipCls}`}>→ {t.answer.map(text).join(" | ")}</span>}
                {!here.length && !revealed && <span className="self-center px-1 text-[12.5px] text-ink-3">Drop here</span>}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function Session({ list, mode, title, onExit }: { list: PaperQ[]; mode: "practice" | "mock"; title: string; onExit: () => void }) {
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, PaperAnswer>>({});
  const [checked, setChecked] = useState<Record<number, boolean>>({});
  const [finished, setFinished] = useState(false);
  const q = list[idx];
  const revealed = mode === "practice" ? !!checked[q.id] : finished;
  const ready = isAnswered(q, answers[q.id]);

  const setAnswer = (a: PaperAnswer) => setAnswers((s) => ({ ...s, [q.id]: a }));
  const step = (d: number) => setIdx((i) => Math.max(0, Math.min(list.length - 1, i + d)));
  const check = () => {
    if (!ready || checked[q.id]) return;
    setChecked((c) => ({ ...c, [q.id]: true }));
    recordResult(resultId(q), q.domain, isCorrect(q, answers[q.id]));
  };
  const finish = () => {
    list.forEach((x) => recordResult(resultId(x), x.domain, isCorrect(x, answers[x.id])));
    setFinished(true);
    setIdx(0);
  };

  useEffect(() => {
    const handlers: Record<string, () => void> = {
      j: () => step(1),
      k: () => step(-1),
      ArrowRight: () => step(1),
      ArrowLeft: () => step(-1),
      Space: () => (mode === "practice" ? (checked[q.id] ? step(1) : check()) : step(1)),
      Enter: () => (mode === "practice" ? (checked[q.id] ? step(1) : check()) : step(1)),
    };
    if (q.type !== "dnd" && !revealed) {
      (q.options ?? []).forEach((_, k) => {
        if (k > 8) return;
        handlers[String(k + 1)] = () => {
          const need = (q.options ?? []).filter((o) => o.correct).length;
          const cur = answers[q.id] && "choice" in answers[q.id] ? (answers[q.id] as { choice: number[] }).choice : [];
          setAnswer(need === 1 ? { choice: [k] } : { choice: cur.includes(k) ? cur.filter((x) => x !== k) : cur.length < need ? [...cur, k] : cur });
        };
      });
    }
    const onKey = drillKeys(handlers);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  useEffect(() => {
    document.querySelector("main")?.scrollTo({ top: 0, behavior: "smooth" });
  }, [idx, finished]);

  const score = list.filter((x) => isCorrect(x, answers[x.id])).length;
  const answeredCount = list.filter((x) => isAnswered(x, answers[x.id])).length;

  return (
    <div className="mx-auto max-w-[1040px] px-5 pt-14 sm:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-mono text-[13px] text-teal-ink">Practice papers · {mode === "mock" ? "mock exam" : "practice"}</div>
          <h1 className="display mt-2 text-[36px] text-ink">{title}</h1>
        </div>
        <Button variant="ghost" onClick={onExit}>
          <ArrowLeft size={14} /> All papers
        </Button>
      </div>

      {finished && (
        <section className="card page-in mb-6 grid gap-6 p-6 sm:grid-cols-[auto_1fr]">
          <div>
            <div className="font-mono text-[12.5px] text-ink-3">Score</div>
            <div className="display mt-1 text-[56px] text-ink">{pct(score / list.length)}</div>
            <div className="font-mono text-[12.5px] text-ink-3">
              {score} of {list.length} correct
            </div>
          </div>
          <ul className="grid content-center gap-x-8 gap-y-3 sm:grid-cols-2">
            {domains.map((d) => {
              const inD = list.filter((x) => x.domain === d.n);
              if (!inD.length) return null;
              const r = inD.filter((x) => isCorrect(x, answers[x.id])).length;
              return (
                <li key={d.n} style={domainStyle(d.n)}>
                  <div className="flex justify-between text-[13.5px]">
                    <span>
                      <span className="dc-text font-mono">0{d.n}</span> {d.name}
                    </span>
                    <span className="font-mono text-ink-3">
                      {r}/{inD.length}
                    </span>
                  </div>
                  <Meter value={r / inD.length} n={d.n} className="mt-1.5 h-1" />
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {mode === "practice" && (
        <div className="mb-4 flex items-center gap-4 font-mono text-[12.5px] text-ink-3">
          <span className="shrink-0">
            Question <b className="text-ink">{idx + 1}</b> of {list.length}
          </span>
          <Meter value={(idx + 1) / list.length} className="h-1" />
          <span className="shrink-0">
            <b className="text-ink">{list.filter((x) => checked[x.id] && isCorrect(x, answers[x.id])).length}</b>/{Object.keys(checked).length} correct
          </span>
        </div>
      )}
      <div className={`mb-4 flex flex-wrap gap-1.5 ${mode === "practice" ? "hidden" : ""}`} aria-label="Questions">
        {list.map((x, i) => {
          const a = answers[x.id];
          const shown = mode === "mock" ? finished : !!checked[x.id];
          const tone = shown ? (isCorrect(x, a) ? "border-emerald/60 text-emerald" : "border-danger/60 text-danger") : isAnswered(x, a) ? "border-teal/60 text-teal-ink" : "border-hair text-ink-3";
          return (
            <button key={x.id} type="button" onClick={() => setIdx(i)} className={`h-7 min-w-7 rounded-[5px] border px-1 font-mono text-[11.5px] transition-colors ${tone} ${i === idx ? "bg-teal-wash ring-1 ring-teal" : "hover:border-hair-strong"}`}>
              {i + 1}
            </button>
          );
        })}
      </div>

      <article className="card overflow-hidden" style={domainStyle(q.domain)}>
        <div className="dc-bg h-[2px]" />
        <div className="p-6 sm:p-7">
          <div className="mb-4 flex flex-wrap items-center gap-2 text-[13px] text-ink-3">
            <span className="font-mono">
              Question {idx + 1} of {list.length}
            </span>
            <DomainTag n={q.domain} />
            <span className="rounded-full border border-hair px-2 py-[1px] font-mono text-[11.5px]">{typeLabel(q)}</span>
            <span className="ml-auto font-mono text-[11.5px]">Q{q.id}</span>
          </div>
          <Prompt q={q} />
          {q.exhibit && <CodeBlock code={q.exhibit} lang={q.exhibitLang ?? "text"} caption="Exhibit" />}
          <div className="mt-5">
            {q.type === "dnd" ? <DragDrop key={q.id} q={q} answer={answers[q.id]} onChange={setAnswer} revealed={revealed} /> : <Choices q={q} answer={answers[q.id]} onChange={setAnswer} revealed={revealed} />}
          </div>
          {revealed && (
            <div className={`ui page-in mt-5 rounded-[8px] px-4 py-3 text-[14.5px] leading-relaxed ${isCorrect(q, answers[q.id]) ? "bg-emerald-wash" : "bg-danger-wash"}`}>
              <div className={`font-medium ${isCorrect(q, answers[q.id]) ? "text-emerald" : "text-danger"}`}>{isCorrect(q, answers[q.id]) ? "Correct" : answers[q.id] ? "Not quite: the correct answer is highlighted" : "Not answered"}</div>
              {q.fix && (
                <p className="mt-1 text-ink-2">
                  <span className="font-medium text-ink">Why: </span>
                  {q.fix.replace(/`/g, "")}
                </p>
              )}
            </div>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hair bg-sunk/40 px-5 py-3">
          <Button variant="ghost" onClick={() => step(-1)} disabled={idx === 0}>
            <ArrowLeft size={14} /> Previous
          </Button>
          <div className="flex gap-2">
            {mode === "practice" && !checked[q.id] && (
              <Button variant="primary" onClick={check} disabled={!ready}>
                Check answer
              </Button>
            )}
            {mode === "mock" && !finished && (
              <Button variant={answeredCount === list.length ? "primary" : "secondary"} onClick={finish}>
                <Flag size={14} /> Finish exam ({answeredCount}/{list.length})
              </Button>
            )}
            {((mode === "practice" && checked[q.id]) || mode === "mock") && (
              <Button variant={mode === "practice" ? "primary" : "secondary"} onClick={() => step(1)} disabled={idx >= list.length - 1}>
                Next <ArrowRight size={14} />
              </Button>
            )}
          </div>
        </div>
      </article>

      <KeyLegend
        keys={[
          [<><K>1</K>–<K>5</K></>, "choose"],
          [<K>Space</K>, mode === "practice" ? "check / next" : "next"],
          [<><K>J</K><K>K</K></>, "next / previous"],
        ]}
      />
    </div>
  );
}

export function PracticePapers({ domain }: { domain: number }) {
  const results = useApp((s) => s.results);
  const [session, setSessionState] = useState<{ id: number; list: PaperQ[]; mode: "practice" | "mock"; title: string } | null>(null);
  const setSession = (s: { list: PaperQ[]; mode: "practice" | "mock"; title: string }) => setSessionState({ ...s, id: Date.now() });
  const [practiceDomain, setPracticeDomain] = useState(domain || 0);

  useEffect(() => {
    const reset = () => setSessionState(null);
    window.addEventListener("papers:home", reset);
    return () => window.removeEventListener("papers:home", reset);
  }, []);

  const stats = useMemo(() => {
    const per = domains.map((d) => {
      const inD = questions.filter((q) => q.domain === d.n);
      const tried = inD.filter((q) => results[resultId(q)]);
      const right = tried.filter((q) => results[resultId(q)].last === 1).length;
      return { d, total: inD.length, tried: tried.length, right };
    });
    const tried = per.reduce((a, x) => a + x.tried, 0);
    const right = per.reduce((a, x) => a + x.right, 0);
    const missed = questions.filter((q) => results[resultId(q)]?.last === 0);
    return { per, tried, right, missed };
  }, [results]);

  if (session) return <Session key={session.id} list={session.list} mode={session.mode} title={session.title} onExit={() => (setSessionState(null), go("practice-papers"))} />;

  const startPractice = () => {
    const list = shuffle(questions.filter((q) => !practiceDomain || q.domain === practiceDomain));
    setSession({ list, mode: "practice", title: practiceDomain ? `Domain ${practiceDomain}: ${domainByN(practiceDomain).name}` : "All domains" });
  };

  return (
    <div className="mx-auto max-w-[1040px] px-5 pt-14 sm:px-8">
      <PageHeader
        kicker="Practice papers"
        title="Practice papers"
        description={`${questions.length} practice-bank questions: single and multi-select, drag and drop, and exhibit questions, with answers checked against the notes.`}
        actions={<ExamStylePill />}
      />

      <dl className="mb-8 grid grid-cols-3 border-y border-hair">
        {[
          [`${stats.tried}/${questions.length}`, "questions tried"],
          [stats.tried ? pct(stats.right / stats.tried) : "–", "accuracy"],
          [String(stats.missed.length), "to retry"],
        ].map(([v, l], i) => (
          <div key={l} className={`px-2 py-6 sm:px-6 ${i ? "border-l border-hair" : ""}`}>
            <dt className="display text-[36px] text-ink">{v}</dt>
            <dd className="mt-1 font-mono text-[12.5px] text-ink-3">{l}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-4 md:grid-cols-3">
        <section className="card flex flex-col p-6">
          <h2 className="text-[20px] font-light text-ink">Mock exam</h2>
          <p className="mt-2 flex-1 text-[14px] leading-relaxed text-ink-2">75 questions weighted like the real exam. Answers are revealed when you finish.</p>
          <button type="button" className="btn btn-primary mt-5 justify-center" onClick={() => setSession({ list: buildMock(), mode: "mock", title: "75-question mock exam" })}>
            Start mock exam <ArrowRight size={14} />
          </button>
        </section>
        <section className="card flex flex-col p-6">
          <h2 className="text-[20px] font-light text-ink">Practise by domain</h2>
          <p className="mt-2 text-[14px] leading-relaxed text-ink-2">Check each answer as you go, with an explanation where it matters.</p>
          <div className="mt-4 flex-1">
            <DomainFilter value={practiceDomain} onChange={setPracticeDomain} />
          </div>
          <button type="button" className="btn btn-secondary mt-5 justify-center" onClick={startPractice}>
            Start practice <ArrowRight size={14} />
          </button>
        </section>
        <section className="card flex flex-col p-6">
          <h2 className="text-[20px] font-light text-ink">Retry missed</h2>
          <p className="mt-2 flex-1 text-[14px] leading-relaxed text-ink-2">{stats.missed.length ? `${stats.missed.length} questions you got wrong last time.` : "Questions you get wrong will collect here."}</p>
          <button
            type="button"
            className="btn btn-secondary mt-5 justify-center"
            disabled={!stats.missed.length}
            onClick={() => setSession({ list: shuffle(stats.missed), mode: "practice", title: "Missed questions" })}
          >
            <RotateCcw size={14} /> Retry {stats.missed.length || ""}
          </button>
        </section>
      </div>

      <h2 className="display mt-16 mb-5 text-[30px] text-ink">By domain</h2>
      <ul className="card divide-y divide-hair">
        {stats.per.map(({ d, total, tried, right }) => (
          <li key={d.n} style={domainStyle(d.n)}>
            <a href={href("practice-papers", { domain: d.n })} onClick={(e) => (e.preventDefault(), setPracticeDomain(d.n), setSession({ list: shuffle(questions.filter((q) => q.domain === d.n)), mode: "practice", title: `Domain ${d.n}: ${d.name}` }))} className="group grid items-center gap-x-6 gap-y-2 px-5 py-4 sm:grid-cols-[1fr_200px_auto]">
              <span className="text-[15px] text-ink">
                <span className="dc-text mr-3 font-mono text-[13px]">0{d.n}</span>
                {d.name}
              </span>
              <Meter value={tried / total} n={d.n} className="h-1" />
              <span className="font-mono text-[12.5px] text-ink-3">
                {tried}/{total} tried{tried ? ` · ${pct(right / tried)}` : ""} <span className="text-teal-ink opacity-0 transition-opacity group-hover:opacity-100">→</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
