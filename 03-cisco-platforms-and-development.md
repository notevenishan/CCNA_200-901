# Domain 3 – Cisco Platforms and Development (15%)

## Platforms at a glance

| Platform | What it does | API style | Authentication |
| --- | --- | --- | --- |
| **Meraki** | Cloud-managed network (wireless, switches, security appliances, cameras) | REST (JSON) Dashboard API v1 | API key: `Authorization: Bearer <key>` (old: `X-Cisco-Meraki-API-Key`) |
| **Catalyst Center** (DNA Center) | Enterprise campus controller; intent-based networking; SD-Access | REST Intent API (JSON) | Basic auth to `/auth/token`, then `X-Auth-Token` |
| **ACI** (APIC) | Data-centre SDN on **Nexus 9000**; policy-based | REST (XML or JSON) | `POST /api/aaaLogin.json`, then `APIC-cookie` token |
| **Catalyst SD-WAN** (vManage) | WAN overlay controller | REST (JSON) at `/dataservice/...` | `POST /j_security_check` (form login), then `JSESSIONID` cookie and XSRF token |
| **NSO** | Multi-vendor **service orchestration** | RESTCONF, NETCONF, JSON-RPC, CLI, Python and Java | Basic |
| **UCS Manager** | Embedded manager for UCS blade and rack servers | **XML** API | `aaaLogin`, then a **cookie** in every method |
| **UCS Director** | Multi-vendor, multi-cloud orchestration | REST (XML or JSON) | **API key** in a header (`X-Cloupia-Request-Key`) |
| **Intersight** | **SaaS** infrastructure management | REST (**JSON** only, OpenAPI) | API key ID plus secret key (signs each request) |
| **Webex** | Messaging, meetings, calling | REST (JSON) at `webexapis.com/v1` | `Authorization: Bearer <token>` |
| **Webex devices** | Room and desk video endpoints | **xAPI** | Local user (basic) or cloud token |
| **UCM** | On-premises call control | AXL (SOAP/XML), UDS (REST), Serviceability | Basic |
| **Finesse** | Contact-centre agent desktop | REST (XML) plus JavaScript library | Basic |
| **XDR** (SecureX) | Extended detection and response | REST (JSON) | OAuth 2 client credentials |
| **Firepower Management Center (FMC)** | Firewall management | REST (JSON) | Basic to `generatetoken`, then `X-auth-access-token` |
| **Secure Endpoint** (AMP) | Endpoint anti-malware (EDR) | REST (JSON) | Basic: `client_id:api_key` |
| **ISE** | Network access control (who gets on the network) | ERS REST (port 9060), MnT, pxGrid | Basic |
| **Secure Malware Analytics** (Threat Grid) | Sandbox for suspicious files | REST (JSON) | API key |
| **Secure Connect** | Cloud-managed SASE (Umbrella security plus Meraki SD-WAN, remote access) | REST | API key / OAuth |
| **Umbrella** | DNS-layer security | Enforcement, Investigate, Reporting and Management APIs | API key / token |

## 3.1 Using a Cisco SDK

An **SDK** wraps the REST API in Python classes and methods. It handles authentication, pagination, rate limits and retries for you.

| SDK (`pip install …`) | Platform |
| --- | --- |
| `meraki` | Meraki Dashboard |
| `dnacentersdk` (newer: `catalystcentersdk`) | Catalyst Center |
| **Cobra** (`acicobra`) / **ACI Toolkit** (`acitoolkit`) | ACI |
| `ucsmsdk` / `imcsdk` / `intersight` | UCS Manager / standalone C-series (IMC) / Intersight |
| `webexteamssdk` (newer: `webexpythonsdk`) | Webex |
| `ncclient` | Any NETCONF device |
| `pyats` / `genie` | Testing |

