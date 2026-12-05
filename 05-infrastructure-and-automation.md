# Domain 5 – Infrastructure and Automation (20%)

## 5.1 Why model-driven programmability helps automation

- **Structured data** (XML or JSON defined by YANG) replaces screen-scraping CLI text. Machines can read and validate it.
- **Vendor-neutral** models (IETF, OpenConfig) mean one script can work across platforms.
- **Transactions**: NETCONF can lock, use a candidate datastore, validate, commit and roll back. All of a change applies, or none of it does.
- More **scalable, consistent and repeatable** provisioning, with fewer manual changes. Manual misconfiguration is the **#1 cause of outages**.
- Streaming **telemetry** replaces SNMP polling.
- A **read-only** automation solution only gathers data (audits, compliance checks, inventory). It makes no changes, so the risk is low.

## 5.2 Controller-level vs device-level management

| | Device-level | Controller-level (SDN) |
| --- | --- | --- |
| How | Configure each box: CLI, SSH, NETCONF, RESTCONF, SNMP | One **centralised controller** configures every device |
| Examples | IOS XE RESTCONF, NX-API, Ansible over SSH | Catalyst Center, ACI APIC, Meraki Dashboard, SD-WAN Manager |
| Strengths | Fine-grained control; no extra system needed | **Single point of configuration**, network-wide view, intent-based policy, scales well |
| Weaknesses | Does not scale; configuration drifts between devices | The controller is extra infrastructure and can be a single point of failure |

SDN separates the **control plane** (in the controller) from the **data plane** (in the devices).

- **Northbound API**: from applications to the controller (REST).
- **Southbound API**: from the controller to devices (NETCONF, OpenFlow, CLI, SNMP).

## 5.3 Network simulation and test tools

| Tool | Role |
| --- | --- |
| **Cisco Modeling Labs (CML)**, formerly VIRL | **Simulate and model networks** with real Cisco OS images (IOS XE, NX-OS, IOS XR, ASA). Has a REST API and the `virl2_client` Python library, so you can build labs in CI pipelines. In VIRL, **AutoNetkit** generated configurations from predefined variables built into the topology. |
| **pyATS** | Cisco's Python **test automation** framework, free from DevNet |
| **Genie** | pyATS library: **parsers** (show output to dict), `learn` (a snapshot of a feature), **`diff`** (compare two snapshots) |
| **AEtest** | pyATS test-script engine (`setup`, `test`, `cleanup` sections) |
| **EasyPy** | **Bundles and runs jobs**, and creates reports |
| **Unicon** | Connection library (SSH or Telnet to devices) |
| **Testbed file** (YAML) | Models **devices, interfaces and links** (topology), plus credentials and connections |
| Others | NSO NetSim (simulated devices), Robot Framework (keyword testing), Batfish (configuration analysis) |

```yaml
# pyATS testbed.yaml
testbed:
  name: lab
devices:
  csr1:
    os: iosxe
    type: router
    credentials: {default: {username: cisco, password: cisco}}
    connections: {cli: {protocol: ssh, ip: 10.0.0.1}}
topology:
  csr1:
    interfaces:
      GigabitEthernet1: {ipv4: 10.1.1.1/24, link: link-1, type: ethernet}
```

```python
from genie.testbed import load
tb = load("testbed.yaml")
dev = tb.devices["csr1"]
dev.connect()
out = dev.parse("show version")     # structured dict
```

CLI commands: `pyats run job job.py --testbed-file testbed.yaml`, `genie learn ospf --testbed-file tb.yaml`, `genie diff before after`.

## 5.4 CI/CD for infrastructure ("NetDevOps")

```text
Engineer edits config/IaC in Git -> Pull request + code review -> CI: lint (yamllint/ansible-lint),
build test lab (CML/Vagrant/Docker), run tests (pyATS) -> Merge -> CD: deploy with Ansible/Terraform/NSO
-> Post-checks (pyATS/Genie diff) -> rollback if failed
```

