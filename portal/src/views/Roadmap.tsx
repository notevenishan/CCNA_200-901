import { useEffect } from "react";
import { Check } from "lucide-react";
import { data, domainByN, domainMastery, roadmap, sectionByTitle } from "../data/study";
import { update, useApp } from "../lib/store";
import { href } from "../lib/route";
import { Blocks } from "../components/Markdown";
import { domainStyle, Meter, NoLabsBanner, PageHeader } from "../components/ui";

function Tick({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={on}
      aria-label={label}
      onClick={onClick}
      className={`mt-[1px] grid h-[18px] w-[18px] shrink-0 place-items-center rounded-[5px] border transition-colors ${on ? "border-emerald bg-emerald text-on" : "border-hair-strong bg-panel hover:border-emerald"}`}
    >
      {on && <Check size={12} strokeWidth={3} />}
    </button>
  );
}

export function Roadmap({ focus }: { focus?: string }) {
  const done = useApp((s) => s.roadmap);
  const sections = useApp((s) => s.sections);
  const tips = sectionByTitle(data.readme, /^Exam-day tips$/)!;
  const plan = sectionByTitle(data.readme, /3-week plan/)!;
  const toggle = (id: string) => update((s) => ({ roadmap: { ...s.roadmap, [id]: !s.roadmap[id] } }));

  useEffect(() => {
    if (focus) document.getElementById(focus)?.scrollIntoView({ block: "start" });
  }, [focus]);

  const totalTasks = roadmap.reduce((a, w) => a + w.tasks.length, 0) + 1;
  const doneTasks = roadmap.reduce((a, w) => a + w.tasks.filter((t) => done[t.id]).length, 0) + (done["w3-mock"] ? 1 : 0);

  return (
    <div className="mx-auto max-w-[1240px] px-5 pt-14 sm:px-8">
      <PageHeader
        kicker="Review · study plan"
        title={plan.title}
        description="Tick tasks as you go. Domain bars fill as you master chapter sections."
        actions={
          <div className="w-[220px]">
            <div className="mb-1 flex justify-between text-[13px]">
              <span className="text-ink-3">Plan progress</span>
              <span className="font-medium">
                {doneTasks}/{totalTasks}
              </span>
            </div>
            <Meter value={doneTasks / totalTasks} className="h-2" />
          </div>
        }
      />

      <NoLabsBanner>Sandbox practice in week 1 builds reading fluency: spotting headers, payloads and status codes at a glance. The exam itself never asks you to type a command.</NoLabsBanner>

      <ol id={plan.id} className="mt-6 grid gap-4 lg:grid-cols-3">
        {roadmap.map((w, wi) => {
          const tasks = wi === 2 ? [...w.tasks, { id: "w3-mock", text: "After each full practice test, review misses in Read the exhibit and Traps & errata." }] : w.tasks;
          const wDone = tasks.filter((t) => done[t.id]).length;
          return (
            <li key={w.id} className="card flex flex-col overflow-hidden">
              <header className="flex items-center gap-4 border-b border-hair px-5 py-4">
                <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-[10px] font-display text-[18px] font-semibold ${wDone === tasks.length ? "bg-emerald text-on" : "border border-hair-strong text-ink"}`}>
                  {wDone === tasks.length ? <Check size={20} strokeWidth={3} /> : wi + 1}
                </span>
                <span className="flex-1">
                  <span className="block font-display text-[17px] font-semibold">{w.label}</span>
                  <span className="block text-[13px] text-ink-3">
                    {wDone} of {tasks.length} tasks done
                  </span>
                </span>
              </header>
              <ul className="flex-1 space-y-3 px-5 py-4">
                {tasks.map((t) => (
                  <li key={t.id} className="flex items-start gap-3 text-[14px] leading-snug">
                    <Tick on={!!done[t.id]} onClick={() => toggle(t.id)} label={t.text} />
                    <span className={done[t.id] ? "text-ink-3 line-through" : "text-ink"}>{t.text}</span>
                  </li>
                ))}
              </ul>
              {w.domains.length > 0 && (
                <footer className="space-y-3 border-t border-hair bg-sunk/40 px-5 py-4">
                  {w.domains.map((n) => {
                    const d = domainByN(n);
                    const m = domainMastery(d, sections);
                    return (
                      <a key={n} href={href(`domain/${n}`)} style={domainStyle(n)} className="group block">
                        <div className="flex items-center justify-between text-[13px]">
                          <span className="font-medium text-ink group-hover:underline">
                            <span className="dc-text font-mono">0{n}</span> {d.name}
                          </span>
                          <span className="text-ink-3">{d.weight}%</span>
                        </div>
                        <Meter value={m.ratio} n={n} className="mt-1.5 h-1.5" />
                      </a>
                    );
                  })}
                </footer>
              )}
            </li>
          );
        })}
      </ol>

      <section id={tips.id} className="card mt-6 px-6 py-5">
        <h2 className="font-display text-[18px] font-semibold">{tips.title}</h2>
        <div className="prose-manual text-[15.5px]">
          <Blocks blocks={tips.blocks} compact />
        </div>
      </section>
    </div>
  );
}
