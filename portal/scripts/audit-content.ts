import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildStudyData } from "../src/content/parse.ts";
import { fillBlanks } from "../src/data/fillBlanks.ts";
import { exhibits } from "../src/data/exhibits.ts";

const notesDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const data = buildStudyData((f) => fs.readFileSync(path.join(notesDir, f), "utf8"));

let failed = false;
const keys = ["headings", "codeBlocks", "tables", "tableRows", "listItems"] as const;
console.log("file".padEnd(44) + keys.map((k) => k.padStart(12)).join(""));
for (const s of data.stats) {
  const cells = keys.map((k) => {
    const ok = s.source[k] === s.parsed[k];
    if (!ok) failed = true;
    return `${s.parsed[k]}/${s.source[k]}${ok ? "" : "!"}`.padStart(12);
  });
  console.log(s.file.padEnd(44) + cells.join(""));
}

const perDomain = data.domains.map((d) => ({
  domain: d.n,
  weight: `${d.weight}%`,
  objectives: d.sections.filter((s) => s.kind === "objective").length,
  patterns: data.patterns.filter((p) => p.domain === d.n).length,
  errata: data.errata.filter((e) => e.domain === d.n).length,
}));
console.table(perDomain);

const sectionIds = new Set([...data.domains, data.readme, data.cram].flatMap((d) => d.sections.map((s) => s.id)));
const refs: [string, string][] = [
  ...fillBlanks.map((f) => [f.id, f.sectionId] as [string, string]),
  ...exhibits.map((e) => [e.id, e.sectionId] as [string, string]),
];
for (const [id, sec] of refs) {
  if (!sectionIds.has(sec)) {
    failed = true;
    console.error(`${id} points at unknown section ${sec}`);
  }
}
for (const f of fillBlanks) {
  const slots = [...f.template.matchAll(/\[\[(\d+)\]\]/g)].map((m) => Number(m[1]));
  if (new Set(slots).size !== f.answers.length || Math.max(...slots) !== f.answers.length - 1) {
    failed = true;
    console.error(`${f.id}: ${new Set(slots).size} blanks but ${f.answers.length} answers`);
  }
  const clash = f.distractors.filter((d) => f.answers.includes(d));
  if (clash.length) {
    failed = true;
    console.error(`${f.id}: distractor(s) equal to an answer: ${clash.join(", ")}`);
  }
}
for (const e of exhibits) {
  if (!e.correct.length || e.correct.some((i) => i < 0 || i >= e.options.length)) {
    failed = true;
    console.error(`${e.id}: correct index out of range`);
  }
}
const papers = JSON.parse(fs.readFileSync(new URL("../src/data/practice-papers.json", import.meta.url), "utf8")) as { id: number; type: string; options?: { correct: boolean }[]; targets?: unknown[] }[];
for (const q of papers) {
  const n = (q.options ?? []).filter((o) => o.correct).length;
  const ok = q.type === "dnd" ? !!q.targets?.length : q.type === "single" ? n === 1 : n >= 2;
  if (!ok) {
    failed = true;
    console.error(`Practice paper Q${q.id}: invalid answer key for a ${q.type} question`);
  }
}
console.log(`Drill data: ${fillBlanks.length} fill-in-the-blank, ${exhibits.length} exhibits, ${papers.length} practice papers; all references resolve.`);

const weightSum = data.domains.reduce((a, d) => a + d.weight, 0);
if (weightSum !== 100) {
  failed = true;
  console.error(`Domain weights add up to ${weightSum}%, expected 100%`);
}

if (failed) {
  console.error("Content audit FAILED: parsed counts differ from the Markdown source (marked with !).");
  process.exit(1);
}
console.log(`Content audit passed: ${data.patterns.length} patterns, ${data.errata.length} answer-key warnings, nothing dropped.`);