- Components:
  - **Source control**: Git, the single source of truth.
  - **CI server**: Jenkins, GitLab CI.
  - **Test environment**: CML, **Vagrant**, **Docker**.
  - **Configuration tools**: **Ansible**, Terraform, NSO.
  - **Testing**: pyATS.
  - Artifact repository.
- Benefits: fewer errors, **consistent** and repeatable changes, faster delivery, an audit trail, easy rollback, problems found before production.

## 5.5 Infrastructure as Code (IaC)

- Infrastructure is described in **files under version control**. The files **are** the documentation.
- Principles:
  - Environments are **built consistently from the same inputs**.
  - Complex systems are built from **reusable definitions**.
  - **Idempotent**: running it again changes nothing if the state is already correct.
  - **Immutable**: replace, do not patch by hand.
  - Easy to reproduce, disposable, self-documenting.
- **Declarative** ("what": describe the desired end state) vs **imperative** ("how": a list of steps).
  - Terraform, Puppet, Ansible modules and NSO are mostly declarative.
  - Shell scripts are imperative.
- **Push** (the server sends changes: Ansible) vs **pull** (agents fetch changes: Puppet, Chef).
- Terms:
  - **Orchestration**: managing the **lifecycle of whole workloads** across systems and reacting to changing conditions.
  - **Automation**: a single task done automatically.

## 5.6 Automation tools

| Tool | Agent? | Language | Model | Notes |
| --- | --- | --- | --- | --- |
| **Ansible** (Red Hat) | **Agentless**: connects over **SSH** (or NETCONF/HTTPS) | **YAML** playbooks; modules written in **Python** | Push, procedural playbooks of declarative modules | Inventory (`hosts` file), playbooks, roles, modules (`ios_config`, `apt`, …) |
| **Terraform** (HashiCorp) | Agentless (calls APIs) | **HCL** | Declarative, **state file** (`terraform.tfstate`) | Providers (ACI, Meraki, Intersight, IOS XE, AWS…). Workflow: `init`, `plan`, `apply`, `destroy`. Best for **provisioning**. |
| **Cisco NSO** | Agentless (NEDs) | **YANG** models + Python/Java/templates | Declarative, transactional | Multi-vendor **service orchestration**, CDB, rollback, RESTCONF/NETCONF northbound |
| Puppet | Agent-based (pull) | Puppet DSL (Ruby-based) | Declarative | Manifests and modules |
| Chef | Agent-based (pull) | **Ruby** | Imperative | Recipes and cookbooks |
| SaltStack | Agent (minion) or agentless (salt-ssh) | YAML | Push | Event-driven |

Ansible stands out because it is **agentless**, its **modules are written in Python**, and it uses **YAML**.

## 5.7 Python scripts that use Cisco APIs

Recognise the workflow from the URL and the loop:

| You see in the script | Workflow |
| --- | --- |
| `POST .../dna/system/api/v1/auth/token` + `resp.json()['Token']` | Get a Catalyst Center **authorisation token** |
| `GET .../network-device` + `for item in data['response']: print(item['hostname'], item['managementIpAddress'])` | **Loop through the device list and print the name and management IP of each** |
| `GET /api/v1/host` or `/client-health` | List hosts or clients (Catalyst Center) |
| `POST /api/aaaLogin.json` then `GET /api/class/fvTenant.json` | ACI: log in, then list tenants |
| `GET /api/class/fabricNode.json` | ACI: list switches |
| `GET /organizations` then `/organizations/{id}/networks` then `/networks/{id}/devices` | Meraki: list orgs, then networks, then devices |
| `GET /networks/{id}/clients` | Meraki: list clients |
| `requests.get(".../restconf/data/ietf-interfaces:interfaces", auth=(...), headers={"Accept":"application/yang-data+json"})` | RESTCONF: read interface configuration |
| `requests.put/patch(".../restconf/data/Cisco-IOS-XE-native:native/hostname", data=...)` | RESTCONF: change the hostname |

