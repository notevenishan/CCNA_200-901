// Imports the main practice bank (not the video set) from a local clone of
// ikataria/ccna-200-901-practice into src/data/practice-papers.json.
// Usage: node scripts/import-practice-papers.ts <path-to-clone>
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

type Span = { code: boolean; text: string };
type PromptBlock = { kind: "p" | "pre"; spans: Span[] };
type Opt = { text: string; correct: boolean; code?: boolean };
interface SrcQ {
  id: number;
  type: "single" | "multi" | "dnd";
  domain: string;
  prompt: string;
  exhibit: string | null;
  codeOptions?: boolean;
  options?: Opt[];
  promptBlocks?: PromptBlock[];
  chips?: { id: string; text: string }[];
  codeChips?: boolean;
  targets?: { id: string; label: string; answer: string[] }[];
}

const o = (text: string, correct = false): Opt => ({ text, correct });

/** Options that were merged into one string in the source bank, split back out. */
const REPAIRED: Record<number, { type?: "single" | "multi"; options: Opt[] }> = {
  236: { type: "multi", options: [o("JSON", true), o("XML", true), o("YAML"), o("YANG"), o("HTML")] },
  257: { options: [o("1xx"), o("2xx"), o("3xx"), o("4xx", true), o("5xx")] },
  260: {
    options: [
      o("https://www.mapquestapi.com/directions/v2/route?key==key&from==New+York%2C+NY&to==Boston%2C+MA"),
      o("https://www.mapquestapi.com/directions/v2/route?key=key&from=New+York%2C+NY&to=Boston%2C+MA", true),
      o("https://www.mapquestapi.com/directions/v2/route?key:key&from:New+York%2C+NY&to:Boston%2C+MA"),
      o("https://www.mapquestapi.com/directions/v2/route?key=key&from=New+York+NY&to=Boston+MA"),
    ],
  },
  270: { options: [o("communities"), o("forums"), o("sandboxes"), o("exchanges", true)] },
  272: { options: [o("DevNet Create"), o("DevNet Learning Labs", true), o("DevNet Express"), o("DevNet Zone")] },
  273: {
    options: [
      o("by using the value of the organization name in the API call"),
      o("by using the value of a Webex Teams registered email address in the API call", true),
      o("by using the value of the person id key in the API call"),
      o("by using the value of orgId in the API call"),
    ],
  },
  276: { options: [o("PUT"), o("POST", true), o("GET"), o("PATCH")] },
  277: { options: [o("monitoring"), o("administration"), o("pxGrid"), o("policy service", true)] },
  295: {
    options: [
      o("imaging frequently used server configurations for rapid deployment"),
      o("distributing and implementing broad access to public cloud infrastructure-as-a-service services", true),
      o("mainstreamed processes that promote a lower IT headcount by implementing automation"),
      o("automated tools and methods that deliver preconfigured developer platforms on demand"),
    ],
  },
  299: { options: [o("escaping all user-supplied input", true), o("using a database firewall"), o("implementing whitelist input validation"), o("using parameterized queries")] },
  305: { options: [o("service"), o("playbook"), o("variable"), o("hosts", true)] },
  306: { options: [o("AEtest"), o("Clover"), o("Genie"), o("EasyPy", true)] },
  307: { options: [o("posix"), o("pyclient"), o("ncclient", true), o("pypi")] },
  309: { options: [o("Telnet over VPN"), o("HTTPS"), o("Secure FTP"), o("SSH", true)] },
  316: { options: [o("ipconfig"), o("ip address"), o("ifconfig", true), o("networksetup -getinfo")] },
  318: {
    options: [
      o("Devices in VLAN 20 and the management VLAN see the frame."),
      o("All devices in all VLANs see the frame."),
      o("Only devices that are connected to the local switch see the frame."),
      o("Only devices in VLAN 20 see the frame.", true),
    ],
  },
  319: {
    options: [
      o("The first 3 bytes represent the network upon which the host resides, and the last 3 bytes uniquely identify the host."),
      o("The first 3 bytes represent the vendor OUI, and the last 3 bytes are assigned uniquely by the vendor.", true),
      o("The first 3 bytes are uniquely assigned by IANA, and the last 3 bytes represent the serial number of the host."),
      o("The first 3 bytes represent the vendor OUI, and the last 3 bytes are assigned randomly by the operating system."),
    ],
  },
  320: {
    options: [
      o("an engineer misconfiguring a device or network with manual changes", true),
      o("an experienced engineer using an open source product"),
      o("an experienced engineer implementing a configuration using automation"),
      o("a threat actor targeting the enterprise equipment"),
    ],
  },
  321: { options: [o("192.168.20.2 port 80"), o("192.168.20.3 port 53", true), o("192.168.20.3 port 80"), o("192.168.10.1 port 53")] },
};

