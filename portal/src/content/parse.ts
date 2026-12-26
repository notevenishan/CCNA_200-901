import { Lexer, type Token, type Tokens } from "marked";

export type Inline =
  | { t: "text"; v: string }
  | { t: "code"; v: string }
  | { t: "strong"; c: Inline[] }
  | { t: "em"; c: Inline[] }
  | { t: "del"; c: Inline[] }
  | { t: "link"; href: string; c: Inline[] }
  | { t: "br" };

export type Block =
  | { t: "h"; depth: number; c: Inline[]; text: string; id: string }
  | { t: "p"; c: Inline[] }
  | { t: "inline"; c: Inline[] }
  | { t: "code"; lang: string; v: string }
  | { t: "table"; head: Inline[][]; rows: Inline[][][]; align: ("left" | "right" | "center" | null)[] }
  | { t: "list"; ordered: boolean; start: number; items: Block[][] }
  | { t: "quote"; c: Block[] }
  | { t: "hr" };

export type SectionKind = "objective" | "patterns" | "errata" | "other";

export interface Section {
  id: string;
  num: string | null;
  title: string;
  kind: SectionKind;
  blocks: Block[];
}

export interface Doc {
  file: string;
  title: string;
  intro: Block[];
  sections: Section[];
}

export interface DomainDoc extends Doc {
  n: number;
  name: string;
  weight: number;
}

export interface Pattern {
  id: string;
  domain: number;
  sectionId: string;
  q: Inline[];
  a: Inline[];
  qText: string;
  aText: string;
}

export interface Erratum {
  id: string;
  domain: number;
  sectionId: string;
  title: string;
  qs: string[];
  blocks: Block[];
  text: string;
}

export interface SourceStats {
  file: string;
  bytes: number;
  source: { headings: number; codeBlocks: number; tables: number; tableRows: number; listItems: number };
  parsed: { headings: number; codeBlocks: number; tables: number; tableRows: number; listItems: number };
}

export interface StudyData {
  readme: Doc;
  domains: DomainDoc[];
  cram: Doc;
  patterns: Pattern[];
  errata: Erratum[];
  stats: SourceStats[];
}

