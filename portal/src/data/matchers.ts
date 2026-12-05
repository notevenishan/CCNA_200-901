import { boldText, cellText, data, domainByN, sectionByTitle, tablesIn, type Inline } from "./study";

export interface MatchTarget {
  label: Inline[];
  answers: string[];
}

export interface MatcherSet {
  id: string;
  title: string;
  domain: number;
  sectionId: string;
  instruction: string;
  /** Number of targets sampled per round (all when undefined). */
  round?: number;
  /** Several chips may belong to one target. */
  multi: boolean;
  targets: MatchTarget[];
  extraChips?: string[];
}

const txt = (v: string): Inline[] => [{ t: "text", v }];

function fromTable(n: number | "readme" | "cram", sec: RegExp, map: (row: Inline[][]) => MatchTarget | null) {
  const doc = n === "readme" ? data.readme : n === "cram" ? data.cram : domainByN(n);
  const section = sectionByTitle(doc, sec);
  if (!section) throw new Error(`matcher source missing: ${sec}`);
  const targets = tablesIn(section)[0]
    .rows.map(map)
    .filter((x): x is MatchTarget => !!x);
  return { sectionId: section.id, targets };
}

const STATUS = ["200", "201", "202", "204", "400", "401", "403", "404", "429", "502"];

const http = fromTable(2, /^2\.4$/, (r) => {
  const code = cellText(r[0]).match(/^\d{3}/)?.[0];
  if (!code || !STATUS.includes(code)) return null;
  const cause = cellText(r[2]);
  const label: Inline[] = [...r[1], ...(cause ? [{ t: "text" as const, v: " · " }, ...r[2]] : [])];
  return { label, answers: [code] };
});

const devnet = fromTable(3, /^3\.7$/, (r) => ({ label: r[0], answers: [boldText(r[1])] }));

const auth = fromTable("cram", /^Platform authentication$/, (r) => ({ label: r[0], answers: [cellText(r[1])] }));

const renames = fromTable("readme", /^Product name changes/, (r) => ({ label: r[1], answers: [cellText(r[0])] }));

const ports = (() => {
  const section = sectionByTitle(domainByN(6), /^6\.7$/)!;
  const targets: MatchTarget[] = [];
  for (const r of tablesIn(section)[0].rows) {
    targets.push({ label: r[1], answers: [cellText(r[0])] });
    targets.push({ label: r[3], answers: [cellText(r[2])] });
  }
  return { sectionId: section.id, targets };
})();

const git = fromTable(1, /^1\.8$/, (r) => ({ label: r[0], answers: [cellText(r[1])] }));

const sdwan = (() => {
  const section = sectionByTitle(domainByN(3), /^3\.2$/)!;
  const table = tablesIn(section).find((t) => cellText(t.head[0]) === "Component")!;
  return { sectionId: section.id, targets: table.rows.map((r) => ({ label: [...r[1], { t: "text" as const, v: ` (was ${cellText(r[2])})` }], answers: [boldText(r[0])] })) };
})();

const osi = fromTable(6, /^OSI and TCP\/IP layers/, (r) => {
  const chips = [r[2], r[3], r[4]].map(cellText).filter((c) => c && c !== "–");
  return chips.length ? { label: r[0], answers: chips } : null;
});

const planes: MatchTarget[] = [
  { label: txt("Management plane: traffic to the device for managing it"), answers: ["SSH", "SNMP", "NETCONF", "RESTCONF", "Syslog", "Configuration changes"] },
  { label: txt("Control plane: builds the forwarding tables"), answers: ["OSPF", "BGP", "EIGRP", "STP", "ARP", "Signalling to the device"] },
  { label: txt("Data plane: forwards traffic through the device"), answers: ["Transit user traffic", "Hardware (ASIC) forwarding", "ACL / QoS enforcement"] },
];

export const matcherSets: MatcherSet[] = [
  { id: "m-http", title: "HTTP status codes", domain: 2, ...http, instruction: "Drag each status code onto its meaning.", multi: false },
  { id: "m-planes", title: "Management / control / data planes", domain: 6, sectionId: "d6-6-5", targets: planes, instruction: "Sort each protocol or function into its plane.", multi: true },
  { id: "m-osi", title: "OSI layers: unit, address, device", domain: 6, ...osi, instruction: "Drop every unit, address and device onto its OSI layer.", multi: true },
  { id: "m-devnet", title: "DevNet resources", domain: 3, ...devnet, instruction: "Match each need to the DevNet resource.", multi: false },
  { id: "m-auth", title: "Platform authentication", domain: 3, ...auth, round: 6, instruction: "Match each platform to the way it authenticates.", multi: false },
  { id: "m-ports", title: "Port numbers", domain: 6, ...ports, round: 8, instruction: "Drag the port onto its protocol.", multi: false },
  { id: "m-renames", title: "v1.1 product renames", domain: 3, ...renames, round: 6, instruction: "Match each legacy name to the v1.1 exam name.", multi: false },
  { id: "m-sdwan", title: "Catalyst SD-WAN components", domain: 3, ...sdwan, instruction: "Match each SD-WAN component to its plane.", multi: false },
  { id: "m-git", title: "Git operations", domain: 1, ...git, round: 6, instruction: "Match each task to its Git command.", multi: false },
];