/** Answer keys the notes identify as wrong (see the "Answer-key warnings" sections). */
const CORRECTED: Record<number, { note: string; correct?: (text: string, i: number) => boolean; options?: Opt[] }> = {
  27: { note: "The practice key says containers. Only virtual machines run directly on a hypervisor; containers share the host OS kernel.", correct: (t) => t === "Virtual" },
  33: { note: "The marked key is not valid JSON: an array cannot hold key: value pairs. Nested XML elements become nested objects.", correct: (_t, i) => i === 0 },
  60: { note: "`import ucsmsdk.ucshandle.UcsHandle` is invalid Python. Import the class with `from … import`, and match the documented types: port is an int, secure is a bool.", correct: (t) => t.includes("ip=") },
  73: { note: "`import ucsmsdk.ucshandle.UcsHandle` is invalid Python. Import the class with `from … import`, and match the documented types: port is an int, secure is a bool.", correct: (t) => t.includes("ip=") },
  129: { note: "`import ucsmsdk.ucshandle.UcsHandle` is invalid Python. Import the class with `from … import`, and match the documented types: port is an int, secure is a bool.", correct: (t) => t.includes("ip=") },
  109: { note: "The practice key says manual testing. A CI/CD pipeline aims for minimal manual interaction.", correct: (t) => t.startsWith("to require minimal manual") },
  110: { note: "`assertRaises` checks for an exception. A function that returns True is tested with `assertTrue`.", correct: (t) => t.includes("assertTrue") },
  117: { note: "A leaf holds one value, and a union only means that value may be IPv4 or IPv6. Only a leaf-list is a JSON array.", correct: (t) => /^\{\s*"IPPeer": "10\.1\.1\.1"\s*\}$/.test(t) },
  297: {
    note: "Stateless apps scale freely and keep user state in a separate database. They don't need Kubernetes, and they don't keep state on the user's machine.",
    correct: (t) => t.startsWith("They can be freely scaled") || t.startsWith("They can store a user state"),
  },
  237: {
    note: "Options were garbled in the source. Google's SRE approach is the job role and best-practice playbook for doing operations with software methods.",
    options: [o("Agile Infrastructure and Operations"), o("the SRE approach", true), o("automated infrastructure"), o("shared version control")],
  },
  304: {
    note: "Options were garbled in the source. Read-only automation collects data and audits configurations; it does not push changes.",
    options: [
      o("the ability to reduce risk by implementing security policies across the network infrastructure via automated changes"),
      o("the ability to use GET and SET requests to retrieve and send data across the network infrastructure"),
      o("the ability to use an automated request to audit configurations and manually deploy changes in order to implement compliance", true),
      o("the ability to implement network infrastructure that receives a configuration from a specific centralized server"),
    ],
  },
  322: {
    note: "Options were merged in the source and the key marked netstat. traceroute shows which router drops or delays the packets; netstat only shows local connections.",
    options: [o("traceroute", true), o("ipconfig"), o("telnet"), o("netstat")],
  },
};

/** Dropped: duplicate of Q33 with no valid JSON among its options. */
const DROPPED = new Set([114]);

function exhibitLang(x: string) {
  const s = x.trim();
  if (/^HTTP\/\d/.test(s)) return "http";
  if (/^(---|\+\+\+|@@|\$ diff)/m.test(s) && /^@@/m.test(s)) return "diff";
  if (/^[{[]/.test(s)) return "json";
  if (/^</.test(s)) return "xml";
  if (/^#!\/bin\/(ba)?sh|^\$ |^curl /m.test(s)) return "bash";
  if (/^(- hosts:|---$)/m.test(s)) return "yaml";
  if (/^(import |from |def |>>> )/m.test(s)) return "python";
  if (/^(module|leaf|container|list) /m.test(s)) return "yang";
  return "text";
}

const here = path.dirname(fileURLToPath(import.meta.url));
const src = process.argv[2];
if (!src) {
  console.error("Usage: node scripts/import-practice-papers.ts <path-to-ccna-200-901-practice-clone>");
  process.exit(1);
}
const raw = fs.readFileSync(path.join(src, "questions.js"), "utf8");
const bank = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1)) as { questions: SrcQ[]; duplicateGroups: number[][] };
const groupOf = new Map<number, number>();
bank.duplicateGroups.forEach((g, i) => g.forEach((id) => groupOf.set(id, i + 1)));

let repaired = 0;
let corrected = 0;
const out = bank.questions
  .filter((q) => !DROPPED.has(q.id))
  .map((q) => {
    const base = {
      id: q.id,
      domain: Number(q.domain[0]),
      type: q.type,
      prompt: q.promptBlocks?.length ? q.promptBlocks : [{ kind: "p" as const, spans: [{ code: false, text: q.prompt }] }],
      ...(q.exhibit ? { exhibit: q.exhibit, exhibitLang: exhibitLang(q.exhibit) } : {}),
      ...(groupOf.has(q.id) ? { group: groupOf.get(q.id) } : {}),
    };
    if (q.type === "dnd") return { ...base, chips: q.chips, targets: q.targets, codeChips: !!q.codeChips };

    let type = q.type;
    let options: Opt[] = (q.options ?? []).map((x) => ({ text: x.text, correct: x.correct, ...(x.code ? { code: true } : {}) }));
    let fix: string | undefined;
    if (REPAIRED[q.id]) {
      repaired++;
      options = REPAIRED[q.id].options;
      type = REPAIRED[q.id].type ?? type;
    }
    const c = CORRECTED[q.id];
    if (c) {
      corrected++;
      fix = c.note;
      if (c.options) options = c.options;
      else if (c.correct) options = options.map((x, i) => ({ ...x, correct: c.correct!(x.text, i) }));
    }
    const nCorrect = options.filter((x) => x.correct).length;
    if (!nCorrect || (type === "single" && nCorrect !== 1)) throw new Error(`Q${q.id}: ${nCorrect} correct options for a ${type} question`);
    return { ...base, type, options, ...(fix ? { fix } : {}) };
  });

const dest = path.join(here, "../src/data/practice-papers.json");
fs.writeFileSync(dest, JSON.stringify(out) + "\n");
const perDomain: Record<number, number> = {};
out.forEach((q) => (perDomain[q.domain] = (perDomain[q.domain] ?? 0) + 1));
fs.writeFileSync(path.join(here, "../src/data/practice-papers-meta.json"), JSON.stringify({ total: out.length, perDomain }) + "\n");
console.log(`Imported ${out.length} questions (${repaired} with repaired options, ${corrected} with corrected keys, ${DROPPED.size} dropped) -> ${path.relative(process.cwd(), dest)}`);
