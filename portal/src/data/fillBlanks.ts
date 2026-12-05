export interface FillBlank {
  id: string;
  domain: number;
  sectionId: string;
  title: string;
  prompt: string;
  lang: string;
  /** Code with `[[n]]` placeholders; n indexes `answers`. */
  template: string;
  answers: string[];
  distractors: string[];
  explain: string;
  errata?: string;
}

export const fillBlanks: FillBlank[] = [
  {
    id: "fb-requests-get",
    domain: 2,
    sectionId: "d2-2-9",
    title: "Python requests: GET with headers and query string",
    prompt: "Complete the script that lists switches from Catalyst Center and prints each hostname only when the call succeeds.",
    lang: "python",
    template: `import requests

headers = {"X-Auth-Token": token, "Accept": "application/json"}
r = requests.[[0]]("https://sandboxdnac.cisco.com/dna/intent/api/v1/network-device",
                 [[1]]=headers, [[2]]={"family": "Switches and Hubs"}, [[3]]=False)

if r.[[4]] == requests.codes.ok:
    for dev in r.[[5]]()["response"]:
        print(dev["hostname"], dev["managementIpAddress"])`,
    answers: ["get", "headers", "params", "verify", "status_code", "json"],
    distractors: ["post", "data", "auth", "status", "text", "code"],
    explain: "`params=` builds the query string, `verify=False` skips the certificate check, `r.status_code` holds the code and `r.json()` parses the body into a dict.",
  },
  {
    id: "fb-dnac-token",
    domain: 3,
    sectionId: "d3-3-2",
    title: "Catalyst Center: get a token, then use it",
    prompt: "Catalyst Center uses a custom token: log in with Basic auth once, then send the token on every call.",
    lang: "python",
    template: `from requests.auth import [[0]]

url = "https://sandboxdnac.cisco.com/dna/system/api/v1/auth/token"
resp = requests.[[1]](url, auth=HTTPBasicAuth(USER, PASSWORD), verify=False)
token = resp.json()["[[2]]"]

headers = {"[[3]]": token, "Accept": "application/json"}`,
    answers: ["HTTPBasicAuth", "post", "Token", "X-Auth-Token"],
    distractors: ["OAuth2", "get", "serviceTicket", "Authorization", "X-Cisco-Meraki-API-Key"],
    explain: "`POST /dna/system/api/v1/auth/token` with Basic auth returns `{\"Token\": \"...\"}`. You send it in the `X-Auth-Token` header, and it lasts 60 minutes.",
  },
  {
    id: "fb-curl-oauth",
    domain: 2,
    sectionId: "d2-2-1",
    title: "cURL: retrieve JSON using OAuth",
    prompt: "Complete the cURL command that reads a resource in JSON format with an OAuth bearer token.",
    lang: "bash",
    template: `curl -X [[0]] "https://api.example.com/v1/things" \\
     -H "[[1]]: application/json" \\
     -H "[[2]]: Bearer $TOKEN"`,
    answers: ["GET", "Accept", "Authorization"],
    distractors: ["POST", "Content-Type", "Authentication", "X-Auth-Token"],
    explain: "Reading is GET. `Accept` names the format you want back, while `Content-Type` describes a body you send. The header is `Authorization`, never `Authentication`.",
  },
  {
    id: "fb-curl-flags",
    domain: 2,
    sectionId: "d2-2-1",
    title: "cURL flags",
    prompt: "Match each comment to the cURL flag.",
    lang: "text",
    template: `method                       ->  curl [[0]] POST https://api.example.com/v1/messages
add a header                 ->  [[1]] "Content-Type: application/json"
request body                 ->  [[2]] '{"roomId": "Y2lz...", "text": "hello"}'
Basic auth                   ->  [[3]] devnet:Cisco123
include response headers     ->  [[4]]
skip TLS certificate check   ->  [[5]]`,
    answers: ["-X", "-H", "-d", "-u", "-i", "-k"],
    distractors: ["-p", "-o", "-L", "-s"],
    explain: "`-X` method, `-H` header, `-d` data, `-u user:pass` Basic auth, `-i` include response headers, `-k`/`--insecure` skip certificate verification.",
  },
  {
    id: "fb-restconf-get",
    domain: 3,
    sectionId: "d3-3-8",
    title: "RESTCONF GET of the IOS XE hostname",
    prompt: "Complete the RESTCONF request that returns the device hostname as JSON.",
    lang: "bash",
    template: `curl -k -X GET \\
  "https://10.0.0.1/[[0]]/data/[[1]]:native/hostname" \\
  -H "[[2]]: application/[[3]]" \\
  [[4]] cisco:cisco`,
    answers: ["restconf", "Cisco-IOS-XE-native", "Accept", "yang-data+json", "-u"],
    distractors: ["netconf", "ietf-interfaces", "Content-Type", "json+yang", "-d"],
    explain: "RESTCONF URLs are `/restconf/data/<module>:<container>/...`. GET only needs `Accept: application/yang-data+json`. IOS XE RESTCONF uses Basic auth (`-u`), and a 401 means the credentials are missing or wrong.",
  },
  {
    id: "fb-restconf-patch",
    domain: 3,
    sectionId: "d3-3-8",
    title: "RESTCONF PATCH (merge) and its success code",
    prompt: "Set the logging monitor severity. Fill in the method, the headers and the success code.",
    lang: "bash",
    template: `curl -k -X [[0]] "https://10.0.0.1/restconf/data/Cisco-IOS-XE-native:native" \\
  -H "Accept: application/yang-data+json" \\
  -H "[[1]]: application/yang-data+json" \\
  -H "[[2]]: Basic ZGV2ZWxvcGVyOkMxc2NvMTIzNDU=" \\
  -d '{"Cisco-IOS-XE-native:native": {"logging": {"monitor": {"severity": "alerts"}}}}'

# merge succeeded (updated, or created if missing)  ->  HTTP [[3]] No Content`,
    answers: ["PATCH", "Content-Type", "Authorization", "204"],
    distractors: ["GET", "Authentication", "201", "200", "X-Auth-Token"],
    explain: "PATCH maps to a NETCONF merge. When you send a body you need `Content-Type` too. On success it returns 204 No Content, not 200.",
  },
  {
    id: "fb-webex-header",
    domain: 2,
    sectionId: "d2-2-5",
    title: "Webex: fix the 401",
    prompt: "This Webex call returned 401. Rebuild the header correctly and send a message to a space.",
    lang: "python",
    template: `headers = {
    "[[0]]": "[[1]] YOUR_TOKEN",
    "Content-Type": "application/json",
}
r = requests.[[2]]("https://webexapis.com/v1/[[3]]",
                  headers=headers, json={"roomId": room_id, "text": "Build failed"})`,
    answers: ["Authorization", "Bearer", "post", "messages"],
    distractors: ["Authentication", "Authorization Bearer", "Basic", "get", "rooms"],
    explain: "The fix is `{'Authorization': 'Bearer YOUR_TOKEN'}`. Sending a message is `POST /v1/messages`, and `/rooms` is where spaces are managed.",
  },
  {
    id: "fb-basic-auth",
    domain: 2,
    sectionId: "d2-2-7",
    title: "Basic authentication placement",
    prompt: "The credentials devnet:Cisco123 must be sent with Basic authentication.",
    lang: "python",
    template: `import base64
creds = base64.b64encode(b"devnet:Cisco123").decode()

[[0]] = {"Authorization": "[[1]] " + creds, "Content-Type": "application/json"}
r = requests.get(url, headers=headers)`,
    answers: ["headers", "Basic"],
    distractors: ["payload", "data", "Bearer", "Token"],
    explain: "Credentials always go in the headers, never in the payload. `Basic base64(user:password)` is encoding, not encryption, so always use HTTPS.",
  },
  {
    id: "fb-sdwan-auth",
    domain: 3,
    sectionId: "d3-3-2",
    title: "Catalyst SD-WAN Manager login",
    prompt: "Log in to SD-WAN Manager (vManage), fetch the XSRF token and list devices.",
    lang: "python",
    template: `s = requests.Session()
s.post("https://vmanage/[[0]]",
       data={"[[1]]": "admin", "[[2]]": "secret"}, verify=False)   # sets the JSESSIONID cookie

xsrf = s.get("https://vmanage/dataservice/client/token", verify=False).text
s.headers["[[3]]"] = xsrf                                         # needed for POST/PUT/DELETE

devices = s.get("https://vmanage/[[4]]", verify=False).json()`,
    answers: ["j_security_check", "j_username", "j_password", "X-XSRF-TOKEN", "dataservice/device"],
    distractors: ["api/aaaLogin.json", "username", "password", "X-Auth-Token", "api/v1/network-device"],
    explain: "SD-WAN uses a form login at `/j_security_check` that sets `JSESSIONID`, then sends `X-XSRF-TOKEN` on changes. The device list is `GET /dataservice/device`.",
  },
  {
    id: "fb-aci-login",
    domain: 3,
    sectionId: "d3-3-2",
    title: "ACI APIC: log in and list switches",
    prompt: "Authenticate to the APIC and get every fabric switch.",
    lang: "python",
    template: `url = "https://apic/api/[[0]].json"
body = {"[[1]]": {"attributes": {"name": "admin", "pwd": "secret"}}}
r = requests.post(url, json=body, verify=False)
token = r.json()["imdata"][0]["aaaLogin"]["attributes"]["token"]

cookies = {"[[2]]": token}
# list all switches in the fabric
nodes = requests.get("https://apic/api/class/[[3]].json", cookies=cookies, verify=False)`,
    answers: ["aaaLogin", "aaaUser", "APIC-cookie", "fabricNode"],
    distractors: ["login", "user", "X-Auth-Token", "JSESSIONID", "fvTenant"],
    explain: "`POST /api/aaaLogin.json` with an `aaaUser` body returns a token used as the `APIC-cookie`. `fabricNode` gives the switches and `fvTenant` gives the tenants.",
  },
  {
    id: "fb-webex-webhook",
    domain: 2,
    sectionId: "d2-2-2",
    title: "Webex: register a webhook",
    prompt: "Create a webhook that fires whenever a new message is created.",
    lang: "python",
    template: `requests.[[0]]("https://webexapis.com/v1/[[1]]", headers=headers, json={
    "name": "deploy-alerts",
    "[[2]]": "https://bot.example.com/hook",   # your registered, reachable URL
    "resource": "messages",
    "event": "[[3]]",
})`,
    answers: ["post", "webhooks", "targetUrl", "created"],
    distractors: ["get", "put", "hooks", "callbackUrl", "new"],
    explain: "`POST /v1/webhooks` with `name`, `targetUrl`, `resource` and `event`. After that the provider POSTs events to your URL, which must be running and reachable (watch out for NAT).",
  },
  {
    id: "fb-ncclient",
    domain: 3,
    sectionId: "d3-3-8",
    title: "ncclient: read the running configuration",
    prompt: "Connect over NETCONF and read configuration only (no state data) from the running datastore.",
    lang: "python",
    template: `from ncclient import [[0]]

with manager.connect(host="10.0.0.1", port=[[1]], username="cisco",
                     password="cisco", [[2]]=False) as m:
    reply = m.[[3]](source="[[4]]", filter=("subtree", "<native/>"))`,
    answers: ["manager", "830", "hostkey_verify", "get_config", "running"],
    distractors: ["netconf", "22", "443", "verify", "get", "candidate"],
    explain: "NETCONF runs over SSH on TCP 830. `get_config` returns configuration only, while `get` returns configuration plus operational state.",
  },
  {
    id: "fb-meraki-sdk",
    domain: 3,
    sectionId: "d3-3-1",
    title: "Meraki Python SDK",
    prompt: "Use the Meraki SDK to list organisation devices and the last day of network clients.",
    lang: "python",
    template: `import [[0]]

dashboard = meraki.[[1]]("API_KEY")
orgs = dashboard.organizations.getOrganizations()
devices = dashboard.organizations.[[2]](orgs[0]["id"])
clients = dashboard.networks.getNetworkClients("N_123", [[3]]=86400)`,
    answers: ["meraki", "DashboardAPI", "getOrganizationDevices", "timespan"],
    distractors: ["merakisdk", "MerakiClient", "getDevices", "perPage"],
    explain: "Meraki's hierarchy is Organization, then Network, then Device. `timespan` is in seconds (86400 is one day, up to 31 days).",
  },
  {
    id: "fb-ucshandle",
    domain: 3,
    sectionId: "d3-3-1",
    title: "UCS Manager SDK: create a handle",
    prompt: "Build a valid `UcsHandle` from the SDK signature `UcsHandle(ip, username, password, port=None, secure=None, proxy=None)`.",
    lang: "python",
    template: `[[0]] ucsmsdk.ucshandle [[1]] UcsHandle

handle = UcsHandle("10.1.2.254", "admin", "password", port=[[2]], secure=[[3]])
handle.[[4]]()
blades = handle.query_classid("computeBlade")
handle.logout()`,
    answers: ["from", "import", "443", "True", "login"],
    distractors: ['"443"', '"True"', "include", "connect", "require"],
    explain: "You cannot `import` a class directly: `import ucsmsdk.ucshandle.UcsHandle` is invalid. `port` is an int and `secure` is a bool. This is the trap behind Q60, Q73 and Q129.",
    errata: "Q60",
  },
  {
    id: "fb-dockerfile",
    domain: 4,
    sectionId: "d4-4-6",
    title: "Dockerfile instructions",
    prompt: "Complete the Dockerfile from the comments.",
    lang: "dockerfile",
    template: `[[0]] python:3.11-slim                 # base image, must come first
[[1]] /app                             # working directory for what follows
[[2]] requirements.txt .               # copy from the build context
[[3]] pip install -r requirements.txt  # executes at BUILD time, creates a layer
[[4]] 5000                             # documents the listening port
[[5]] ["python", "app.py"]             # default, overridable command at RUN time`,
    answers: ["FROM", "WORKDIR", "COPY", "RUN", "EXPOSE", "CMD"],
    distractors: ["ENTRYPOINT", "LABEL", "PORT", "START", "BASE"],
    explain: "`RUN` runs at build time and `CMD` is the default runtime command (only the last one counts). `ENTRYPOINT` is the fixed executable. `EXPOSE` documents the port but does not publish it.",
  },
  {
    id: "fb-docker-cli",
    domain: 4,
    sectionId: "d4-4-7",
    title: "Docker CLI in a local developer environment",
    prompt: "Build, run (host 8080 to container 80, detached), open a shell inside, and list all containers.",
    lang: "bash",
    template: `docker [[0]] -t myapp:1.0 .
docker run [[1]] -p [[2]]:[[3]] --name web myapp:1.0
docker [[4]] -it web bash
docker [[5]] -a`,
    answers: ["build", "-d", "8080", "80", "exec", "ps"],
    distractors: ["run", "-i", "images", "attach", "logs"],
    explain: "`-p HOST:CONTAINER`: the host side comes first. `docker exec -it` opens a shell in a running container, and `docker ps -a` lists every container including stopped ones.",
  },
  {
    id: "fb-unittest",
    domain: 4,
    sectionId: "d4-4-5",
    title: "Python unittest",
    prompt: "Complete the test class. `my_func()` returns True when it runs normally.",
    lang: "python",
    template: `import unittest
from calc import add

class TestCalc(unittest.[[0]]):
    def [[1]](self):
        self.[[2]](add(2, 3), 5)

    def test_returns_true(self):
        self.[[3]](my_func())

    def test_bad_input(self):
        with self.[[4]](TypeError):
            add("a", 1)

if __name__ == "__main__":
    unittest.[[5]]()`,
    answers: ["TestCase", "test_add", "assertEqual", "assertTrue", "assertRaises", "main"],
    distractors: ["Test", "check_add", "assertSame", "expect", "run"],
    explain: "Test methods must start with `test_`. A function that returns True is checked with `assertTrue`, and `assertRaises` only checks for exceptions (the trap in Q110).",
    errata: "Q110",
  },
  {
    id: "fb-bash",
    domain: 4,
    sectionId: "d4-4-11",
    title: "Bash: variables, venv, redirection",
    prompt: "Complete each line from its comment.",
    lang: "bash",
    template: `$ [[0]] API_KEY=abc123                  # env var for this shell and its children
$ echo [[1]]API_KEY
$ python3 -m [[2]] devenv                  # create a virtual environment
$ [[3]] devenv/bin/activate
$ pip freeze [[4]] requirements.txt        # overwrite the file with the package list
$ tail -n 50 app.log [[5]] grep ERROR >> errors.txt`,
    answers: ["export", "$", "venv", "source", ">", "|"],
    distractors: ["set", "%", "env", "run", ">>", "<"],
    explain: "`>` overwrites, `>>` appends and `|` pipes into the next command. `python3 -m venv devenv` creates an environment named devenv, and `source` activates it.",
  },
  {
    id: "fb-ansible-pkg",
    domain: 5,
    sectionId: "d5-5-8",
    title: "Ansible: package, user, service",
    prompt: "Complete the playbook that installs nginx, creates a user and starts the service.",
    lang: "yaml",
    template: `- hosts: webservers
  [[0]]: yes                      # sudo
  tasks:
    - name: Install nginx
      [[1]]:
        name: nginx
        state: [[2]]
        [[3]]: yes                # run apt-get update first
    - name: Create user
      [[4]]:
        name: webadmin
        state: present
    - name: Start and enable nginx
      [[5]]:
        name: nginx
        state: [[6]]
        enabled: yes`,
    answers: ["become", "apt", "present", "update_cache", "user", "service", "started"],
    distractors: ["sudo", "install", "running", "refresh", "adduser", "daemon"],
    explain: "`become: yes` means sudo. `apt` state is present, absent or latest, and `update_cache` runs apt-get update. `service` state is started, stopped, restarted or reloaded.",
  },
  {
    id: "fb-ansible-backup",
    domain: 5,
    sectionId: "d5-5-8",
    title: "Ansible: back up the running configuration",
    prompt: "Complete the playbook that saves the running configuration of a router to a file.",
    lang: "yaml",
    template: `- hosts: CISCO_ROUTER_01
  gather_facts: false
  connection: [[0]]
  tasks:
    - name: Get running config
      [[1]]:
        commands: show [[2]]
      [[3]]: config
    - name: Save to file
      [[4]]:
        content: "{{ config.[[5]][0] }}"
        dest: "/etc/ansible/configs/{{ inventory_hostname }}.txt"`,
    answers: ["network_cli", "ios_command", "run", "register", "copy", "stdout"],
    distractors: ["ssh", "ios_config", "conf", "output", "save"],
    explain: "`ios_command` runs show commands and `register` saves the output for `copy`. `show run` gives the running configuration, but `show conf` would back up the startup configuration.",
  },
  {
    id: "fb-static-route",
    domain: 6,
    sectionId: "d6-6-2",
    title: "Static route",
    prompt: "PC1 sits behind R1 on 10.10.1.0/24. SRV1 is on 10.10.3.0/24 behind R3, and R3's address on the R1–R3 link is 10.1.1.1. Add the route on R1.",
    lang: "text",
    template: `R1(config)# ip [[0]] [[1]] [[2]] [[3]]`,
    answers: ["route", "10.10.3.0", "255.255.255.0", "10.1.1.1"],
    distractors: ["address", "10.10.3.30", "255.255.255.252", "10.10.3.1", "10.10.1.1"],
    explain: "The syntax is `ip route <destination network> <mask> <next-hop IP>`. The next hop is the directly connected neighbour (10.1.1.1), not R3's LAN address.",
  },
  {
    id: "fb-git",
    domain: 1,
    sectionId: "d1-1-8",
    title: "Git branch workflow",
    prompt: "Fix a bug on a branch, push it, squash-merge it into main, then force-delete the branch.",
    lang: "bash",
    template: `$ git [[0]] -b my-bug-fix          # create AND switch
$ git [[1]] .                      # stage everything
$ git [[2]] -m "Fix timeout"
$ git [[3]] origin my-bug-fix      # send to the remote
$ git checkout main
$ git merge [[4]] my-bug-fix       # all changes as ONE commit
$ git branch [[5]] my-bug-fix      # force delete, no warning`,
    answers: ["checkout", "add", "commit", "push", "--squash", "-D"],
    distractors: ["branch", "stage", "upload", "--rebase", "-d", "pull"],
    explain: "`git checkout -b` (or `git switch -c`) creates and switches branch. `--squash` turns the merge into one commit. `-d` deletes only merged branches, and `-D` forces the delete.",
  },
];