```python
# Meraki
import meraki
dashboard = meraki.DashboardAPI("API_KEY")
orgs = dashboard.organizations.getOrganizations()
devices = dashboard.organizations.getOrganizationDevices(orgs[0]["id"])
clients = dashboard.networks.getNetworkClients("N_123", timespan=86400)

# Catalyst Center
from dnacentersdk import api
dnac = api.DNACenterAPI(username="devnetuser", password="Cisco123!",
                        base_url="https://sandboxdnac.cisco.com", verify=False)
for d in dnac.devices.get_device_list().response:
    print(d.hostname)

# Webex
from webexteamssdk import WebexTeamsAPI
api = WebexTeamsAPI(access_token="TOKEN")   # or env var WEBEX_TEAMS_ACCESS_TOKEN
room = api.rooms.create("DevNet")
api.memberships.create(room.id, personEmail="bob@x.com")
api.messages.create(room.id, text="Hello")

# UCS Manager
from ucsmsdk.ucshandle import UcsHandle
handle = UcsHandle("10.1.2.254", "admin", "password", port=443, secure=True)
handle.login()
blades = handle.query_classid("computeBlade")
handle.logout()

# ACI Toolkit: create the tenant, create the child with the parent, push the parent
from acitoolkit.acitoolkit import Session, Tenant, AppProfile
session = Session(url, user, pwd); session.login()
tenant = Tenant("tutorial")
app = AppProfile("myapp", tenant)
resp = tenant.push_to_apic(session)
```

To read SDK documentation for a question: match the **positional arguments in order** and the **types** (`port=443` is an integer, not `"443"`; `secure=True` is a boolean).

## 3.2 Network management platforms

### Meraki

- Hierarchy: **Organization**, then **Network**, then **Device**. Base URL: `https://api.meraki.com/api/v1`.
- Key calls:
  - `GET /organizations`
  - `GET /organizations/{orgId}/networks`
  - `POST /organizations/{orgId}/networks` (body: `name`, `productTypes`/`type`, `tags`, `timeZone`)
  - `GET /organizations/{orgId}/devices` (device list)
  - `GET /networks/{networkId}/clients?timespan=...` (clients; maximum 31 days; 432000 seconds is 5 days)
- Other Meraki APIs:
  - **Dashboard API**: configure and provision devices.
  - **Webhook API**: real-time alerts.
  - **Scanning API**: location of Wi-Fi and Bluetooth clients.
  - **Captive Portal (Splash) API**: build a custom captive portal.
  - **MV Sense**: camera analytics.

### Cisco Catalyst Center (DNA Center)

- API directions:
  - **Intent API**: **northbound** REST, what you call from scripts.
  - **Integration API**: westbound, connects to ITSM tools such as ServiceNow.
  - **Multivendor SDK**: **southbound**, manages third-party devices.
  - **Events and Notifications**: eastbound webhooks.
- Authentication: `POST /dna/system/api/v1/auth/token` with Basic auth returns `{"Token": "..."}`. Send it as the `X-Auth-Token` header. It lasts 60 minutes.
- Key calls:
  - `GET /dna/intent/api/v1/network-device` (device list: `hostname`, `managementIpAddress`, …)
  - `GET /dna/intent/api/v1/client-health`, `/client-detail?macAddress=` (clients)
  - Legacy `GET /api/v1/host` (hosts)
- Path trace, in order:
  1. Get the token.
  2. `GET /network-device` to find the source and destination IPs.
  3. `POST /flow-analysis`.
  4. `GET /flow-analysis/{flowAnalysisId}`.
- Long operations return **202** with a `taskId`. Poll `/task/{taskId}` for the result.
- **APIC-EM** (the older product): `POST /api/v1/ticket` with a username and password returns a `serviceTicket`, sent as the `X-Auth-Token` header.
- SD-Access: Catalyst Center is the controller and ISE handles policy. The **underlay** is built from **routers, switches and WLCs**.

### ACI (Application Centric Infrastructure)

- **APIC** is the controller. The fabric is **Nexus 9000** switches in a spine-leaf design.
- Everything is an object in the **Management Information Tree (MIT)**:
  - Tenant, then VRF (Context), Bridge Domain and Subnet.
  - Tenant, then Application Profile, then **EPG** (endpoint group).
  - **Contracts** define which EPGs may talk to each other.
- Authentication: `POST https://apic/api/aaaLogin.json` with body `{"aaaUser":{"attributes":{"name":"admin","pwd":"..."}}}` returns a token used as the `APIC-cookie`.
- Queries:
  - `GET /api/class/fabricNode.json` (all switches, the device list)
  - `GET /api/class/fvTenant.json` (all tenants)
  - `GET /api/mo/uni/tn-Prod.json` (one managed object by its distinguished name)
- **Cobra** is the full SDK and covers every object. **ACI Toolkit** is simplified and covers common objects. **Arya** converts APIC XML or JSON into Cobra code.

### Catalyst SD-WAN (Viptela)