## 5.8 Reading an Ansible playbook

```yaml
---
- name: Configure web servers         # a PLAY
  hosts: webservers                   # group from the inventory (hosts) file
  become: yes                         # sudo
  gather_facts: yes
  vars:
    pkg: nginx
  tasks:
    - name: Install package           # package management
      apt:                            # or yum / dnf / package
        name: "{{ pkg }}"
        state: present                # present | absent | latest
        update_cache: yes             # = apt-get update first

    - name: Create user               # user management
      user:
        name: webadmin
        groups: www-data
        state: present                # absent = delete user

    - name: Push config               # basic service configuration
      template:                       # or copy
        src: nginx.conf.j2
        dest: /etc/nginx/nginx.conf
      notify: restart nginx

    - name: Start and enable service  # start/stop
      service:
        name: nginx
        state: started                # started | stopped | restarted | reloaded
        enabled: yes                  # start at boot

  handlers:
    - name: restart nginx
      service: {name: nginx, state: restarted}
```

Network device playbooks:

```yaml
- hosts: CISCO_ROUTER_01
  gather_facts: false
  connection: network_cli             # or local (old style with provider:)
  tasks:
    - name: Get running config
      ios_command:
        commands: show run            # "show conf" = STARTUP config
      register: config                # save the output to a variable
    - name: Save to file
      copy:
        content: "{{ config.stdout[0] }}"
        dest: "/etc/ansible/configs/{{ inventory_hostname }}.txt"
```

The playbook above **backs up the running configuration**. With `show conf` it would back up the **startup configuration**.

| Module | Purpose |
| --- | --- |
| `ios_command` | Run show or exec commands (read only) |
| `ios_config` | Push configuration lines (`lines:`, `parents:`) |
| `ios_facts` | Gather device facts |
| `ios_l2_interface` / `ios_vlan` | Configure access or trunk ports and VLANs |

Ansible files:

- `hosts` (inventory, INI or YAML format)
- `ansible.cfg`
- `group_vars/`, `host_vars/`
- `roles/`

Run with `ansible-playbook -i hosts site.yml`. Ad-hoc command: `ansible all -m ping`. `{{ var }}` is **Jinja2** templating.

## 5.9 Reading a Bash script

```bash
#!/bin/bash                          # shebang: run with bash
SOURCEFOLDER="/home/user/data"       # variable assignment: NO spaces around =
DESTINATION="/backup"
BACKUPTIME=$(date +%Y%m%d)           # command substitution

if [ ! -d "$DESTINATION" ]; then     # -d dir exists, -f file exists, -z empty string
  mkdir -p "$DESTINATION"
fi
tar -czf "$DESTINATION/backup-$BACKUPTIME.tar.gz" "$SOURCEFOLDER"

for FILE in $(ls $TARGET_DIR); do    # loop over files
  HASH=$(sha256sum "$TARGET_DIR/$FILE" | cut -d' ' -f1)
  mv "$TARGET_DIR/$FILE" "$TARGET_DIR/$HASH"   # rename each file to its SHA256
done

read ndir                            # wait for user input into $ndir
while [ -d "$ndir" ]; do cd "$ndir"; done      # cd while a directory with that name exists
mkdir "$ndir"                        # then create it

sudo apt-get install -y nginx        # app install
sudo useradd -m bob                  # user management (userdel, usermod, passwd)
echo "Exit code: $?"                 # $? = last exit code (0 = success); $1 = first argument; $# = number of args
```

## 5.10 Interpreting RESTCONF and NETCONF results

NETCONF reply:

```xml
<rpc-reply message-id="101" xmlns="urn:ietf:params:xml:ns:netconf:base:1.0">
  <data>                                   <!-- result of get / get-config -->
    <interfaces xmlns="urn:ietf:params:xml:ns:yang:ietf-interfaces">
      <interface>
        <name>GigabitEthernet1</name>
        <enabled>true</enabled>
      </interface>
    </interfaces>
  </data>
</rpc-reply>
<!-- edit-config success: <rpc-reply message-id="102"><ok/></rpc-reply>
     failure: <rpc-error> with error-type, error-tag, error-message -->
```

