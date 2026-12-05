import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, TriangleAlert, Zap } from "lucide-react";
import { checkable, data, domainByN, domainMastery, domains, SHORT_NAMES, type Section } from "../data/study";
import { traps } from "../data/traps";
import { setSections, toggleSection, useApp } from "../lib/store";
import { href } from "../lib/route";
import { drillKeys } from "../lib/util";
import { Blocks, Table, Ticked } from "../components/Markdown";
import { domainStyle, ErrataBadge, errataForSection, Kbd, Meter } from "../components/ui";

function MasteredToggle({ id, checked }: { id: string; checked: boolean }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={() => toggleSection(id)}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-[12.5px] font-medium transition-colors ${
        checked ? "border-emerald bg-emerald text-on" : "border-hair bg-panel text-ink-2 hover:border-emerald hover:text-emerald"
      }`}
    >
      <Check size={13} strokeWidth={2.6} />
      {checked ? "Mastered" : "Mark as mastered"}
    </button>
  );
}

function ErrataList({ section }: { section: Section }) {
  const items = data.errata.filter((e) => e.sectionId === section.id);
  return (
    <div className="my-4 space-y-3">
      {items.map((e) => (
        <div key={e.id} className="rounded-[8px] border border-amber/40 bg-amber-wash/70 px-5 py-4">
          <div className="ui mb-1.5 flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-amber-ink">
              <TriangleAlert size={13} /> Don't trust the practice key
            </span>
            {e.qs.map((q) => (
              <ErrataBadge key={q} label={q} q={q} />
            ))}
          </div>
          <div className="text-[16px]">
            <Blocks blocks={e.blocks} compact />
          </div>
        </div>
      ))}
    </div>
  );
}

export function DomainReader({ n, focus }: { n: number; focus?: string }) {
  const doc = domainByN(n);
  const sections = useApp((s) => s.sections);
  const mastery = domainMastery(doc, sections);
  const [cursor, setCursor] = useState(0);
  const refs = useRef<Record<string, HTMLElement | null>>({});
  const secs = doc.sections;
  const checkableIds = useMemo(() => checkable(doc).map((s) => s.id), [doc]);
  const patternsCount = data.patterns.filter((p) => p.domain === n).length;
  const domainTraps = traps.filter((t) => t.domain === n);

  useEffect(() => {
    if (!focus) return;
    const i = secs.findIndex((s) => s.id === focus);
    if (i >= 0) {
      setCursor(i);
      requestAnimationFrame(() => refs.current[focus]?.scrollIntoView({ block: "start" }));
    }
  }, [focus, secs]);

  // scroll-spy: the current section is the last one whose top has passed the upper quarter of the pane
  useEffect(() => {
    const root = document.querySelector("main");
    if (!root) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const line = root.getBoundingClientRect().top + root.clientHeight * 0.25;
        let current = 0;
        secs.forEach((s, i) => {
          const el = refs.current[s.id];
          if (el && el.getBoundingClientRect().top <= line) current = i;
        });
        setCursor(current);
      });
    };
    root.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      root.removeEventListener("scroll", onScroll);
    };
  }, [secs]);

  useEffect(() => {
    const jump = (i: number) => {
      const next = Math.max(0, Math.min(secs.length - 1, i));
      setCursor(next);
      refs.current[secs[next].id]?.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    const onKey = drillKeys({
      j: () => jump(cursor + 1),
      k: () => jump(cursor - 1),
      x: () => checkableIds.includes(secs[cursor].id) && toggleSection(secs[cursor].id),
    });
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cursor, secs, checkableIds]);

  const prev = domains.find((d) => d.n === n - 1);
  const next = domains.find((d) => d.n === n + 1);
  const scrollTo = (id: string) => refs.current[id]?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <div style={domainStyle(n)} className="mx-auto max-w-[1240px] px-5 sm:px-8">
      <nav className="mt-8 flex gap-1 overflow-x-auto border-b border-hair" aria-label="Chapters">
        {domains.map((d) => (
          <a
            key={d.n}
            href={href(`domain/${d.n}`)}
            style={domainStyle(d.n)}
            aria-current={d.n === n ? "page" : undefined}
            className={`-mb-px shrink-0 border-b-2 px-3 py-2.5 font-mono text-[12.5px] transition-colors ${d.n === n ? "dc-border text-ink" : "border-transparent text-ink-3 hover:text-ink"}`}
          >
            <span className="dc-text">0{d.n}</span> {SHORT_NAMES[d.n]}
          </a>
        ))}
      </nav>

      <header className="glow relative -mx-5 px-5 pt-14 pb-12 sm:-mx-8 sm:px-8">
        <div className="dc-text font-mono text-[13px]">
          Chapter 0{n} · {doc.weight}% of the exam
        </div>
        <h1 className="display mt-4 max-w-[900px] text-[44px] text-ink sm:text-[64px]">{doc.name}</h1>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
          <div className="flex min-w-[260px] flex-1 items-center gap-3 sm:max-w-[420px]">
            <Meter value={mastery.ratio} n={n} className="h-1.5" />
            <span className="shrink-0 font-mono text-[12.5px] text-ink-2">
              {mastery.done}/{mastery.total} mastered
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href={href("drill/flash", { domain: n })} className="btn btn-primary">
              <Zap size={14} /> Drill {patternsCount} patterns
            </a>
            <button type="button" onClick={() => setSections(checkableIds, mastery.done !== mastery.total)} className="btn btn-secondary">
              {mastery.done === mastery.total ? "Clear all" : "Mark all mastered"}
            </button>
          </div>
        </div>
      </header>

      <div className="grid gap-12 border-t border-hair pt-12 xl:grid-cols-[minmax(0,1fr)_250px]">
        <article className="min-w-0 max-w-[760px]">
          {doc.intro.length > 0 && (
            <div className="prose-manual">
              <Blocks blocks={doc.intro} />
            </div>
          )}

          {secs.map((s) => {
            const isCheckable = checkableIds.includes(s.id);
            const linkedErrata = errataForSection(s.id);
            const secTraps = domainTraps.filter((t) => t.sectionId === s.id);
            return (
              <section
                key={s.id}
                id={s.id}
                ref={(el) => {
                  refs.current[s.id] = el;
                }}
                className="scroll-mt-24 border-b border-hair pt-8 pb-10 first:pt-0 last:border-b-0"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <h2 className="flex items-baseline gap-3 text-[28px] leading-snug font-light tracking-[-0.02em] text-ink">
                    {s.num && <span className="dc-text font-mono text-[15px]">{s.num}</span>}
                    <span className={s.kind === "errata" ? "text-amber-ink" : ""}>{s.title}</span>
                  </h2>
                  {isCheckable && <MasteredToggle id={s.id} checked={!!sections[s.id]} />}
                </div>
                {(linkedErrata.length > 0 || secTraps.length > 0) && (
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    {linkedErrata.map((e) => (
                      <ErrataBadge key={e.id} label={`Practice key is wrong: ${e.qs.join(", ") || "note"}`} q={e.qs[0]} title={e.title} />
                    ))}
                    {secTraps.map((t) => (
                      <a
                        key={t.id}
                        href={href("errata", { kind: "traps", domain: n })}
                        className="ui inline-flex items-center gap-1 rounded-full border border-hair bg-panel px-2 py-[1px] text-[12px] text-ink-2 hover:border-hair-strong"
                        title={t.body.replace(/`/g, "")}
                      >
                        Trap: <Ticked text={t.title} />
                      </a>
                    ))}
                  </div>
                )}

                <div className="prose-manual mt-4">
                  {s.kind === "errata" ? (
                    <ErrataList section={s} />
                  ) : s.kind === "patterns" ? (
                    <>
                      <p className="my-3 text-ink-2">How each question is usually phrased in the practice bank, and the answer to pick.</p>
                      <Blocks
                        blocks={s.blocks}
                        hooks={{
                          table: (t) => (
                            <div>
                              <Table head={t.head} rows={t.rows} />
                              <a href={href("drill/flash", { domain: n })} className="ui dc-text inline-flex items-center gap-1.5 text-[14px] font-medium hover:underline">
                                <Zap size={14} /> Practise these {t.rows.length} as flash cards →
                              </a>
                            </div>
                          ),
                        }}
                      />
                    </>
                  ) : (
                    <Blocks blocks={s.blocks} />
                  )}
                </div>
              </section>
            );
          })}

          <nav className="mt-6 grid gap-3 sm:grid-cols-2">
            {prev ? (
              <a href={href(`domain/${prev.n}`)} style={domainStyle(prev.n)} className="card group p-4">
                <span className="flex items-center gap-1 text-[12.5px] text-ink-3">
                  <ArrowLeft size={13} /> Previous chapter
                </span>
                <span className="dc-text mt-1 block text-[15px] font-semibold">
                  0{prev.n} · {prev.name}
                </span>
              </a>
            ) : (
              <span />
            )}
            {next ? (
              <a href={href(`domain/${next.n}`)} style={domainStyle(next.n)} className="card group p-4 text-right">
                <span className="flex items-center justify-end gap-1 text-[12.5px] text-ink-3">
                  Next chapter <ArrowRight size={13} />
                </span>
                <span className="dc-text mt-1 block text-[15px] font-semibold">
                  0{next.n} · {next.name}
                </span>
              </a>
            ) : (
              <a href={href("cram")} className="card group p-4 text-right">
                <span className="flex items-center justify-end gap-1 text-[12.5px] text-ink-3">
                  Finished the chapters <ArrowRight size={13} />
                </span>
                <span className="mt-1 block text-[15px] font-semibold text-teal-ink">Last-day cram sheet</span>
              </a>
            )}
          </nav>
        </article>

        <aside className="hidden xl:block">
          <div className="sticky top-24">
            <div className="text-[13px] font-semibold text-ink">In this chapter</div>
            <ol className="mt-2 space-y-px border-l border-hair">
              {secs.map((s, i) => {
                const done = sections[s.id];
                const active = i === cursor;
                return (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => scrollTo(s.id)}
                      className={`-ml-px flex w-full items-start gap-2 border-l-2 py-1.5 pr-2 pl-3 text-left text-[13px] leading-snug transition-colors ${
                        active ? "dc-border text-ink" : "border-transparent text-ink-3 hover:text-ink"
                      }`}
                    >
                      <span className={`mt-[3px] grid h-3.5 w-3.5 shrink-0 place-items-center rounded-full border ${done ? "border-emerald bg-emerald text-on" : s.kind === "errata" ? "border-amber" : "border-hair-strong"}`}>
                        {done && <Check size={9} strokeWidth={3.5} />}
                      </span>
                      <span className={active ? "font-medium" : ""}>
                        {s.num && <span className="mr-1 font-mono text-[11.5px]">{s.num}</span>}
                        {s.title}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
            <div className="mt-4 space-y-1 text-[12px] text-ink-3">
              <div className="flex items-center gap-1.5">
                <Kbd>J</Kbd>
                <Kbd>K</Kbd> next / previous section
              </div>
              <div className="flex items-center gap-1.5">
                <Kbd>X</Kbd> mark as mastered
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