| Component | Plane | Old name |
| --- | --- | --- |
| SD-WAN **Manager** | Management (GUI and API) | vManage |
| SD-WAN **Controller** | Control (OMP routing) | vSmart |
| SD-WAN **Validator** | Orchestration and authentication (helps edge devices join) | vBond |
| **WAN Edge** | Data plane | vEdge / cEdge |

- Authentication:
  1. `POST /j_security_check` with form fields `j_username` and `j_password`. This sets the `JSESSIONID` cookie.
  2. `GET /dataservice/client/token` returns a token you send as `X-XSRF-TOKEN` on POST, PUT and DELETE.
- Device list: `GET /dataservice/device`.

### NSO (Network Services Orchestrator)

- Orchestrates **services across many vendors**. Services are modelled in **YANG**; logic is written in Python, Java or templates.
- **NEDs** (Network Element Drivers) translate to each device (CLI, NETCONF, SNMP).
- **CDB** is the configuration database, a copy of every device's configuration.
- **FASTMAP** computes the minimum diff to apply, so changes can be rolled back.
- Northbound interfaces: RESTCONF, NETCONF, JSON-RPC, CLI, Web UI.
- Device list: `GET /restconf/data/tailf-ncs:devices/device`.

## 3.3 Compute management: UCS and Intersight

| | UCS Manager | UCS Director | Intersight |
| --- | --- | --- | --- |
| What | **Embedded** in the Fabric Interconnects; manages one UCS domain (server, fabric and storage provisioning) | **Multi-cloud automation and orchestration** for Cisco and third-party gear | **SaaS** (cloud) management from anywhere; many sites |
| API | **XML** API (everything is an object) | REST, XML or JSON | REST, **JSON** (OpenAPI) |
| Authentication | `aaaLogin` returns a **cookie**, included in every method | **API key** in the HTTP header | API key ID plus secret key (signed requests) |
| Tools | `ucsmsdk`, PowerTool (PowerShell), Ansible | REST | `intersight` SDK, PowerShell, Ansible, **Terraform** |

Service profiles in UCS Manager hold a server's identity (MAC addresses, WWNs, BIOS settings) and can move to new hardware.

## 3.4 Collaboration platforms

### Webex (messaging)

- Base URL: `https://webexapis.com/v1` (old: `https://api.ciscospark.com/v1`). Header: `Authorization: Bearer <token>`.
- Token types:
  - **Personal access token**: lasts 12 hours, for testing.
  - **Bot** token: does not expire.
  - **Integration**: OAuth, acts on behalf of a user.
  - **Guest issuer**.

| Resource | Calls |
| --- | --- |
| `/rooms` (spaces) | `GET` list, `POST {"title": ...}` create, `DELETE /rooms/{id}` |
| `/memberships` (participants) | `POST {"roomId", "personEmail"}` add, `GET ?roomId=` list, `DELETE /memberships/{id}` remove |
| `/messages` | `POST {"roomId" or "toPersonEmail", "text" or "markdown"}` send; `GET ?roomId=` (roomId is **required**) |
| `/people` | `GET /people/me`, `GET /people?email=user@x.com` (user details) |
| `/teams`, `/webhooks` | `POST /webhooks` creates a webhook |

**Bots** can take part in 1:1 and group spaces. In a group space a bot only receives messages where it is **@mentioned**.

### Webex devices (RoomOS)

- **xAPI** has four parts: Commands (`xCommand`), Configurations (`xConfiguration`), Status (`xStatus`) and Events (`xEvent`).
- You can reach it over **SSH, Telnet, HTTP/HTTPS (XML or JSON), WebSocket, or serial RS-232**.
- **Macros** written in **JavaScript** run on the device to customise it.

### Cisco Unified Communications Manager (UCM / CUCM)

| Interface | Use |
| --- | --- |
| **AXL** (Administrative XML) | **SOAP/XML** provisioning: add, update, get and remove phones, users, lines and **voicemail ports** |
| **UDS** (User Data Services) | **REST**, end-user data: directory search, user settings, devices |
| Serviceability (SOAP) | Real-time device status, performance counters, call detail records |
| CTI / JTAPI / TAPI | Call control from applications |

### Finesse (contact-centre agent desktop)

- APIs: **REST APIs** (XML), a **JavaScript library**, and gadgets (built with OpenSocial).
- Objects:
  - **User**: agent, supervisor or administrator.
  - **Dialog**: a call and its participants.
  - **Queue**: a skill group.
  - **Team**: a group of users.
  - **SystemInfo**: current state of the system.
  - **ClientLogs**: send client-side logs to the server.
  - **Media**: the user's state in a non-voice media domain.