- The first node of the response is **`<rpc-reply>`**, and its `message-id` **equals the request's** (request 102 gives reply 102).

RESTCONF reply:

```json
{
  "ietf-interfaces:interface": {
    "name": "GigabitEthernet1",
    "description": "WAN",
    "type": "iana-if-type:ethernetCsmacd",
    "enabled": true
  }
}
```

- Top-level keys are written `module-name:node`.
- The status code shows the result: 200 data, 201 created, 204 changed with no body, 401 bad credentials, 404 no such resource, 400 bad payload.

## 5.11 Reading basic YANG models

Output of `pyang -f tree`:

```text
module: ietf-interfaces
  +--rw interfaces                    <- container
     +--rw interface* [name]          <- list (*), key = name
        +--rw name           string   <- leaf (the key)
        +--rw description?   string   <- ? = optional leaf
        +--rw enabled?       boolean
        +--ro oper-status    enumeration   <- ro = read-only state data
        +--rw ipv4-address*  inet:ipv4-address   <- leaf-list (*)
  +--rw logging
     +--rw monitor!                   <- ! = presence container (existence has meaning)
```

| Symbol | Meaning |
| --- | --- |
| `rw` | Configuration (read-write) |
| `ro` | State (read-only, `config false`) |
| `?` | Optional |
| `*` | List or leaf-list |
| `[key]` | List key |
| `!` | Presence container |

YANG source:

```yang
container interfaces {
  list interface {
    key "name";
    ordered-by user;            // or system (default): the two allowed values
    leaf name   { type string; }
    leaf mtu    { type uint16 { range "64..9000"; } }
    leaf duplex { type enumeration { enum half; enum full; } }
    leaf peer   { type union { type inet:ipv4-address; type inet:ipv6-address; } }
  }
}
```

- A **leaf holds one value and has zero children.** A union leaf is still **one** value, either IPv4 or IPv6.
- A module that `augment`s `/if:interfaces/if:interface` with Ethernet settings (duplex, speed, auto-negotiate) is about **interface management**.
- Matching XML or JSON must use the **exact leaf names**, values of the right type (`admin-status` is `up`, not `1`), and correct nesting (for example, `<statistics>` inside `<interface>`).

## 5.12 Reading a unified diff

```diff
--- fish.py   2020-01-02 09:41:02    <- ORIGINAL (old) file
+++ cat.py    2020-01-02 09:41:06    <- NEW file
@@ -160,11 +160,12 @@                <- hunk: old file from line 160, 11 lines; new file from line 160, 12 lines
     def single_request_timeout(self, value):   <- (space) = unchanged context
-        assert value is None or value > 0       <- only in OLD file
+        if value is not None and value <= 0:    <- only in NEW file
+            raise ValueError("must be positive")
         self._single_request_timeout = value
```

- To rebuild the **old file**, keep the context lines and the `-` lines. To rebuild the **new file**, keep the context lines and the `+` lines.
- A valid hunk header looks like `@@ -88,10 +88,6 @@`: line numbers and counts, never dates.
- Created with `diff -u old new` or `git diff`.

## 5.13 Code review

- **Benefits**: better **code quality**, **fewer defects**, knowledge sharing, consistent style, mentoring, early detection of security issues.
- **When**: **before merging** into the main branch, usually through a **pull request** (or merge request).
- Types:
  - **Walkthrough**: the **author leads** the reviewers through the code.
  - **Over-the-shoulder**: informal, at the author's desk.
  - **Email pass-around**.
  - **Pair programming**: continuous review.
  - **Tool-assisted**: GitHub or GitLab pull requests.
  - **Formal inspection**: roles, checklists, meetings.
- Good practice: small changes, checklists, automated linting and tests first, constructive comments.

## 5.14 Reading a sequence diagram with API calls

