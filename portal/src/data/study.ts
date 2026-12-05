import data from "virtual:study-data";
import { inlineText, type Block, type Doc, type DomainDoc, type Inline, type Section } from "../content/parse";
import type { AppState } from "../lib/store";

export { data };
export type { Block, Doc, DomainDoc, Inline, Section };
export { inlineText };

export const EXAM = {
  code: "200-901 CCNAAUTO v1.1",
  name: "Automating Networks Using Cisco Platforms",
  cert: "CCNA Automation",
  minutes: 120,
  questions: "~90–110",
  price: "$300 USD",
  formats: [
    { label: "Single / multi-select MCQ", note: "The question states how many to pick." },
    { label: "Drag-and-drop matching", note: "Ordering, matching and categorising." },
    { label: "Fill-in-the-blank", note: "Complete code, CLI, URLs, headers from a token bank." },
    { label: "Exhibit reading", note: "Code, payloads, YANG trees, diffs, sequence diagrams." },
  ],
  noLabs:
    "No live CLI or configuration labs. Every item is objective and exhibit-based: you read and choose, you never type into a device.",
} as const;

export const domains = data.domains;

export const SHORT_NAMES: Record<number, string> = {
  1: "Software Dev",
  2: "APIs",
  3: "Cisco Platforms",
  4: "Deployment & Security",
  5: "Infrastructure",
  6: "Networking",
};
export const domainByN = (n: number) => domains.find((d) => d.n === n)!;

export const checkable = (d: Doc) => d.sections.filter((s) => s.kind === "objective" || s.kind === "other");

export function findSection(sectionId: string): { doc: Doc; section: Section } | null {
  for (const doc of [...domains, data.readme, data.cram]) {
    const section = doc.sections.find((s) => s.id === sectionId);
    if (section) return { doc, section };
  }
  return null;
}

export function sectionByTitle(doc: Doc, re: RegExp) {
  return doc.sections.find((s) => re.test(s.title) || (s.num !== null && re.test(s.num)));
}

export function tablesIn(section: Section | undefined) {
  return (section?.blocks ?? []).filter((b): b is Extract<Block, { t: "table" }> => b.t === "table");
}

export const cellText = (c: Inline[]) => inlineText(c).trim();

/** Text of the bold spans in a cell, or the whole cell when nothing is bold. */
export function boldText(c: Inline[]) {
  const bold = c.filter((n) => n.t === "strong").map((n) => inlineText([n]).trim());
  return bold.length ? bold.join(" / ") : cellText(c);
}

// ---------- readiness ----------

export function domainMastery(d: Doc, s: AppState["sections"]) {
  const secs = checkable(d);
  const done = secs.filter((x) => s[x.id]).length;
  return { done, total: secs.length, ratio: secs.length ? done / secs.length : 0 };
}

export function readiness(s: AppState["sections"]) {
  return domains.reduce((acc, d) => acc + (d.weight / 100) * domainMastery(d, s).ratio, 0);
}

export function domainAccuracy(results: AppState["results"], n: number) {
  let c = 0;
  let w = 0;
  let seen = 0;
  for (const r of Object.values(results)) {
    if (r.d !== n) continue;
    seen++;
    c += r.last;
    w += 1 - r.last;
  }
  return { seen, ratio: seen ? c / (c + w) : null };
}

// ---------- quick reference + search ----------

export interface RefRow {
  key: Inline[];
  val: Inline[];
  extra?: Inline[];
  sectionId: string;
}

const d = (n: number) => domainByN(n);

function portsRows(): RefRow[] {
  const sec = sectionByTitle(d(6), /^6\.7$/)!;
  const t = tablesIn(sec)[0];
  const rows: RefRow[] = [];
  for (const r of t.rows) {
    rows.push({ key: r[0], val: r[1], sectionId: sec.id });
    rows.push({ key: r[2], val: r[3], sectionId: sec.id });
  }
  return rows.sort((a, b) => parseInt(cellText(a.key)) - parseInt(cellText(b.key)));
}

function httpRows(): RefRow[] {
  const sec = sectionByTitle(d(2), /^2\.4$/)!;
  return tablesIn(sec)[0].rows.map((r) => ({ key: r[0], val: r[1], extra: r[2], sectionId: sec.id }));
}

function authRows(): RefRow[] {
  const sec = sectionByTitle(data.cram, /^Platform authentication$/)!;
  return tablesIn(sec)[0].rows.map((r) => ({ key: r[0], val: r[1], sectionId: sec.id }));
}