## 3.5 Security platforms

| Platform | What it does | API notes |
| --- | --- | --- |
| **XDR** | Brings together telemetry from Cisco and third-party tools; detects, investigates and responds; automation workflows | OAuth client credentials; Inspect, Enrich and Response APIs |
| **Firepower / Secure Firewall** (FMC, FTD, FDM) | Next-generation firewall and IPS | `POST /api/fmc_platform/v1/auth/generatetoken` returns the `X-auth-access-token` and `X-auth-refresh-token` headers and `DOMAIN_UUID`. **FMC API Explorer** gives sample code in **Python and Perl**. |
| **Secure Connect** | Turnkey SASE: secure internet access, secure private access and remote access | Provisioning and reporting APIs |
| **Secure Endpoint** (AMP) | Endpoint anti-malware: list computers and events, find **vulnerable software**, **isolate** hosts | `https://api.amp.cisco.com/v1/...`, `auth=(client_id, api_key)` |
| **ISE** | **Access control** (802.1X, MAB), **guest access**, posture, profiling, BYOD | ERS API (port **9060**, Basic, CRUD on endpoints and guest users), MnT API, **pxGrid** (shares context with other tools) |
| **Secure Malware Analytics** (Threat Grid) | Detonates files or URLs in a **sandbox**, then returns threat score and indicators | Submit samples and retrieve reports with an API key |
| **Umbrella** | DNS security | **Enforcement** (send events to block), **Investigate** (domain intelligence), **Reporting**, **Management** |

**ISE node types:**

- **PAN**: Policy Administration Node (administration).
- **MnT**: Monitoring and Troubleshooting.
- **PSN**: **Policy Service Node**. Provides network access, posture, guest access, client provisioning and profiling.
- **pxGrid**: Platform Exchange Grid (context sharing).

## 3.6 Device-level APIs: IOS XE and NX-OS

### IOS XE

| Interface | Transport and port | Enable with |
| --- | --- | --- |
| **NETCONF** | SSH, TCP **830** | `netconf-yang` |
| **RESTCONF** | HTTPS **443** | `ip http secure-server` + `restconf` |
| **gNMI** (gRPC) | **HTTP/2**, default 9339 | `gnmi-yang` |
| Model-driven telemetry | Streaming: dial-in (gNMI or NETCONF subscribe) or dial-out (gRPC to a collector) | `telemetry ietf subscription` |
| **Guest Shell** | A Linux container on the device that runs Python | `guestshell enable` |
| Others | EEM (event-triggered scripts), ZTP / PnP (zero-touch provisioning), SNMP | |

Telemetry ("dynamic interfaces") **pushes** data periodically or on change, instead of polling with SNMP. A typical collector stack is Telegraf, InfluxDB and Grafana.

### NX-OS

- **NX-API CLI**: sends CLI commands over **HTTP or HTTPS**. Message formats: `json-rpc`, `json`, `xml`.
  - Command type `cli` returns **structured data** (JSON or XML).
  - `cli_ascii` returns **raw ASCII text**.
  - `cli_array` returns an array.
- **NX-API REST**: the object model (DME), similar in style to ACI.
- **NETCONF, RESTCONF and gNMI** using **native and OpenConfig YANG models**.
- **On-box Python** (`from cli import *`):
  - `cli("cmd")` returns a string.
  - `clid("show ...")` returns **JSON**.
  - `clip("cmd")` prints the output.
  - Commands are separated by `" ; "`.
- Bash shell and Guest Shell. Enable the API with `feature nxapi`.

## 3.7 DevNet resources

| Need | Resource |
| --- | --- |
| Test code against **live or real infrastructure** without owning it | **Sandbox** (always-on or reservable labs) |
| **Ready-made code and repositories** to jumpstart a project, or find a Python library for a product | **Code Exchange** |
| Ready-made automation workflows and use cases | Automation Exchange |
| Learn **hands-on** (step-by-step tutorials) | **Learning Labs** (grouped into Learning Tracks) |
| Meaning of an endpoint, field or **response code** | **API documentation** |
| Ask questions | **Community forums**, or DevNet **Support** (open a case or ticket) |
| Share solutions and toolkits with the community | **Exchanges** (Code Exchange, Automation Exchange, Ecosystem Exchange) |

TAC support and Bitbucket are **not** DevNet resources.

## 3.8 Model-driven programmability: YANG, NETCONF, RESTCONF

