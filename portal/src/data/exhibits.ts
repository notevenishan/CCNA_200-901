export interface Exhibit {
  id: string;
  domain: number;
  sectionId: string;
  kind: string;
  lang: string;
  exhibit: string;
  question: string;
  /** Options may contain `inline code`. */
  options: string[];
  correct: number[];
  explain: string;
  errata?: string;
}

export const exhibits: Exhibit[] = [
  {
    id: "ex-http-parts",
    domain: 2,
    sectionId: "d2-2-6",
    kind: "HTTP response",
    lang: "http",
    exhibit: `HTTP/1.1 200 OK
Date: Mon, 27 Jul 2009 12:28:53 GMT
Server: nginx
Last-Modified: Wed, 22 Jan 2020 19:15:56 GMT
Content-Length: 88
Content-Type: application/json
Connection: keep-alive

{"id": "a123456bcde", "status": "online", "type": "switch"}`,
    question: "Which item in the exhibit is part of the response headers?",
    options: ["`Content-Type: application/json`", "`HTTP/1.1 200 OK`", '`"type": "switch"`', '`"id": "a123456bcde"`'],
    correct: [0],
    explain: "The first line is the status line (version, code, reason). The `Key: value` lines after it are headers, and the JSON after the blank line is the body.",
  },
  {
    id: "ex-webex-401",
    domain: 2,
    sectionId: "d2-2-5",
    kind: "cURL + HTTP response",
    lang: "bash",
    exhibit: `$ curl -i -X GET "https://webexapis.com/v1/messages?roomId=Y2lzY29zcGFyazovL3VzL1JPT00v..." \\
    -H "Authorization: Bearer Fj2zzzykEa091ic9GK2j8LtE1Hk1H6oRHPQdw1Pat60i7ndtHHn"

HTTP/1.1 401 Unauthorized
Content-Type: application/json
TrackingID: ROUTER_5E0FDC8C-EB6F-01BB-00EF-806BF1BD00EF

{"message": "The request requires a valid access token set in the Authorization request header."}`,
    question: "The header name, scheme and required roomId are all correct. What is the most likely cause?",
    options: ["The access token is expired or invalid", "The request body is missing", "The user lacks permission to read the space (403)", "GET is not supported on /messages"],
    correct: [0],
    explain: "A 401 means not authenticated. When the `Authorization: Bearer` header is present and spelled correctly, the token itself is the problem (for example, personal tokens expire after 12 hours). Lack of permission would be 403.",
  },
  {
    id: "ex-asa-400",
    domain: 2,
    sectionId: "d2-2-5",
    kind: "Request + error",
    lang: "json",
    exhibit: `POST https://<ASA_IP>/api/access/global/rules
{
  "destinationAddress": { "kind": "IPv4Address", "value": "10.1.1.1" },
  "remarks": [],
  "active": true
  "permit": true,
  "sourceAddress": { "kind": "IPv4Address", "value": "192.168.1.1" }
}

400 Bad Request
{"messages":[{"level":"Error","code":"JSON-PARSE-ERROR","details":"Unexpected character ('\\"' (code 34))"}]}`,
    question: "What caused the error?",
    options: ["The JSON payload has a formatting issue", "The resource does not support POST", "The API does not accept JSON payloads", "A field is not supported by the resource"],
    correct: [0],
    explain: 'There is a missing comma after `"active": true`. A 400 with JSON-PARSE-ERROR always points at the body syntax.',
  },
  {
    id: "ex-429",
    domain: 2,
    sectionId: "d2-2-3",
    kind: "HTTP response",
    lang: "http",
    exhibit: `HTTP/1.1 429 Too Many Requests
Retry-After: 2
Content-Type: application/json

{"errors": ["API rate limit exceeded for organization"]}`,
    question: "A Meraki script loops over 400 networks and starts receiving this. What should it do?",
    options: ["Wait the Retry-After interval, then retry with back-off", "Re-authenticate with a new API key", "Switch to pagination with perPage=1000", "Retry immediately; 4xx errors are transient"],
    correct: [0],
    explain: "429 is rate limiting (Meraki allows about 10 calls per second per organisation). Honour `Retry-After` and back off. Pagination is the answer to large result sets, not to request rate.",
  },
  {
    id: "ex-yang-tree",
    domain: 5,
    sectionId: "d5-5-11",
    kind: "YANG tree",
    lang: "text",
    exhibit: `module: ietf-interfaces
  +--rw interfaces
     +--rw interface* [name]
        +--rw name           string
        +--rw description?   string
        +--rw enabled?       boolean
        +--ro oper-status    enumeration
        +--rw ipv4-address*  inet:ipv4-address
  +--rw logging
     +--rw monitor!`,
    question: "Which two statements are correct? (Choose two.)",
    options: [
      "`interface` is a list whose entries are identified by the key `name`",
      "`oper-status` is read-only operational state",
      "`description` is mandatory",
      "`ipv4-address` holds exactly one address",
      "`monitor` is a leaf",
    ],
    correct: [0, 1],
    explain: "`*` plus `[name]` marks a list keyed by name, `ro` means state data (`config false`) and `?` means optional. `ipv4-address*` is a leaf-list, so it holds many values. `!` marks a presence container.",
  },
  {
    id: "ex-yang-union",
    domain: 5,
    sectionId: "d5-5-11",
    kind: "YANG model",
    lang: "yang",
    exhibit: `leaf IPPeer {
  type union {
    type inet:ipv4-address;
    type inet:ipv6-address;
  }
}`,
    question: "Which JSON is a valid instance of this node?",
    options: ['`{"IPPeer": "10.1.1.1"}`', '`{"IPPeer": ["10.1.1.1"]}`', '`{"IPPeer": "10.1.1.1 2001:db::1"}`', '`{"IPPeer": ["10.1.1.1", "2001:db::1"]}`'],
    correct: [0],
    explain: "A leaf holds one value. A union only means that value may be IPv4 or IPv6. Only a leaf-list is encoded as a JSON array. The practice bank's key for Q117 wrongly marks the list form.",
    errata: "Q117",
  },
  {
    id: "ex-diff-old",
    domain: 5,
    sectionId: "d5-5-12",
    kind: "Unified diff",
    lang: "diff",
    exhibit: `--- fish.py   2020-01-02 09:41:02
+++ cat.py    2020-01-02 09:41:06
@@ -160,11 +160,12 @@
     def single_request_timeout(self, value):
-        assert value is None or value > 0
+        if value is not None and value <= 0:
+            raise ValueError("must be positive")
         self._single_request_timeout = value`,
    question: "Which line exists only in fish.py?",
    options: ["`assert value is None or value > 0`", "`if value is not None and value <= 0:`", '`raise ValueError("must be positive")`', "`self._single_request_timeout = value`"],
    correct: [0],
    explain: "`---` is the original file and `-` lines exist only there. `+` lines exist only in the new file (cat.py), and lines starting with a space are context present in both.",
  },
  {
    id: "ex-diff-hunk",
    domain: 5,
    sectionId: "d5-5-12",
    kind: "Unified diff",
    lang: "diff",
    exhibit: `@@ -88,10 +88,6 @@`,
    question: "What does this hunk header mean?",
    options: [
      "Old file from line 88 for 10 lines; new file from line 88 for 6 lines",
      "Lines 88 to 10 were removed and lines 88 to 6 were added",
      "10 lines were added and 6 were removed at line 88",
      "Commit 88 changed 10 files and 6 functions",
    ],
    correct: [0],
    explain: "The format is `@@ -start,count +start,count @@`, with old-file numbers after `-` and new-file numbers after `+`. A valid header never contains dates.",
  },
  {
    id: "ex-dnac-loop",
    domain: 5,
    sectionId: "d5-5-7",
    kind: "Python script",
    lang: "python",
    exhibit: `def process_devices(dnac, token):
    url = "https://{}/api/v1/network-device".format(dnac["host"])
    headers["x-auth-token"] = token
    response = requests.get(url, headers=headers, verify=False)
    data = response.json()
    for item in data["response"]:
        print(item["hostname"], " ", item["managementIpAddress"])`,
    question: "What does the function do?",
    options: [
      "Loops through the returned devices and prints each device name and management IP",
      "Counts and prints the number of devices",
      "Writes device names and IPs to an output file",
      "Prints the device type and management IP of each device",
    ],
    correct: [0],
    explain: "GET /network-device returns a list under `response`. The loop prints `hostname` and `managementIpAddress` to the screen; nothing is written to a file.",
  },
  {
    id: "ex-ansible-conf",
    domain: 5,
    sectionId: "d5-5-8",
    kind: "Ansible playbook",
    lang: "yaml",
    exhibit: `- hosts: CISCO_ROUTER_01
  gather_facts: true
  connection: network_cli
  tasks:
    - name: show conf
      ios_command:
        commands:
          - show conf
      register: config
    - name: save output to /etc/ansible/configs
      copy:
        content: "{{ config.stdout[0] }}"
        dest: "/etc/ansible/configs/show_conf_{{ inventory_hostname }}.txt"`,
    question: "What is the result of running this playbook?",
    options: ["It backs up the startup configuration", "It backs up the running configuration", "It copies a new startup configuration to the router", "It pushes a new running configuration"],
    correct: [0],
    explain: "`show conf` (show configuration) displays the startup configuration, while `show run` would back up the running configuration. `ios_command` only reads, and `copy` writes the output to a local file.",
  },
  {
    id: "ex-bash-ndir",
    domain: 5,
    sectionId: "d5-5-9",
    kind: "Bash script",
    lang: "bash",
    exhibit: `#!/bin/bash
read ndir
while [ -d "$ndir" ]
do
  cd $ndir
done
mkdir $ndir`,
    question: "What does the script do?",
    options: [
      "Waits for input, keeps entering directories with that name while they exist, then creates one",
      "Enters a directory literally named $ndir and creates another",
      "Enters the given directory once and creates a sibling with the same name",
      "Loops over every directory in the current folder and creates a subdirectory in each",
    ],
    correct: [0],
    explain: "`read` waits for input and `[ -d ]` tests whether a directory exists. The while loop descends as long as a directory with that name exists, then `mkdir` creates it.",
  },
  {
    id: "ex-netconf-reply",
    domain: 5,
    sectionId: "d5-5-10",
    kind: "NETCONF RPC",
    lang: "xml",
    exhibit: `<rpc message-id="102" xmlns="urn:ietf:params:xml:ns:netconf:base:1.0">
  <get-config>
    <source><running/></source>
  </get-config>
</rpc>`,
    question: "How does the response start?",
    options: ['`<rpc-reply message-id="102">`', '`<rpc-reply message-id="103">`', '`<rpc-response message-id="102">`', '`<rpc-answer message-id="">`'],
    correct: [0],
    explain: "The first node is always `<rpc-reply>` and it echoes the request's `message-id`. It then contains `<data>`, `<ok/>` or `<rpc-error>`.",
  },
  {
    id: "ex-seq-401",
    domain: 5,
    sectionId: "d5-5-14",
    kind: "Sequence diagram",
    lang: "text",
    exhibit: `curl -i -k -X "GET" "https://172.18.110.64:443/restconf/data/Cisco-IOS-XE-native:native/hostname" \\
     -H 'Accept: application/yang-data+json'

 Client                                  Router
   |  HTTP GET /restconf/data/...hostname  |
   |-------------------------------------->|
   |  HTTP 401 Unauthorized                |
   |<--------------------------------------|`,
    question: "Which change resolves the issue?",
    options: ["Add `-u cisco:cisco` (Basic credentials)", "Change the method to POST", "Remove the Accept header", "Add `Content-Type: application/yang-data+json`"],
    correct: [0],
    explain: "IOS XE RESTCONF requires Basic authentication. The request sends no credentials, so the router answers 401. Content-Type only matters when you send a body.",
  },
  {
    id: "ex-restconf-204",
    domain: 3,
    sectionId: "d3-3-8",
    kind: "YANG + RESTCONF",
    lang: "bash",
    exhibit: `$ pyang -f tree Cisco-IOS-XE-native.yang
module: Cisco-IOS-XE-native
  +--rw native
     +--rw logging
        +--rw monitor!
           +--rw severity?   logging-level-type

$ curl --insecure -X PATCH "https://ios-xe-mgmt:9443/restconf/data/Cisco-IOS-XE-native:native" \\
    -H 'Accept: application/yang-data+json' -H 'Content-Type: application/yang-data+json' \\
    -d '{"Cisco-IOS-XE-native:native": {"logging": {"monitor": {"severity": "alerts"}}}}'
< HTTP/1.1 204 No Content`,
    question: "What does the 204 response tell you?",
    options: [
      "The severity was updated, or created if it was not present",
      "The query retrieved the severity level",
      "The update failed because of an invalid path",
      "The query failed to retrieve the severity",
    ],
    correct: [0],
    explain: "PATCH is a merge: it updates the value or creates it if missing. Success returns 204 No Content, while an invalid path would return 404 or 400.",
  },
  {
    id: "ex-nxos-clid",
    domain: 3,
    sectionId: "d3-3-6",
    kind: "NX-OS on-box Python",
    lang: "python",
    exhibit: `>>> from cli import *
>>> import json
>>> cli('configure terminal ; interface loopback 5 ; no shut')
>>> intflist = json.loads(clid('show interface brief'))
>>> i = 0
>>> while i < len(intflist['TABLE_interface']['ROW_interface']):
...     intf = intflist['TABLE_interface']['ROW_interface'][i]
...     i = i + 1
...     if intf['state'] == 'up':
...         print(intf['interface'])`,
    question: "What are two effects of running the script? (Choose two.)",
    options: ["Configures interface loopback 5", "Prints only interfaces in the up state", "Shuts down loopback 5", "Prints only admin-down interfaces", "Prints details of the TABLE interface"],
    correct: [0, 1],
    explain: '`cli()` runs commands separated by " ; " (here: configure lo5, no shut). `clid()` returns JSON, and the loop prints interfaces whose state is up.',
  },
  {
    id: "ex-ucshandle",
    domain: 3,
    sectionId: "d3-3-1",
    kind: "SDK documentation",
    lang: "python",
    exhibit: `class ucsmsdk.ucshandle.UcsHandle(ip, username, password, port=None, secure=None, proxy=None)
    ip (str)          IP or hostname of the UCS server
    username (str)    username configured on the server
    password (str)    password configured on the server
    port (int)        port number for the connection
    secure (bool)     True for a secure connection
    proxy (str)       proxy object`,
    question: "Which snippet correctly creates a handle?",
    options: [
      '`from ucsmsdk.ucshandle import UcsHandle` then `UcsHandle(ip="10.1.2.254", username="admin", password="password", port=443, secure=True)`',
      '`import ucsmsdk.ucshandle.UcsHandle` then `UcsHandle("10.1.2.254", "admin", "password", port=443, secure=1)`',
      '`from ucsmsdk.ucshandle import UcsHandle` then `UcsHandle("10.1.2.254", "admin", "password", port="443", secure=True)`',
      '`from ucsmsdk.ucshandle import UcsHandle` then `UcsHandle("10.1.2.254", "admin", "password", port="443", secure=1)`',
    ],
    correct: [0],
    explain: "You cannot `import` a class, so the second option fails (it's the one the practice key marks for Q60, Q73 and Q129). Match the documented types: `port` is an int and `secure` is a bool.",
    errata: "Q60",
  },
  {
    id: "ex-docker-p",
    domain: 4,
    sectionId: "d4-4-7",
    kind: "Docker CLI",
    lang: "bash",
    exhibit: `$ docker run -d -p 3000:5000 f877cbf2ff33`,
    question: "A process on the host wants to reach the service in this container. Which port does it connect to?",
    options: ["3000", "5000", "Any port between 3000 and 5000", "Only outbound connections are possible"],
    correct: [0],
    explain: "`-p HOST:CONTAINER`: the host's port 3000 is forwarded to port 5000 inside the container.",
  },
  {
    id: "ex-dockerfile-expose",
    domain: 4,
    sectionId: "d4-4-6",
    kind: "Dockerfile",
    lang: "dockerfile",
    exhibit: `FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
EXPOSE 5000
CMD ["python", "app.py"]`,
    question: "Which two statements are true? (Choose two.)",
    options: [
      "`RUN` executes during `docker build` and creates a layer",
      "`EXPOSE 5000` documents the port but does not publish it to the host",
      "`CMD` runs during `docker build`",
      "`EXPOSE 5000` makes the app reachable on host port 5000",
      "`WORKDIR` must be the first instruction",
    ],
    correct: [0, 1],
    explain: "`FROM` comes first and `RUN` runs at build time. `CMD` is the default command at container start. Publishing a port needs `docker run -p`.",
  },
  {
    id: "ex-502",
    domain: 4,
    sectionId: "d4-4-9",
    kind: "HTTP response",
    lang: "http",
    exhibit: `$ curl -i https://app.example.com/
HTTP/1.1 502 Bad Gateway
Server: nginx
Content-Type: text/html`,
    question: "NGINX load-balances this application. Which action solves the problem?",
    options: ["Fix the server configuration behind the load balancer", "Bring the load balancer to the active state", "Fix errors in the client's cURL request", "Change the load balancer's default gateway"],
    correct: [0],
    explain: "502 means the proxy or load balancer got a bad reply from the backend. NGINX itself answered, so it is up, and a 5xx is not a client error.",
  },
  {
    id: "ex-json-path",
    domain: 1,
    sectionId: "d1-1-2",
    kind: "JSON payload",
    lang: "json",
    exhibit: `{
  "items": [
    {
      "kind": "object#NetworkObj",
      "name": "db01",
      "host": { "kind": "IPv4address", "value": "172.16.0.11" },
      "objectId": "db01"
    }
  ]
}`,
    question: 'The JSON was parsed into `data`. Which expression returns "172.16.0.11"?',
    options: ["`data['items'][0]['host']['value']`", "`data['items'][1]['host']['value']`", "`data['items']['host']['value']`", "`data['items']['host'][1]`"],
    correct: [0],
    explain: "`items` is a list, so you index it with `[0]` for the first element. `host` is an object (dict), so you index it by key.",
  },
  {
    id: "ex-xml-json",
    domain: 1,
    sectionId: "d1-1-1",
    kind: "XML payload",
    lang: "xml",
    exhibit: `<books>
  <science>
    <biology>10.00</biology>
    <geology>9.00</geology>
  </science>
  <math>
    <calculus>20.00</calculus>
  </math>
</books>`,
    question: "Which JSON is equivalent and valid?",
    options: [
      '`{"books": {"science": {"biology": "10.00", "geology": "9.00"}, "math": {"calculus": "20.00"}}}`',
      '`{"books": ["science": {"biology": "10.00", "geology": "9.00"}, "math": {"calculus": "20.00"}]}`',
      '`[{"books": {"science": {"biology": "10.00"}}}]`',
      '`{"books": ["science", {"biology": "10.00"}, "math", {"calculus": "20.00"}]}`',
    ],
    correct: [0],
    explain: "Nested elements become nested objects. An array cannot contain `key: value` pairs, which is why the option the practice key marks for Q33 and Q114 is invalid JSON.",
    errata: "Q33",
  },
  {
    id: "ex-subnet-ping",
    domain: 6,
    sectionId: "d6-6-2",
    kind: "Addressing",
    lang: "text",
    exhibit: `PC1  10.250.20.20/26  ──┐
                          ├── Catalyst Layer 2 switch
PC2  10.250.20.50/26  ──┘

PC1> ping 10.250.20.63`,
    question: "Will PC2 respond?",
    options: ["Yes, if both switch ports are in the same VLAN", "No, .63 is not in PC1's subnet", "No, .63 is not PC2's address", "Yes, if ip routing is enabled on the switch"],
    correct: [0],
    explain: "A /26 has a block size of 64, so .0–.63 is one subnet and .63 is its broadcast address. Every host in that subnet and VLAN replies.",
  },
  {
    id: "ex-topology-route",
    domain: 6,
    sectionId: "d6-6-4",
    kind: "Topology",
    lang: "text",
    exhibit: `PC1 10.10.1.10/24 ── SW1 ── E0/0 10.10.1.1/24  R1
R1 E0/1 10.1.1.2/30   ─────  R3 E0/1 10.1.1.1/30
R1 E0/2 10.1.1.10/30  ─────  R2 E0/2 10.1.1.9/30
R2 E0/3 10.1.1.6/30   ─────  R3 E0/3 10.1.1.5/30
R3 E0/0 10.10.3.1/24  ── SW3 ── SRV1 10.10.3.30/24`,
    question: "Which static route on R1 gives PC1 access to SRV1?",
    options: [
      "`ip route 10.10.3.0 255.255.255.0 10.1.1.1`",
      "`ip route 10.10.1.0 255.255.255.0 10.10.3.1`",
      "`ip route 10.1.1.0 255.255.255.0 10.10.3.1`",
      "`ip route 10.10.3.30 255.255.255.0 10.10.1.1`",
    ],
    correct: [0],
    explain: "The destination is SRV1's network (10.10.3.0/24). The next hop is the neighbour on R1's directly connected link to R3 (10.1.1.1).",
  },
  {
    id: "ex-icmp",
    domain: 6,
    sectionId: "d6-6-8",
    kind: "Packet capture",
    lang: "text",
    exhibit: `No.  Source        Destination   Protocol  Info
14   10.0.5.1      10.0.9.20     ICMP      Destination unreachable (Communication administratively prohibited)`,
    question: "Users cannot reach the web server. What is the cause?",
    options: ["An access list on the path is blocking the traffic", "A routing loop sent packets the wrong way", "NAT translation failed", "The server is overloaded"],
    correct: [0],
    explain: '"Administratively prohibited" means an ACL. "Time exceeded in-transit" (TTL expired) would point to a routing loop.',
  },
];
