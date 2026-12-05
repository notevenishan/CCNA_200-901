# Last-Day Cheat Sheet (200-901)

## Numbers

| Ports | | HTTP status codes | |
| --- | --- | --- | --- |
| SSH | 22 | 200 OK / 201 Created / **202 Accepted (async)** / **204 No Content** | 2xx success |
| Telnet | 23 | 301/302 redirect, 304 not modified | 3xx redirection |
| DNS | 53 | **400** bad syntax or JSON | 4xx client error |
| DHCP | 67 / 68 | **401** not authenticated (credentials or token) | |
| HTTP | 80 (alternates 8080, 8008) | **403** authenticated but forbidden | |
| NTP | 123 | **404** wrong URL / **405** wrong method | |
| SNMP | 161 / 162 trap | 406 bad `Accept` / 415 bad `Content-Type` | |
| HTTPS, RESTCONF | 443 | **429** rate limit (+ `Retry-After`) | |
| Syslog | 514 | 500 server error / **502** bad backend behind a load balancer / 503 unavailable | 5xx server error |
| **NETCONF** | **830** | | |

## Git in one breath

`git init` / `git clone`, then `git add`, `git commit -m`, `git push`. Get updates with `git pull` (fetch + merge).

- New branch and switch: `git checkout -b x`
- Force delete: `git branch -D x`
- One-commit merge: `git merge --squash x`
- Changes: `git diff` (unstaged) / `git diff --staged`
- Conflict markers: `<<<<<<<`, `=======`, `>>>>>>>`

## Data formats

- JSON: `{}` objects, `[]` arrays, double quotes, **no comments**.
- YAML: indentation, `key: value`, `- item`, `#` comments, `---` starts a document.
- XML: tags, attributes, no native arrays.
- Python: `json.loads` (string) / `json.load` (file); `yaml.safe_load`; `xml.etree.ElementTree` or `xmltodict.parse`. All produce **dicts and lists**.

## Methods

- **TDD**: failing test, then minimal code, then refactor. Green bar patterns: *Fake It*, *Triangulate*.
- **Waterfall**: one phase after another. **Agile**: sprints, change is welcome, customer collaboration. **Lean**: remove waste, the customer defines value, decide late, deliver fast.
- **MVC**: model = data, view = display, controller = input and logic. **Observer**: subject `notify`s its subscribed observers.

## REST in one breath

- CRUD: POST / GET / PUT (replace) or PATCH (modify) / DELETE.
- Headers: `Content-Type` = what I send; `Accept` = what I want back; `Authorization: Basic b64(user:pass)` or `Bearer <token>`.
- Constraints: client-server, **stateless**, **cacheable**, uniform interface, layered system, code on demand.
- REST acts on resources (URL); RPC calls actions. Synchronous = blocks, immediate result. Asynchronous = no blocking, callback or 202 + task ID.
- Webhook = server **POSTs** to your registered URL. Your app must be running and reachable.
- Too much data: **pagination**. Too many calls: **429 rate limit**.
- `requests`: `r = requests.get(url, headers=h, params=p, auth=(u, pw), verify=False)`, then `r.status_code`, `r.json()`, `r.text`, `requests.codes.ok`.

## Platform authentication

| Platform | Authentication |
| --- | --- |
| Meraki | `Authorization: Bearer <API key>` (old: `X-Cisco-Meraki-API-Key`) |
| Catalyst Center (DNAC) | `POST /dna/system/api/v1/auth/token` (Basic), then **`X-Auth-Token`** |
| ACI | `POST /api/aaaLogin.json`, then `APIC-cookie` |
| SD-WAN | `POST /j_security_check`, then `JSESSIONID` + `X-XSRF-TOKEN` |
| Webex | `Authorization: Bearer <token>`. Base URL `webexapis.com/v1`: `/rooms`, `/memberships`, `/messages`, `/people`, `/webhooks` |
| UCS Manager | XML `aaaLogin`, then a cookie |
| UCS Director | API key header |
| Intersight | API key ID + secret (JSON, SaaS) |
| FMC | `generatetoken`, then `X-auth-access-token` |
| Secure Endpoint (AMP) | Basic `client_id:api_key` |
| ISE | ERS API, Basic, port 9060 |
| RESTCONF (IOS XE) | **Basic** |

## Which product does what

- Catalyst Center: campus controller; **Intent API** is the northbound API.
- ACI: data-centre SDN on Nexus 9000; SDKs **Cobra** and ACI Toolkit.
- Meraki: cloud dashboard.
- SD-WAN: Manager = management, Controller = control, Validator = orchestration, Edge = data.
- NSO: multi-vendor service orchestration in **YANG**, using NEDs.
- UCS Manager: embedded server provisioning. UCS Director: multi-cloud orchestration. Intersight: SaaS management.
- Webex devices: **xAPI**; macros in **JavaScript**.
- UCM: **AXL** = SOAP provisioning; **UDS** = REST user data.
- Finesse: REST + JavaScript library.
- XDR: detection and response across tools.
- Secure Endpoint: endpoint malware, vulnerable software, isolation.
- Malware Analytics: sandbox.
- ISE: access control, guest access. **PSN** = network access, posture, guest, profiling.
- Umbrella: DNS security.
- Firepower: NGFW. FMC API Explorer gives Python and Perl samples.

## DevNet resources

- Sandbox = test against live infrastructure.
- Code Exchange = ready-made code and libraries.
- Learning Labs = learn hands-on.
- API documentation = meaning of a status code or field.
- Forums or support ticket = get help.