```text
         YANG (data model: what can be configured)
           |
  NETCONF (SSH 830, XML)  |  RESTCONF (HTTPS 443, XML or JSON)  |  gNMI (gRPC HTTP/2, Protobuf/JSON)
           |
       Device datastores: running / candidate / startup
```

### YANG (RFC 7950)

| Statement | Meaning |
| --- | --- |
| `module` | Top-level unit, with a `namespace` and `prefix` |
| `container` | Groups nodes; has **no value** of its own |
| `list` | Repeated entries, identified by a `key` |
| `leaf` | A **single value**, with **no children** (0 child nodes) |
| `leaf-list` | An array of values |
| `grouping` / `uses` | A reusable block |
| `typedef` | A custom type |
| `augment` | Adds nodes to another module's tree |
| `choice` / `case` | Only one branch can exist |
| `config false` | Read-only operational state (`ro`) |

Model types: **native** (Cisco-IOS-XE-native), **IETF** (ietf-interfaces) and **OpenConfig**. Benefits: **vendor-neutral** abstraction across platforms, designed around **networking concepts**, and machine-readable.

### NETCONF (RFC 6241)

The protocol has four layers:

| Layer | Contents |
| --- | --- |
| Content | Configuration and state data (YANG) |
| Operations | `<get>`, `<get-config>`, `<edit-config>`, … |
| Messages | `<rpc>` and `<rpc-reply>` (same `message-id`) |
| Transport | SSH, port 830 |

- The session starts with a `<hello>` exchange of **capabilities**.
- A reply is `<rpc-reply message-id="102">`, with the same ID as the request. It contains `<data>`, `<ok/>` or `<rpc-error>`.

| Operation | Purpose |
| --- | --- |
| `<get>` | Running configuration **plus** operational state |
| `<get-config>` | Configuration only, from a datastore |
| `<edit-config>` | Change configuration (`operation=` merge, replace, create, delete, remove) |
| `<copy-config>` / `<delete-config>` | Copy or delete a whole datastore |
| `<lock>` / `<unlock>` | Lock a datastore |
| `<commit>` / `<validate>` | Apply or validate the **candidate** datastore |
| `<close-session>` / `<kill-session>` | End a session |

```python
from ncclient import manager
with manager.connect(host="10.0.0.1", port=830, username="cisco",
                     password="cisco", hostkey_verify=False) as m:
    reply = m.get_config(source="running", filter=("subtree", "<native/>"))
    m.edit_config(target="running", config=config_xml)
```

### RESTCONF (RFC 8040)

- URL: `https://<device>/restconf/data/<module>:<container>/<node>`.
  - Example: `/restconf/data/ietf-interfaces:interfaces/interface=GigabitEthernet1`
  - Example: `/restconf/data/Cisco-IOS-XE-native:native/hostname`
- Operations (RPCs) live under `/restconf/operations/`.
- MIME types: `application/yang-data+json` or `application/yang-data+xml`.
  - Use the `Accept` header for GET.
  - Use **`Content-Type` as well** for PUT, PATCH and POST.
- A RESTCONF client must support **both XML and JSON**. On IOS XE, the default is **XML**.
- Authentication: **Basic** (`-u cisco:cisco`). A 401 means the credentials are missing or wrong.

| RESTCONF | NETCONF equivalent | Success code |
| --- | --- | --- |
| GET | `<get>`, `<get-config>` | 200 |
| POST | `<edit-config>` create (also used to invoke an operation) | 201 |
| PUT | create or replace | 201 / 204 |
| PATCH | merge (update, or create if missing) | **204** |
| DELETE | delete | 204 |

## 3.9 Common coding tasks

| Task | Calls |
| --- | --- |
| Device list, Meraki | `GET /organizations/{orgId}/devices` |
| Device list, Catalyst Center | `GET /dna/intent/api/v1/network-device` + `X-Auth-Token` |
| Device list, ACI | `GET /api/class/fabricNode.json` + APIC cookie |
| Device list, SD-WAN | `GET /dataservice/device` + `JSESSIONID` |
| Device list, NSO | `GET /restconf/data/tailf-ncs:devices/device` |
| Webex: create a space, add a person, post a message | `POST /rooms`, then `POST /memberships`, then `POST /messages` |
| Clients or hosts, Meraki | `GET /networks/{networkId}/clients` (or `/devices/{serial}/clients`) |
| Clients or hosts, Catalyst Center | `GET /dna/intent/api/v1/client-health`, `/client-detail`, or legacy `/api/v1/host` |