```text
 Script                 Catalyst Center              Device DB
   |  POST /auth/token (Basic) |                          |
   |-------------------------->|                          |
   |  200 {"Token": "abc"}     |                          |
   |<--------------------------|                          |
   |  GET /network-device      |                          |
   |  X-Auth-Token: abc        |   query                  |
   |-------------------------->|------------------------->|
   |  200 {"response":[...]}   |<-------------------------|
   |<--------------------------|                          |
```

- Vertical lines are **participants** (lifelines). Time runs **from top to bottom**.
- A solid arrow is a request (method + path). A dashed or returning arrow is the response (status code + body).
- Typical question: "Why did it fail?" Look for a **401** after a GET with no token or bad credentials, which means fixing authentication. A **404** means the path is wrong.

## Practice-bank patterns

| Question pattern | Pick this |
| --- | --- |
| NETCONF operations behind RESTCONF GET | `<get>`, `<get-config>` |
| Ansible `ios_l2_interface` + `ios_vlan` play | Gi0/1 trunk carries traffic from Gi0/2–0/5; Gi0/2 and 0/3 are access ports for VLAN 6 |
| YANG encodings | JSON, XML |
| Playbook with `show conf`, `register`, `copy` | Backs up the **startup** configuration |
| Playbook with `show run` | Backs up the **running** configuration |
| When code review happens | Before merging code |
| Advantage of network programmability | More scalable, repeatable provisioning |
| Bash `read ndir; while [ -d ]; cd; mkdir` | Waits for input, goes into nested directories with that name, then creates a new one |
| YANG advantages | Multi-platform vendor abstraction; reflects networking concepts |
| Start of a diff hunk | `@@ -88,10 +88,6 @@` |
| Symbol for the original file | `---` |
| VIRL purpose | Simulate and model networks |
| VIRL AutoNetkit | Sets predefined variables and builds them into the topology |
| Bash backup blanks | `BACKUPTIME`, `DESTINATION`, `SOURCEFOLDER` |
| Benefits of managing configuration through APIs | Scalability and consistency; fewer manual changes |
| Rename files to SHA256 blanks | `ls`, `$TARGET_DIR`, `mv` |
| YANG module augmenting `if:interface` | Interface management |
| Code review benefits | Better quality; fewer defects |
| Walkthrough review | The author leads the reviewer |
| Children of a YANG leaf | 0 |
| First node of a NETCONF response | `rpc-reply` |
| `ordered-by` values | system, user |
| Request `message-id` 102 gives reply ID | `"102"` |
| NETCONF data-modelling language | YANG |
| CI/CD tools for infrastructure (choose 3) | Ansible, Docker, Vagrant |
| SDN controller's main job | Central point of configuration |
| Ansible differentiators (choose 3) | Agentless; Python modules; YAML |
| Traditional vs SDN | SDN separates the control plane from the devices |
| pyATS testbed models | Devices, interfaces, links |
| pyATS bundles and runs jobs | EasyPy |
| apt `update_cache: yes` | Runs `apt-get update` first |
| IaC principles | Consistent provisioning from the same inputs; reusable definitions |
| RESTCONF 401 on GET | Add `-u cisco:cisco` |
| Immutable infrastructure | Maintained entirely in code, never changed by hand |
| Ansible user creates on the NMS | The `hosts` inventory file |
| Python NETCONF library | `ncclient` |
| Orchestration | Manages workload lifecycles and reacts dynamically to changes |
| Ansible connection protocol | SSH |

## Answer-key warnings

- **Q117 (YANG `union` leaf).** The key marks a JSON **list** `["10.1.1.1"]`. That is wrong: a **leaf holds a single value**, so the correct answer is **`{"IPPeer": "10.1.1.1"}`**. Only a `leaf-list` is encoded as a JSON array.
- **Q304 (read-only automation).** The options were garbled. Read-only automation **collects data, audits configurations and checks compliance**. It does not push changes. Pick the option about auditing configurations.