function renameRows(): RefRow[] {
  const sec = sectionByTitle(data.readme, /^Product name changes/)!;
  return tablesIn(sec)[0].rows.map((r) => ({ key: r[0], val: r[1], sectionId: sec.id }));
}

function gitRows(): RefRow[] {
  const sec = sectionByTitle(d(1), /^1\.8$/)!;
  return tablesIn(sec)[0].rows.map((r) => ({ key: r[1], val: r[0], sectionId: sec.id }));
}

export const quickRef = {
  ports: portsRows(),
  http: httpRows(),
  auth: authRows(),
  renames: renameRows(),
  git: gitRows(),
};

export interface SearchEntry {
  id: string;
  cat: string;
  key: Inline[];
  val: Inline[];
  sectionId: string;
  hay: string;
  keyText: string;
  rank: number;
}

function buildIndex(): SearchEntry[] {
  const out: SearchEntry[] = [];
  const curatedSections = new Set<string>();
  const add = (cat: string, rank: number, rows: RefRow[]) => {
    rows.forEach((r, i) => {
      curatedSections.add(r.sectionId);
      const val = r.extra && cellText(r.extra) && cellText(r.extra) !== "–" ? [...r.val, { t: "text" as const, v: " · " }, ...r.extra] : r.val;
      const keyText = cellText(r.key);
      out.push({ id: `${cat}-${i}`, cat, key: r.key, val, sectionId: r.sectionId, keyText, hay: `${cat} ${keyText} ${cellText(val)}`.toLowerCase(), rank });
    });
  };
  add("Port", 5, quickRef.ports);
  add("HTTP", 5, quickRef.http);
  add("v1.1 rename", 5, quickRef.renames);
  add("Git", 4, quickRef.git);
  add("Auth", 4, quickRef.auth);

  let n = 0;
  for (const doc of [...domains, data.cram, data.readme]) {
    for (const sec of doc.sections) {
      if (curatedSections.has(sec.id)) continue;
      for (const t of tablesIn(sec)) {
        const headers = t.head.map(cellText);
        for (const r of t.rows) {
          const val: Inline[] = [];
          r.slice(1).forEach((c, i) => {
            if (!cellText(c) || cellText(c) === "–") return;
            if (val.length) val.push({ t: "text", v: " · " });
            if (headers[i + 1] && r.length > 2) val.push({ t: "text", v: `${headers[i + 1]}: ` });
            val.push(...c);
          });
          const keyText = cellText(r[0]);
          const cat = "n" in doc ? `D${(doc as DomainDoc).n} ${sec.num ?? ""} ${sec.title}`.replace(/\s+/g, " ") : sec.title;
          out.push({ id: `t-${n++}`, cat, key: r[0], val, sectionId: sec.id, keyText, hay: `${cat} ${keyText} ${cellText(val)}`.toLowerCase(), rank: 1 });
        }
      }
    }
  }
  return out;
}

export const searchIndex = buildIndex();

export function search(q: string, limit = 60): SearchEntry[] {
  const terms = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return searchIndex.filter((e) => e.rank >= 5).slice(0, limit);
  const scored: [number, SearchEntry][] = [];
  for (const e of searchIndex) {
    if (!terms.every((t) => e.hay.includes(t))) continue;
    const key = e.keyText.toLowerCase();
    let score = e.rank;
    for (const t of terms) {
      if (key === t) score += 8;
      else if (key.startsWith(t)) score += 5;
      else if (key.includes(t)) score += 3;
    }
    scored.push([score, e]);
  }
  return scored
    .sort((a, b) => b[0] - a[0])
    .slice(0, limit)
    .map((x) => x[1]);
}

// ---------- roadmap ----------

export interface Week {
  id: string;
  label: string;
  focus: Inline[];
  tasks: { id: string; text: string }[];
  domains: number[];
}

export const roadmap: Week[] = (() => {
  const sec = sectionByTitle(data.readme, /3-week plan/)!;
  return tablesIn(sec)[0].rows.map((r, i) => {
    const text = cellText(r[1]);
    const nums = [...(text.match(/Domains?\s+([\d\s,and]+)/i)?.[1] ?? "").matchAll(/\d/g)].map((m) => Number(m[0]));
    const tasks = text
      .split(/(?<=\.)\s+(?=[A-Z])/)
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s, j) => ({ id: `w${i + 1}-t${j + 1}`, text: s }));
    return { id: `w${i + 1}`, label: `Week ${cellText(r[0])}`, focus: r[1], tasks, domains: nums.length ? nums : i === 2 ? [4, 6] : [] };
  });
})();