export class ContentError extends Error {}

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/`/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export function inlineText(nodes: Inline[]): string {
  return nodes
    .map((n) => {
      switch (n.t) {
        case "text":
        case "code":
          return n.v;
        case "br":
          return " ";
        default:
          return inlineText(n.c);
      }
    })
    .join("");
}

export function blocksText(blocks: Block[]): string {
  return blocks
    .map((b) => {
      switch (b.t) {
        case "h":
        case "p":
        case "inline":
          return inlineText(b.c);
        case "code":
          return b.v;
        case "table":
          return [...b.head, ...b.rows.flat()].map(inlineText).join(" ");
        case "list":
          return b.items.map(blocksText).join(" ");
        case "quote":
          return blocksText(b.c);
        default:
          return "";
      }
    })
    .join(" ");
}

function convertInline(tokens: Token[] | undefined, where: string): Inline[] {
  const out: Inline[] = [];
  for (const tok of tokens ?? []) {
    switch (tok.type) {
      case "text": {
        const t = tok as Tokens.Text;
        if (t.tokens?.length) out.push(...convertInline(t.tokens, where));
        else out.push({ t: "text", v: t.text });
        break;
      }
      case "escape":
        out.push({ t: "text", v: (tok as Tokens.Escape).text });
        break;
      case "html":
        out.push({ t: "text", v: (tok as Tokens.HTML).text });
        break;
      case "codespan":
        out.push({ t: "code", v: (tok as Tokens.Codespan).text });
        break;
      case "strong":
        out.push({ t: "strong", c: convertInline((tok as Tokens.Strong).tokens, where) });
        break;
      case "em":
        out.push({ t: "em", c: convertInline((tok as Tokens.Em).tokens, where) });
        break;
      case "del":
        out.push({ t: "del", c: convertInline((tok as Tokens.Del).tokens, where) });
        break;
      case "link": {
        const l = tok as Tokens.Link;
        out.push({ t: "link", href: l.href, c: convertInline(l.tokens, where) });
        break;
      }
      case "br":
        out.push({ t: "br" });
        break;
      case "image":
        // the portal renders no images (README badges are for GitHub only)
        break;
      default:
        throw new ContentError(`Unsupported inline token "${tok.type}" in ${where}`);
    }
  }
  return out;
}

function convertBlocks(tokens: Token[], where: string, idPrefix: string): Block[] {
  const out: Block[] = [];
  for (const tok of tokens) {
    switch (tok.type) {
      case "space":
        break;
      case "heading": {
        const h = tok as Tokens.Heading;
        out.push({ t: "h", depth: h.depth, c: convertInline(h.tokens, where), text: h.text, id: `${idPrefix}-${slug(h.text)}` });
        break;
      }
      case "paragraph":
        out.push({ t: "p", c: convertInline((tok as Tokens.Paragraph).tokens, where) });
        break;
      case "text": {
        const t = tok as Tokens.Text;
        out.push({ t: "inline", c: t.tokens ? convertInline(t.tokens, where) : [{ t: "text", v: t.text }] });
        break;
      }
      case "code": {
        const c = tok as Tokens.Code;
        out.push({ t: "code", lang: (c.lang ?? "").trim() || "text", v: c.text });
        break;
      }
      case "table": {
        const tb = tok as Tokens.Table;
        out.push({
          t: "table",
          head: tb.header.map((cell) => convertInline(cell.tokens, where)),
          rows: tb.rows.map((r) => r.map((cell) => convertInline(cell.tokens, where))),
          align: tb.align,
        });
        break;
      }
      case "list": {
        const l = tok as Tokens.List;
        out.push({
          t: "list",
          ordered: l.ordered,
          start: typeof l.start === "number" ? l.start : 1,
          items: l.items.map((it) => convertBlocks(it.tokens, where, idPrefix)),
        });
        break;
      }
      case "blockquote":
        out.push({ t: "quote", c: convertBlocks((tok as Tokens.Blockquote).tokens, where, idPrefix) });
        break;
      case "hr":
        out.push({ t: "hr" });
        break;
      case "html":
        // the README's GitHub-only button markup
        break;
      default:
        throw new ContentError(`Unsupported block token "${tok.type}" in ${where}`);
    }
  }
  return out;
}

function sectionKind(title: string, num: string | null): SectionKind {
  if (/^practice-bank patterns/i.test(title)) return "patterns";
  if (/^answer-key warnings/i.test(title)) return "errata";
  return num ? "objective" : "other";
}

export function parseDoc(file: string, md: string, prefix: string): Doc {
  const blocks = convertBlocks(new Lexer().lex(md), file, prefix);
  const first = blocks[0];
  if (!first || first.t !== "h" || first.depth !== 1) throw new ContentError(`${file} must start with an H1`);
  const doc: Doc = { file, title: first.text, intro: [], sections: [] };
  let current: Section | null = null;
  for (const b of blocks.slice(1)) {
    if (b.t === "h" && b.depth === 2) {
      const m = b.text.match(/^(\d+\.\d+)\s+(.*)$/);
      const num = m ? m[1] : null;
      const title = m ? m[2] : b.text;
      current = {
        id: `${prefix}-${num ? num.replace(".", "-") : slug(title)}`,
        num,
        title,
        kind: sectionKind(title, num),
        blocks: [],
      };
      doc.sections.push(current);
    } else if (current) current.blocks.push(b);
    else doc.intro.push(b);
  }
  return doc;
}

function parseDomain(file: string, md: string): DomainDoc {
  const n = Number(file.match(/^0(\d)-/)?.[1]);
  const doc = parseDoc(file, md, `d${n}`);
  const m = doc.title.match(/^Domain (\d+)\s+[–-]\s+(.+?)\s+\((\d+)%\)$/);
  if (!m || Number(m[1]) !== n) throw new ContentError(`${file}: H1 must look like "Domain N – Name (W%)"`);
  return { ...doc, n, name: m[2], weight: Number(m[3]) };
}

function sourceStats(md: string) {
  const lines = md.split("\n");
  let inCode = false;
  let codeBlocks = 0;
  let headings = 0;
  let tables = 0;
  let tableRows = 0;
  let listItems = 0;
  let prevTableLine = false;
  for (const line of lines) {
    if (/^\s*```/.test(line)) {
      if (!inCode) codeBlocks++;
      inCode = !inCode;
      continue;
    }
    if (inCode) continue;
    if (/^#{1,6}\s/.test(line)) headings++;
    const isTable = /^\|.*\|\s*$/.test(line);
    if (isTable && !prevTableLine) tables++;
    if (isTable && !/^\|\s*:?-{3,}/.test(line)) tableRows++;
    prevTableLine = isTable;
    if (/^\s*(?:[-*+]|\d+\.)\s+/.test(line)) listItems++;
  }
  return { headings, codeBlocks, tables, tableRows: tableRows - tables, listItems };
}

