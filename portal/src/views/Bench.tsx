import { ArrowRight, ArrowUpRight, BookOpenText, CalendarCheck, ListChecks } from "lucide-react";
import { domainAccuracy, domainMastery, domains, EXAM, readiness, roadmap } from "../data/study";
import { drillModes } from "../data/modes";
import { papersMeta } from "../data/practicePapers";
import { useApp } from "../lib/store";
import { href } from "../lib/route";
import { pct } from "../lib/util";
import { DotWave } from "../components/DotWave";
import { domainStyle, Meter, ReadinessRing, SectionTitle } from "../components/ui";

export function Bench() {
  const sections = useApp((s) => s.sections);
  const results = useApp((s) => s.results);
  const plan = useApp((s) => s.roadmap);
  const ready = readiness(sections);
  const next = [...domains].sort((a, b) => b.weight * (1 - domainMastery(b, sections).ratio) - a.weight * (1 - domainMastery(a, sections).ratio))[0];
  const allDone = domainMastery(next, sections).ratio === 1;
  const planTasks = roadmap.flatMap((w) => w.tasks);
  const planDone = planTasks.filter((t) => plan[t.id]).length;

  const stats: [string, string][] = [
    [`${EXAM.minutes}`, "minutes"],
    [EXAM.questions, "questions"],
    ["0", "live labs. All objective"],
    ["40%", "of the score is Domains 2 + 5"],
  ];

  return (
    <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
      <section className="glow relative -mx-5 overflow-hidden px-5 pt-20 pb-16 sm:-mx-8 sm:px-8 sm:pt-28">
        <div className="absolute inset-y-0 right-[-8%] hidden w-[68%] md:block">
          <DotWave />
        </div>
        <div className="relative max-w-[640px]">
          <div className="font-mono text-[13px] text-teal-ink">
            {EXAM.cert} · {EXAM.code}
          </div>
          <h1 className="display mt-5 text-[52px] text-ink sm:text-[76px]">Study CCNA Automation</h1>
          <p className="mt-5 text-[20px] leading-snug text-teal-ink">Six chapters, four exam-style drills, practice paper questions and a last-day cram sheet.</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <a href={href(`domain/${next.n}`)} className="btn btn-primary">
              {ready === 0 ? "Start studying" : allDone ? "Review chapters" : "Continue studying"} <ArrowRight size={14} />
            </a>
            <a href={href("practice-papers")} className="btn btn-secondary">
              Practice papers
            </a>
          </div>
        </div>
      </section>

      <dl className="grid grid-cols-2 border-y border-hair md:grid-cols-4">
        {stats.map(([v, l], i) => (
          <div key={l} className={`px-2 py-8 sm:px-6 ${i % 2 === 1 ? "border-l border-hair" : ""} ${i === 2 ? "md:border-l md:border-hair" : ""} ${i > 1 ? "border-t border-hair md:border-t-0" : ""}`}>
            <dt className="display text-[44px] text-ink">{v}</dt>
            <dd className="mt-2 font-mono text-[12.5px] text-ink-3">{l}</dd>
          </div>
        ))}
      </dl>

      <SectionTitle title="Your readiness" description="Weighted by how much each domain counts on the exam." />
      <div className="card grid gap-8 p-6 sm:p-8 lg:grid-cols-[auto_1fr]">
        <div className="flex flex-col items-center justify-center gap-5">
          <ReadinessRing sections={sections} size={200} stroke={12} />
          <a href={href(`domain/${next.n}`)} style={domainStyle(next.n)} className="btn btn-secondary">
            {allDone ? (
              "All chapters mastered"
            ) : (
              <>
                Next: <span className="dc-text">0{next.n}</span> {next.name}
              </>
            )}
            <ArrowRight size={14} />
          </a>
        </div>
        <ul className="grid content-center gap-x-10 gap-y-5 sm:grid-cols-2">
          {domains.map((d) => {
            const m = domainMastery(d, sections);
            return (
              <li key={d.n} style={domainStyle(d.n)}>
                <a href={href(`domain/${d.n}`)} className="group block">
                  <div className="flex items-baseline gap-3">
                    <span className="dc-text font-mono text-[13px]">0{d.n}</span>
                    <span className="flex-1 text-[15px] text-ink group-hover:underline">{d.name}</span>
                    <span className="font-mono text-[12.5px] text-ink-3">
                      {(d.weight * m.ratio).toFixed(0)}/{d.weight}
                    </span>
                  </div>
                  <Meter value={m.ratio} n={d.n} className="mt-2 ml-8 h-1" />
                </a>
              </li>
            );
          })}
        </ul>
      </div>

      <SectionTitle title="Chapters" description="Read a chapter, then mark each section as mastered." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {domains.map((d) => {
          const m = domainMastery(d, sections);
          const acc = domainAccuracy(results, d.n);
          const qCount = papersMeta.perDomain[d.n] ?? 0;
          return (
            <article key={d.n} style={domainStyle(d.n)} className="card relative flex flex-col overflow-hidden p-6 transition-colors hover:border-hair-strong">
              <div className="flex items-start justify-between">
                <span className="dc-text font-mono text-[14px]">0{d.n}</span>
                <span className={`rounded-full border px-2.5 py-0.5 font-mono text-[11.5px] ${d.weight >= 20 ? "dc-border dc-text" : "border-hair text-ink-3"}`}>{d.weight}% of exam</span>
              </div>
              <h3 className="mt-8 text-[22px] leading-tight font-light tracking-[-0.02em] text-ink">{d.name}</h3>
              <div className="mt-auto pt-8">
                <div className="mb-2 flex justify-between font-mono text-[12px] text-ink-3">
                  <span>
                    {m.done}/{m.total} sections
                  </span>
                  <span className="flex gap-3">
                    {acc.ratio !== null && <span>{pct(acc.ratio)} drills</span>}
                    <a href={href("practice-papers", { domain: d.n })} className="hover:text-teal-ink">{qCount} questions</a>
                  </span>
                </div>
                <Meter value={m.ratio} n={d.n} className="h-1" />
                <div className="mt-5 flex gap-2">
                  <a href={href(`domain/${d.n}`)} className="btn btn-secondary flex-1 justify-center">
                    {m.done ? "Continue" : "Read"}
                  </a>
                  <a href={href("drill/flash", { domain: d.n })} className="btn btn-ghost">
                    Drill <ArrowUpRight size={13} />
                  </a>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <SectionTitle title="Practice like the exam" description="Four item types, no simulations." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {drillModes.map((m) => {
          const tried = Object.keys(results).filter((k) => (m.prefix === "d" ? /^d\d-p/.test(k) : k.startsWith(m.prefix))).length;
          return (
            <a key={m.id} href={href(`drill/${m.id}`)} className="card group flex flex-col p-6">
              <span className="grid h-10 w-10 place-items-center rounded-[8px] border border-hair-strong text-teal-ink transition-colors group-hover:border-teal">
                <m.icon size={18} />
              </span>
              <h3 className="mt-6 text-[19px] font-light tracking-[-0.01em] text-ink">{m.title}</h3>
              <p className="mt-2 flex-1 text-[14px] leading-relaxed text-ink-2">{m.description}</p>
              <div className="mt-6 flex items-center justify-between font-mono text-[12px] text-ink-3">
                <span>{m.count}</span>
                <span className="text-teal-ink">{tried ? `${tried} done` : "Start"} →</span>
              </div>
            </a>
          );
        })}
      </div>

      <SectionTitle title="Before exam day" />
      <div className="grid gap-4 md:grid-cols-3">
        {[
          { to: "practice-papers", icon: <ListChecks size={18} />, tone: "text-teal-ink", title: "Practice papers", body: "Practice-bank questions, a 75-question mock exam and a retry list for misses." },
          { to: "cram", icon: <BookOpenText size={18} />, tone: "text-teal-ink", title: "Cram sheet", body: "Ports, codes, auth methods and product renames on one page." },
          { to: "roadmap", icon: <CalendarCheck size={18} />, tone: "text-emerald", title: "3-week plan", body: `${planDone} of ${planTasks.length} plan tasks done.` },
        ].map((c) => (
          <a key={c.to} href={href(c.to)} className="card group flex items-start gap-4 p-6">
            <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-[8px] border border-hair-strong ${c.tone}`}>{c.icon}</span>
            <span className="flex-1">
              <span className="flex items-center justify-between text-[17px] font-light text-ink">
                {c.title} <ArrowUpRight size={15} className="text-ink-3 transition-colors group-hover:text-ink" />
              </span>
              <span className="mt-1.5 block text-[14px] leading-relaxed text-ink-2">{c.body}</span>
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}