## Practice-bank patterns

| Question pattern | Pick this |
| --- | --- |
| Catalyst Center (DNAC) auth function returns… | An authorisation token |
| Controller-level management product | Cisco DNA Center (Catalyst Center) |
| Catalyst Center northbound API | Intent API |
| API to get voicemail-port data | Cisco Unified Communications Manager |
| Live lab for building with Cisco APIs | DevNet Sandbox |
| Test code against live infrastructure | Sandbox |
| Ready-to-use code repositories / Python library for a product | Code Exchange |
| Unfamiliar response code | API documentation |
| Learn by doing (kinesthetic) | Learning Labs |
| Two DevNet resources | Sandbox, API documentation |
| Where the community shares solutions | Exchanges |
| Getting help (choose 2) | Log a ticket; post to a community forum |
| Transport drag-and-drop | gRPC = HTTP/2; NETCONF = SSH; RESTCONF = HTTP and HTTPS |
| IOS XE model-driven protocol | gNMI |
| NX-OS YANG | Configure the device with native and OpenConfig models |
| RESTCONF PATCH returns 204 | Updated the value, or created it if not present |
| RESTCONF create or invoke an operation | POST |
| RESTCONF on IOS XE: authentication | Basic authentication |
| RESTCONF 401 on CSR1000v | Check the authentication credentials |
| RESTCONF default encoding on IOS XE | XML |
| Two encodings a RESTCONF client must support | JSON, XML |
| NSO service-intent language | YANG |
| SDK that works with ACI | Cobra |
| ACI is SDN on which hardware | Nexus 9000 |
| ACI Toolkit order | `tenant = Tenant(...)`, `app = AppProfile('myapp', tenant)`, `tenant.push_to_apic(session)` |
| Create a Webex webhook | `POST https://api.ciscospark.com/v1/webhooks` |
| Send a Webex message | POST |
| Webex 401: fix the header | `{'Authorization': 'Bearer YOUR_TOKEN'}` |
| Webex file upload error | Add the Authorization header with the access token |
| Webex user details | Use the registered email address |
| Webex bot capability | Can take part in 1:1 and group spaces |
| Webex xAPI macro language | JavaScript |
| xAPI access (from the options) | HTTP XML, JSON (also SSH, serial) |
| Meraki use cases | Custom captive portal; configure devices through the Dashboard API |
| Meraki provisioning plus real-time notifications | Dashboard API, Webhook API |
| Meraki script blanks | `post`/`get`, `base_url`, `organizations`/`networks`, `api_key`, `application/json`, `data`/`params`, `timespan` |
| Catalyst Center script blanks | `"GET"`, `headers`, `payload` |
| Path trace order | auth token, then `GET network-device`, then `POST flow-analysis`, then `GET flow-analysis/{id}` |
| NX-OS `clid()` script | Configures Loopback 5; prints only interfaces that are up |
| NX-API `cli` vs `cli_ascii` | Structured data vs raw ASCII text |
| UCS Manager / Director / Intersight | Embedded provisioning / multi-cloud orchestration / SaaS management |
| UCS API truths | UCS Director: XML or JSON with an API key header. UCS Manager: XML with a cookie. |
| List of vulnerable software on endpoints | Advanced Malware Protection (Secure Endpoint) |
| AMP basic auth | `auth=(amp_client_id, amp_api_key)` |
| ISE primary functions | Access control, guest access management |
| ISE node for access, posture, guest and profiling | Policy Service Node |
| FMC API Explorer sample-code languages | Python, Perl |
| Finesse APIs | REST APIs, JavaScript library |
| SD-Access underlay (choose 3) | Routers, switches, wireless LAN controllers |
| Catalyst Center 401 on device list | Send the authentication header with a valid token |

## Answer-key warnings

- **UcsHandle code (Q60, Q73, Q129).** The marked option uses `import ucsmsdk.ucshandle.UcsHandle`, which is **invalid Python**: you cannot `import` a class directly, and `UcsHandle` would be undefined. The correct snippet is
  `from ucsmsdk.ucshandle import UcsHandle` followed by `UcsHandle(ip="10.1.2.254", username="admin", password="password", port=443, secure=True)`. The port is an integer and `secure` is a boolean. On the real exam, pick this one.
- **RESTCONF quoting (Q6).** In a shell, `-u 'cisco:cisco'` and `-u cisco:cisco` do the same thing. What the question tests is that **a 401 means a credentials problem**.
