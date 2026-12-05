import { useMemo, useState } from "react";
import { Search, TriangleAlert } from "lucide-react";
import { data, findSection } from "../data/study";
import { errataLinks, traps } from "../data/traps";
import { exhibits } from "../data/exhibits";
import { fillBlanks } from "../data/fillBlanks";
import { go, href, sectionHref } from "../lib/route";
import { Blocks, Ticked } from "../components/Markdown";
import { DomainFilter } from "../components/DrillFrame";
import { domainStyle, DomainTag, PageHeader, Segmented } from "../components/ui";

type Kind = "all" | "errata" | "traps";

export function Errata({ domain, q, kind }: { domain: number; q?: string; kind: Kind }) {
  const [text, setText] = useState("");
  const t = text.toLowerCase();
  const errata = useMemo(
    () => data.errata.filter((e) => (!domain || e.domain === domain) && (!q || e.qs.includes(q)) && (!t || e.text.toLowerCase().includes(t))),
    [domain, q, t],
  );
  const trapList = useMemo(() => traps.filter((x) => (!domain || x.domain === domain) && !q && (!t || `${x.title} ${x.body}`.toLowerCase().includes(t))), [domain, q, t]);
  const set = (p: Record<string, string | number | undefined>) => go("errata", { domain: domain || undefined, kind: kind === "all" ? undefined : kind, q, ...p });

  return (
    <div className="mx-auto max-w-[1040px] px-5 pt-14 sm:px-8">
      <PageHeader
        kicker="Review"
        title="Traps & errata"
        description={
          <>
            <b className="text-amber-ink">{data.errata.length} practice-bank answers are wrong</b> or have garbled options. Learn the correct version, plus {traps.length} look-alike traps Cisco likes to test.
          </>
        }
      />

      <div className="card mb-6 flex flex-wrap items-center gap-3 px-4 py-3">
        <DomainFilter value={domain} onChange={(n) => set({ domain: n || undefined })} />
        <Segmented
          label="Show"
          value={kind}
          onChange={(k) => set({ kind: k === "all" ? undefined : k })}
          options={[
            { value: "all", label: "Everything" },
            { value: "errata", label: "Wrong answers" },
            { value: "traps", label: "Look-alike traps" },
          ]}
        />
        <label className="ml-auto flex h-8 items-center gap-2 rounded-[6px] border border-hair bg-paper px-2.5">
          <Search size={14} className="text-ink-3" />
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Filter: hypervisor, YANG…" className="w-44 bg-transparent text-[13px] outline-none placeholder:text-ink-3" />
        </label>
        {q && (
          <button onClick={() => set({ q: undefined })} className="text-[13px] text-amber-ink hover:underline">
            Showing {q} only · clear
          </button>
        )}
      </div>

      {kind !== "traps" && (
        <section>
          <h2 className="mb-3 flex items-center gap-2 font-display text-[18px] font-semibold">
            <TriangleAlert size={18} className="text-amber" /> Wrong in the practice bank <span className="text-[14px] font-normal text-ink-3">{errata.length}</span>
          </h2>
          <div className="space-y-3">
            {errata.map((e) => {
              const topic = errataLinks.find((l) => l.test.test(e.text));
              const topicSec = topic ? findSection(topic.sectionId) : null;
              const drills = [
                ...exhibits.filter((x) => x.errata && e.qs.includes(x.errata)).map((x) => ({ label: `Exhibit: ${x.kind}`, to: href("drill/exhibit", { domain: x.domain }) })),
                ...fillBlanks.filter((x) => x.errata && e.qs.includes(x.errata)).map((x) => ({ label: `Fill in: ${x.title}`, to: href("drill/fill", { domain: x.domain }) })),
              ];
              return (
                <article key={e.id} className="card overflow-hidden" style={domainStyle(e.domain)}>
                  <div className="flex">
                    <div className="w-1 shrink-0 bg-amber" />
                    <div className="min-w-0 flex-1">
                      <header className="flex flex-wrap items-center gap-2 px-5 pt-4">
                        <DomainTag n={e.domain} />
                        {e.qs.length ? (
                          e.qs.map((x) => (
                            <span key={x} className="rounded-full bg-amber-wash px-2 py-[1px] font-mono text-[12px] font-semibold text-amber-ink">
                              {x}
                            </span>
                          ))
                        ) : (
                          <span className="rounded-full bg-amber-wash px-2 py-[1px] text-[12px] font-medium text-amber-ink">Note</span>
                        )}
                      </header>
                      <div className="prose-manual px-5 py-2 text-[16px]">
                        <Blocks blocks={e.blocks} compact />
                      </div>
                      <footer className="flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-hair bg-sunk/40 px-5 py-2.5 text-[13px] text-ink-3">
                        {topicSec && (
                          <a href={sectionHref(topicSec.section.id)} className="dc-text font-medium hover:underline">
                            Topic: {topicSec.section.num} {topicSec.section.title}
                          </a>
                        )}
                        {drills.map((d) => (
                          <a key={d.label} href={d.to} className="text-teal-ink hover:underline">
                            Practise it → {d.label}
                          </a>
                        ))}
                      </footer>
                    </div>
                  </div>
                </article>
              );
            })}
            {errata.length === 0 && <p className="text-[14px] text-ink-3">No errata match this filter.</p>}
          </div>
        </section>
      )}

      {kind !== "errata" && trapList.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-3 font-display text-[18px] font-semibold">
            Look-alike traps <span className="text-[14px] font-normal text-ink-3">{trapList.length}</span>
          </h2>
          <div className="grid gap-3 md:grid-cols-2">
            {trapList.map((x) => {
              const sec = findSection(x.sectionId)?.section;
              return (
                <a key={x.id} href={sectionHref(x.sectionId)} style={domainStyle(x.domain)} className="card group flex flex-col p-5">
                  <span className="ui font-display text-[15.5px] font-semibold text-ink">
                    <Ticked text={x.title} />
                  </span>
                  <p className="ui mt-1.5 flex-1 text-[14px] leading-relaxed text-ink-2">
                    <Ticked text={x.body} />
                  </p>
                  <span className="dc-text mt-3 text-[12.5px] font-medium">
                    Domain {x.domain} · {sec?.num} {sec?.title} →
                  </span>
                </a>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