function parsedStats(doc: Doc) {
  const s = { headings: 1 + doc.sections.length, codeBlocks: 0, tables: 0, tableRows: 0, listItems: 0 };
  const walk = (blocks: Block[]) => {
    for (const b of blocks) {
      if (b.t === "h") s.headings++;
      else if (b.t === "code") s.codeBlocks++;
      else if (b.t === "table") {
        s.tables++;
        s.tableRows += b.rows.length;
      } else if (b.t === "list") {
        s.listItems += b.items.length;
        b.items.forEach(walk);
      } else if (b.t === "quote") walk(b.c);
    }
  };
  walk(doc.intro);
  doc.sections.forEach((sec) => walk(sec.blocks));
  return s;
}

export const DOMAIN_FILES = [
  "01-software-development-and-design.md",
  "02-understanding-and-using-apis.md",
  "03-cisco-platforms-and-development.md",
  "04-application-deployment-and-security.md",
  "05-infrastructure-and-automation.md",
  "06-network-fundamentals.md",
] as const;

export const ALL_FILES = ["README.md", ...DOMAIN_FILES, "99-last-day-cheat-sheet.md"] as const;

export function buildStudyData(read: (file: string) => string): StudyData {
  const readmeMd = read("README.md");
  const cramMd = read("99-last-day-cheat-sheet.md");
  const readme = parseDoc("README.md", readmeMd, "readme");
  const cram = parseDoc("99-last-day-cheat-sheet.md", cramMd, "cram");
  const domainMds = DOMAIN_FILES.map((f) => [f, read(f)] as const);
  const domains = domainMds.map(([f, md]) => parseDomain(f, md));

  const patterns: Pattern[] = [];
  const errata: Erratum[] = [];
  for (const d of domains) {
    for (const sec of d.sections) {
      if (sec.kind === "patterns") {
        const table = sec.blocks.find((b) => b.t === "table");
        if (!table || table.t !== "table") throw new ContentError(`${d.file}: patterns section has no table`);
        table.rows.forEach((row, i) => {
          patterns.push({
            id: `d${d.n}-p${String(i + 1).padStart(2, "0")}`,
            domain: d.n,
            sectionId: sec.id,
            q: row[0],
            a: row[1],
            qText: inlineText(row[0]),
            aText: inlineText(row[1]),
          });
        });
      }
      if (sec.kind === "errata") {
        let i = 0;
        for (const b of sec.blocks) {
          if (b.t !== "list") continue;
          for (const item of b.items) {
            i++;
            const text = blocksText(item);
            const firstInline = item[0] && (item[0].t === "inline" || item[0].t === "p") ? item[0].c : [];
            const lead = firstInline[0]?.t === "strong" ? inlineText(firstInline[0].c) : "";
            const qs = [...new Set([...text.matchAll(/\bQ(\d{1,3})\b/g)].map((m) => `Q${m[1]}`))];
            errata.push({
              id: `d${d.n}-e${i}`,
              domain: d.n,
              sectionId: sec.id,
              title: lead.replace(/\.$/, "") || text.split(/(?<=\.)\s/)[0],
              qs,
              blocks: item,
              text,
            });
          }
        }
      }
    }
  }

  const docs: [string, string, Doc][] = [
    ["README.md", readmeMd, readme],
    ...domainMds.map(([f, md], i) => [f, md, domains[i]] as [string, string, Doc]),
    ["99-last-day-cheat-sheet.md", cramMd, cram],
  ];
  const stats: SourceStats[] = docs.map(([file, md, doc]) => ({
    file,
    bytes: md.length,
    source: sourceStats(md),
    parsed: parsedStats(doc),
  }));

  return { readme, domains, cram, patterns, errata, stats };
}
