/** Errata metadata keyed by practice-bank question number; text comes from the Markdown. */
export const errataLinks: { test: RegExp; sectionId: string; patternMatch?: RegExp }[] = [
  { test: /Q33|Q114/, sectionId: "d1-1-1" },
  { test: /Q237/, sectionId: "d4-4-12" },
  { test: /filter\(/, sectionId: "d1-1-2" },
  { test: /Q258/, sectionId: "d2-2-9" },
  { test: /Q60/, sectionId: "d3-3-1" },
  { test: /Q6\b/, sectionId: "d3-3-8", patternMatch: /RESTCONF 401/i },
  { test: /Q27/, sectionId: "d4-4-3", patternMatch: /runs directly on a hypervisor/i },
  { test: /Q109/, sectionId: "d4-4-4" },
  { test: /Q110/, sectionId: "d4-4-5" },
  { test: /Q297/, sectionId: "d4-4-3" },
  { test: /Q71/, sectionId: "d4-4-8", patternMatch: /store api keys safely/i },
  { test: /Q117/, sectionId: "d5-5-11" },
  { test: /Q304/, sectionId: "d5-5-1" },
  { test: /Q322/, sectionId: "d6-6-8" },
  { test: /Q108/, sectionId: "d6-6-2" },
];

export interface Trap {
  id: string;
  domain: number;
  sectionId: string;
  title: string;
  /** Short text; `inline code` allowed. */
  body: string;
}

/** Recurring exam traps restated from the notes (not answer-key errors). */
export const traps: Trap[] = [
  { id: "t-authz", domain: 2, sectionId: "d2-2-5", title: "`Authorization`, never `Authentication`", body: "The header name is `Authorization: Bearer <token>`. `{'Authentication': 'Bearer X'}` and `{'Authorization Bearer': 'X'}` both return 401." },
  { id: "t-401-403", domain: 2, sectionId: "d2-2-4", title: "401 vs 403", body: "401 means not authenticated (missing, wrong or expired credentials). 403 means authenticated but not allowed." },
  { id: "t-202-204", domain: 2, sectionId: "d2-2-4", title: "202 vs 204", body: "202 Accepted means processing is not finished (asynchronous, e.g. a Catalyst Center `taskId`). 204 No Content means success with no body (RESTCONF PATCH, PUT, DELETE)." },
  { id: "t-b64", domain: 2, sectionId: "d2-2-7", title: "Base64 is encoding, not encryption", body: "Basic auth is `base64(user:password)` in a header. Credentials go in headers, never the payload. Always use HTTPS." },
  { id: "t-webhook-nat", domain: 2, sectionId: "d2-2-2", title: "Webhooks need a reachable listener", body: "The provider POSTs to your registered URL. The app must be running and reachable, and NAT or firewalls in front of a laptop break it." },
  { id: "t-loads", domain: 1, sectionId: "d1-1-2", title: "`json.loads` vs `json.load`", body: "The trailing s means string: `loads` parses a string and `load` reads a file. Both give a `dict` or `list`." },
  { id: "t-branch-D", domain: 1, sectionId: "d1-1-8", title: "`git branch -d` vs `-D`", body: "`-d` deletes only merged branches. `-D` force-deletes without a warning. `git checkout -b` creates and switches." },
  { id: "t-get-config", domain: 3, sectionId: "d3-3-8", title: "`<get>` vs `<get-config>`", body: "`<get>` returns configuration plus operational state, `<get-config>` configuration only. Both map to RESTCONF GET." },
  { id: "t-patch", domain: 3, sectionId: "d3-3-8", title: "RESTCONF PATCH returns 204", body: "PATCH is a merge (update, or create if missing) and returns 204. POST creates a resource or invokes an operation and returns 201." },
  { id: "t-cli-ascii", domain: 3, sectionId: "d3-3-6", title: "NX-API `cli` vs `cli_ascii`", body: "`cli` returns structured data (JSON or XML) and `cli_ascii` returns raw text. On-box, `clid()` returns JSON." },
  { id: "t-ucs", domain: 3, sectionId: "d3-3-3", title: "UCS Manager vs Intersight API", body: "UCS Manager uses an XML API with a cookie on every method. Intersight is SaaS with JSON only and signed API key requests. UCS Director uses an API key header." },
  { id: "t-expose", domain: 4, sectionId: "d4-4-6", title: "`EXPOSE` does not publish", body: "`EXPOSE` only documents the port. Publishing it needs `docker run -p HOST:CONTAINER`, with the host side first." },
  { id: "t-cd", domain: 4, sectionId: "d4-4-4", title: "Continuous Delivery vs Deployment", body: "Delivery means always deployable, with a manual approval step to production. Deployment means changes go to production automatically. The first CI phase is build." },
  { id: "t-502", domain: 4, sectionId: "d4-4-9", title: "502 at the load balancer means the backend", body: "The proxy got a bad reply from the server behind it: fix the backend. A request that fails exactly 1 in 2 times means one bad pool member." },
  { id: "t-sqli", domain: 4, sectionId: "d4-4-10", title: "Escaping input is the last resort", body: "SQL injection defence order: parameterised queries, stored procedures, allow-list validation, and only then escaping." },
  { id: "t-show-conf", domain: 5, sectionId: "d5-5-8", title: "`show run` vs `show conf`", body: "In a backup playbook, `show run` saves the running configuration and `show conf` the startup configuration." },
  { id: "t-leaf", domain: 5, sectionId: "d5-5-11", title: "A leaf has 0 children", body: "A leaf holds one value (a union is still one value). A leaf-list is the array. `ordered-by` is `system` or `user`." },
  { id: "t-diff", domain: 5, sectionId: "d5-5-12", title: "`---` is the original file", body: "`---` and `-` mark the old file, `+++` and `+` the new one. Hunk headers contain line numbers, never dates." },
  { id: "t-hosts", domain: 6, sectionId: "d6-6-2", title: "2^n − 2 and block boundaries", body: "A /24 has 256 addresses but 254 usable hosts. A /26 must start at .0, .64, .128 or .192, so 172.16.0.96/26 is invalid." },
  { id: "t-icmp", domain: 6, sectionId: "d6-6-8", title: "ICMP messages decode the fault", body: '"Administratively prohibited" means an ACL. "Time exceeded" means a routing loop. To find the router dropping packets, use `traceroute`.' },
];