## Model-driven programmability

- YANG = the model. Statements: container, list `[key]`, **leaf** (one value, 0 children), leaf-list.
  - Tree symbols: `rw` configuration, `ro` state, `?` optional, `*` list, `!` presence.
  - `ordered-by` is `system` or `user`.
- NETCONF:
  - SSH 830, XML, `<hello>` exchanges capabilities.
  - Messages: `<rpc>` and `<rpc-reply>` (**same message-id**).
  - Operations: `get` (configuration + state), `get-config`, `edit-config`, `copy-config`, `delete-config`, `lock`, `unlock`, `commit`, `close-session`, `kill-session`.
  - Datastores: running, candidate, startup. Python library: `ncclient`.
- RESTCONF:
  - HTTPS 443, URL `/restconf/data/module:container`.
  - MIME `application/yang-data+json` or `+xml`.
  - GET = `get`/`get-config`; POST = create or invoke an operation (201); PUT = replace; PATCH = merge (**204**); DELETE.
- gNMI = gRPC over HTTP/2.
- NX-API: `cli` = structured output, `cli_ascii` = raw text. On-box `clid()` returns JSON.

## Deployment and security

- VM = hypervisor + guest OS. Container = shared host kernel (namespaces, cgroups). Bare metal = hardware features, legacy apps.
- Clouds:
  - Private = dedicated, strict security.
  - Public = shared, pay per use.
  - Hybrid = **cloud bursting**.
  - Edge = low latency near the data.
- CI = merge often + automatic build (first phase) + tests. Continuous Delivery = manual approval to production. Continuous Deployment = automatic.
  - Artifact repository = stores and traces build outputs.
  - Jenkins: "Build Now".
  - Staging = closest to production.
- Dockerfile:
  - `FROM` comes first.
  - `RUN` = build time; `CMD` = default runtime command; `ENTRYPOINT` = executable.
  - `EXPOSE` = port; `VOLUME` = mount point; `COPY` / `ADD`; `WORKDIR`; `ENV`.
- Docker CLI: `docker run -p HOST:CONTAINER`; default tag `latest`.
- `unittest`: class inherits `unittest.TestCase`, methods named `test_*`, `assertEqual` / `assertTrue` / `assertRaises`, `unittest.main()`.
- Passwords: **hashed + salted**. Secrets: vault, environment variables, or an encrypted configuration file outside the code. Use TLS in transit.
- OWASP:
  - Injection = hostile data to an interpreter.
  - SQL injection: parameterised queries first; escaping is the last resort.
  - XSS = script in a page; escape output.
  - CSRF = forged request from a logged-in browser; anti-CSRF token.
- Reverse proxy = all responses look like one server. Firewall = allow only the needed ports. 502 from a load balancer = backend problem.
- Bash:
  - `>` overwrite, `>>` append, `|` pipe.
  - `export VAR=x`, `echo $VAR`.
  - `ls -l` / `ls -t`, `cp -r`, `mv`, `touch`, `mkdir -p`, `cd ~` / `cd /`.
  - `python3 -m venv env`, `pip freeze > requirements.txt`.
- DevOps: cross-functional teams instead of silos; automation instead of documentation; CALMS.

## Infrastructure automation

- Ansible:
  - **Agentless, SSH, YAML, Python modules**, push model.
  - Inventory = `hosts` file.
  - `apt` + `update_cache` = `apt-get update`; `service state: started / stopped`; `user`.
  - `ios_command` + `register` + `copy` = backup (`show run` = running configuration, `show conf` = startup configuration).
- Terraform: HCL, declarative, state file, `init` / `plan` / `apply`.
- Puppet and Chef: agent-based, Ruby.
- IaC: consistent from the same inputs, reusable, idempotent, immutable.
- pyATS:
  - Testbed YAML models devices, interfaces and links.
  - Genie = parse, learn, diff.
  - AEtest = test scripts. **EasyPy** = runs jobs. Unicon = connections.
- CML/VIRL = simulate networks.
- Unified diff:
  - `---` old file, `+++` new file.
  - `@@ -start,count +start,count @@` starts a hunk.
  - `-` removed line, `+` added line.
- Code review happens **before merge**. In a walkthrough, the author leads.
- Controller-level = central point of configuration; SDN separates the control plane.

## Networking

- MAC = 48 bits, OUI + vendor part; Layer 2. VLAN = a smaller broadcast domain. Trunk = 802.1Q tags; access port = one VLAN.
- Router joins broadcast domains and subnets. Default gateway = where packets go when there is no specific route.
- Masks:
  - /24 = 254 hosts, /25 = 126, /26 = 62, /27 = 30, /28 = 14, /29 = 6, /30 = 2.
  - A subnet must start on a multiple of its block size.
- Planes:
  - Management = SSH, SNMP, NETCONF, configuration.
  - Control = OSPF, BGP, STP, ARP.
  - Data = transit traffic, hardware forwarding.
- DHCP = DORA. DNS: A, AAAA, **CNAME** (alias), MX, PTR. NAT: static / dynamic / PAT. SNMP v3 = secure. NTP = time, stratum.
- ICMP messages:
  - "Administratively prohibited" = ACL.
  - "TTL exceeded" = routing loop.
- Symptoms:
  - Fails 1 of 2 times = load balancer.
  - Internal resource fails through a proxy = add `NO_PROXY`.
- Finding the router where packets are lost = **traceroute**.
