# Domain 6 – Network Fundamentals (15%)

## OSI and TCP/IP layers (background)

| OSI layer | TCP/IP layer | Unit | Address | Device | Examples |
| --- | --- | --- | --- | --- | --- |
| 7 Application, 6 Presentation, 5 Session | **Application** | Data | – | – | HTTP, DNS, SSH, TLS |
| 4 Transport | **Transport** | Segment (TCP) / datagram (UDP) | **Port** | Firewall | TCP, UDP |
| 3 Network | Internet | Packet | **IP** | **Router** | IP, ICMP |
| 2 Data link | Network access | Frame | **MAC** | **Switch** | Ethernet, 802.1Q |
| 1 Physical | Network access | Bits | – | Hub, cable | – |

- **TCP** is connection-oriented (three-way handshake SYN, SYN-ACK, ACK), reliable and ordered. Used by HTTP, SSH and NETCONF.
- **UDP** is connectionless, fast, with no retransmission. Used by DNS queries, DHCP, SNMP, NTP, voice and video.
- **Ports**:
  - The **destination** port identifies the **service on the server**.
  - The **source** port (random, 49152 and above) identifies the **application on the client** that receives the reply.
- When a client requests a web page, the **application** layer builds the message and the **transport** layer adds the source port.
- UDP segments are encapsulated inside IP packets.

## 6.1 MAC addresses and VLANs

**MAC address**

- 48 bits, written as 12 hex digits: `00:1A:2B:3C:4D:5E`.
- The **first 3 bytes are the vendor OUI**; the **last 3 bytes are assigned uniquely by the vendor**.
- It **uniquely identifies a network interface in a LAN**. It is a Layer 2 hardware address.
- Broadcast MAC: `FF:FF:FF:FF:FF:FF`.
- A switch **learns source MAC addresses** into its MAC address table and forwards frames by **destination MAC**. It floods frames for unknown destinations.
- **ARP** maps an IP address to a MAC address on the local subnet.

**VLAN (802.1Q)**

- A VLAN **logically splits one large broadcast domain into smaller ones**. One VLAN is one broadcast domain and usually one IP subnet.
- A broadcast in VLAN 20 is seen **only by devices in VLAN 20**, across every switch that carries it.
- **Access port**: carries one VLAN, untagged. Used for PCs, phones and printers.
- **Trunk port**: carries many VLANs, each with an 802.1Q tag. The **native VLAN** is sent untagged (default VLAN 1). Used between switches, and between a switch and a router.
- Traffic **between VLANs needs a router or a Layer 3 switch** (inter-VLAN routing).
- Benefits: security, smaller broadcast domains, logical grouping regardless of location.

## 6.2 IP addresses, masks, routes and gateways

- **IPv4** is 32 bits in dotted decimal. **IPv6** is 128 bits in hex, for example `2001:db8::1`.
- **Private ranges** (RFC 1918): `10.0.0.0/8`, `172.16.0.0/12` (172.16–172.31), `192.168.0.0/16`. Loopback: `127.0.0.1`. APIPA (no DHCP): `169.254.x.x`.
- **Subnet mask / prefix**:
  - It splits the address into a **network part** and a **host part**. `/24` = `255.255.255.0` means 24 network bits.
  - Usable hosts = **2^(host bits) − 2**. You lose the network address and the broadcast address.

| Prefix | Mask | Block size | Usable hosts |
| --- | --- | --- | --- |
| /24 | 255.255.255.0 | 256 | 254 |
| /25 | 255.255.255.128 | 128 | 126 |
| /26 | 255.255.255.192 | 64 | 62 |
| /27 | 255.255.255.224 | 32 | 30 |
| /28 | 255.255.255.240 | 16 | 14 |
| /29 | 255.255.255.248 | 8 | 6 |
| /30 | 255.255.255.252 | 4 | 2 (point-to-point links) |
| /16 | 255.255.0.0 | 65,536 | 65,534 |

Subnetting rules:

- A subnet must **start on a multiple of its block size**. For `/26` the valid starts are .0, .64, .128 and .192, so **`172.16.0.96/26` is invalid**.
- The broadcast address is the last address in the block. For `10.250.20.20/26` the block is .0–.63, so the broadcast is **.63**. Pinging .63 reaches every host in that subnet on the same VLAN.

**Default gateway**

- The router interface on your subnet. It receives packets **for destinations with no more specific route**, which means anything off the local subnet.
- If it is wrong or missing, you can reach the local subnet but nothing beyond it.

**Routing table**

- Each entry has a **destination network/prefix**, the **next-hop IP or outgoing interface**, the metric and the administrative distance.
- The router picks the **longest prefix match** first.
- Sources: connected, static, dynamic (OSPF, EIGRP, BGP) and the default route `0.0.0.0/0`.
- Static route syntax: `ip route <destination-network> <mask> <next-hop-IP>`. Example: `ip route 10.10.3.0 255.255.255.0 10.1.1.1`.
- The `ip address` command must be entered in **interface configuration mode** (`interface g0/0`). Entered in global mode it is rejected.

## 6.3 Common network components

| Device | Layer | Function |
| --- | --- | --- |
| Hub (obsolete) | 1 | Repeats bits out of every port |
| **Switch** | 2 | Forwards frames by **MAC**. Each port is its own collision domain. VLANs. Connects end devices (PCs, **IP phones, printers**) at the access layer. |
| **Router** | 3 | Forwards packets by **IP** between networks. **Connects network segments and broadcast domains.** Runs routing protocols. |
| Layer 3 switch | 2 + 3 | Switching plus inter-VLAN routing in hardware |
| **Firewall** | 3–7 | **Monitors and controls traffic using security rules.** Examines both directions and is a barrier between network zones. **Stateful** firewalls track connection state (setup, data transfer, teardown). NGFWs add application awareness and IPS. |
| **Load balancer** | 4 / 7 | Spreads traffic across servers. Health checks, high availability. |
| Proxy / reverse proxy | 7 | Makes requests on behalf of clients / fronts servers |
| Access point / WLC | 2 | Wireless access / central control of APs |
| IDS / IPS | 3–7 | Detects / blocks attacks |

Switch forwarding methods:

- **Store-and-forward**: receives the whole frame and checks the CRC. Has the most latency.
- **Cut-through**:
  - **Fast-forward**: forwards after reading the destination MAC. Lowest latency, but **frames with errors can be forwarded**.
  - **Fragment-free**: forwards after the first 64 bytes, which is a compromise.

## 6.4 Reading topology diagrams

- **Lines** are links. Labels show **interfaces** (Gi0/1, Fa0/5, S0/0/0) and **subnets** (10.1.1.0/30).
- A `/30` is typical for **router-to-router** (serial or WAN) links. A `/24` is typical for a LAN.
- **DCE** marks the end of a serial link that provides the clock.
- Devices on the **same switch or VLAN with the same subnet** talk directly. Different subnets need a router.
- Count a router's serial interfaces from the labels. For example, R2 with S0/0/0 and S0/0/1 has **two connected serial interfaces**.
- Port values on firewalls or load balancers, such as "LB :443 to web servers :8080", show what must be allowed through.

## 6.5 Management, control and data planes

| Plane | What it handles | Examples |
| --- | --- | --- |
| **Management** | Traffic **to the device for managing it**: configuration changes and monitoring | **SSH, Telnet, NETCONF, RESTCONF, SNMP**, syslog, HTTPS GUI |
| **Control** | The **device's brain**: builds the tables that decide where traffic goes. Protocols addressed to the device. | **Routing protocols (OSPF, EIGRP, BGP)**, STP, ARP, LACP, CDP; signalling protocols |
| **Data** (forwarding) | **Transit traffic** moving **through** the device. **Hardware forwarding decisions** (ASICs). | User packets, frames being switched, ACL and QoS enforcement |

In SDN, the control plane is **centralised in a controller** and the data plane stays on the devices.

## 6.6 IP services

| Service | Port | What it does |
| --- | --- | --- |
| **DHCP** | UDP **67** (server) / **68** (client) | Gives out IP address, mask, gateway and DNS automatically. Four steps (**DORA**): **D**iscover, **O**ffer, **R**equest, **A**cknowledge. A DHCP relay (`ip helper-address`) forwards requests across routers. |
| **DNS** | UDP/TCP **53** | **Translates hostnames to IP addresses** (a directory lookup). Records: **A** (IPv4), **AAAA** (IPv6), **CNAME** (**alias** to another name), MX (mail), NS (name server), PTR (reverse lookup), SOA, TXT. |
| **NAT** | – | Translates private addresses to public ones. **Static NAT**: one-to-one, fixed (for inbound access to servers). **Dynamic NAT**: automatic mapping of inside local addresses to inside global addresses from a **pool**. **PAT / overload**: many-to-one using ports, the most common. Terms: inside local (private), inside global (public). |
| **SNMP** | UDP **161** (polling), **162** (traps) | Monitoring. A manager polls agents; agents send **traps** or informs. **MIB** and **OID** identify values. v1/v2c use plain-text community strings; **v3** adds authentication and encryption. |
| **NTP** | UDP **123** | Synchronises clocks. **Stratum** = distance from the reference clock (stratum 0 is an atomic or GPS clock). Accurate time matters for logs, certificates and authentication. |

## 6.7 Port numbers to memorise

| Port | Protocol | Port | Protocol |
| --- | --- | --- | --- |
| 20/21 | FTP | 161/162 | SNMP / SNMP trap (UDP) |
| **22** | **SSH** (also SCP and SFTP) | 389 / 636 | LDAP / LDAPS |
| **23** | **Telnet** | **443** | **HTTPS**, **RESTCONF** |
| 25 | SMTP | 514 | Syslog (UDP) |
| **53** | **DNS** | **830** | **NETCONF over SSH** |
| 67/68 | DHCP | 3389 | RDP |
| 69 | TFTP | 8080 / **8008** / 8443 | HTTP / HTTPS alternate ports |
| **80** | **HTTP** | 9339 | gNMI (gRPC) |
| 110 / 143 | POP3 / IMAP | 9060 | ISE ERS API |
| 123 | NTP (UDP) | 3306 / 5432 | MySQL / PostgreSQL |

## 6.8 Diagnosing application connectivity

| Symptom | Likely cause | Check or fix |
| --- | --- | --- |
| Works from inside but external users cannot reach the app; a webhook cannot reach your laptop | **NAT**: the private IP is not reachable from the internet, or there is no static NAT / port forward | Add static NAT or a port forward, or use a public endpoint or tunnel |
| Connection refused or timed out on one port; ping works | **Transport port blocked** by a firewall or ACL, or the service is not listening | `telnet host port`, `nc -zv host port`, `curl -v`, check firewall rules, `netstat -an` / `ss -tlnp` on the server |
| ICMP "**communication administratively prohibited**" | An **access list (ACL)** on the path is blocking the traffic | Fix the ACL |
| ICMP "**time exceeded in-transit**" (TTL expired) | **A routing loop**: a router is sending packets the wrong way | `traceroute`, fix the routing |
| Internal resources fail but the slower external repository works | **Proxy**: the tool sends internal requests through the proxy | Add the host to `NO_PROXY` / proxy bypass |
| Internal apps unreachable from home, or everything breaks when the VPN connects | **VPN**: the tunnel is down, split-tunnel routing is wrong, or subnets overlap | Check VPN status and routes |
| Fails exactly every second attempt, from all clients | **Load balancer** with one bad backend server | Check pool health |
| Name works by IP but not by hostname | **DNS** | `nslookup` / `dig` |
| Reachable inside the subnet only | Missing or wrong **default gateway** | `ip route`, `route -n` |

Tools:

- `ping`: reachability (ICMP).
- **`traceroute` / `tracert`**: **finds which router drops or delays packets**.
- `nslookup`, `dig`: DNS.
- `ifconfig` / `ip addr` (Linux and macOS), `ipconfig` (Windows): your IP settings.
- `netstat` / `ss`: open connections and listening ports.
- `arp -a`: ARP cache.
- `curl -v`: test HTTP.

## 6.9 How network constraints affect applications

| Constraint | Effect |
| --- | --- |
| **Bandwidth** (throughput) | Large transfers are slow; congestion |
| **Latency** (delay; round-trip time) | Slow responses; chatty APIs (many small calls) suffer most. Voice needs less than 150 ms one-way. |
| **Jitter** (variation in delay) | Choppy voice and video |
| **Packet loss** | Retransmissions in TCP; gaps in voice and video. **Video and voice are drop-sensitive and delay-sensitive.** |
| MTU / fragmentation | Large packets dropped (common over VPN tunnels) |
| Firewalls, NAT, proxies | Blocked ports, broken inbound connections, connection timeouts |
| Device CPU | Heavy API or automation jobs on a controller or device (for example, generating log bundles) can **spike the CPU and delay forwarding**, causing poor voice quality |

How to handle them: QoS (prioritise voice and video), caching, pagination, compression, fewer API round trips, scheduling heavy jobs off-hours, and CDNs or edge computing.

## Practice-bank patterns

| Question pattern | Pick this |
| --- | --- |
| Control plane (choose 2) | Signalling protocols to the device; BGP to the device |
| Management plane (choose 2) | Configuration-change protocols; NETCONF to the device |
| Data plane (choose 2) | Transit traffic; hardware forwarding decisions |
| Routing protocol traffic | Control plane |
| What is unique about the data plane | Forwards data through the device |
| Local updates fail, slow external repository works | The utility uses a proxy for the internal resource |
| What Layer 2 switches use to forward | MAC address |
| Hardware address of an interface | MAC address |
| Purpose of a MAC address | Uniquely identify a network interface in a LAN |
| How a MAC address is built | OUI (first 3 bytes) + vendor-assigned (last 3 bytes) |
| NETCONF default port | 830 |
| Moves traffic between broadcast domains | Router |
| Role of a router | Connects network segments |
| "Administratively prohibited" | An ACL is blocking |
| "Time exceeded in-transit" | A router is sending packets the wrong way (loop) |
| Detail in a routing table | Destination next hop or outgoing interface |
| Two NAT types | Static, dynamic |
| Dynamic NAT | Automatic mapping of inside local to inside global |
| Fails 1 of 2 times from every client | Load balancer |
| Daily log bundle hurts voice quality | Controller CPU spike delays voice packets |
| Why split client and server subnets | Router can deny internet access to the servers; subnets limit failures |
| Default gateway | Receives packets with no explicit next hop |
| Drag-and-drop components | DNS server, firewall, load balancer, reverse proxy (see the descriptions in 4.9) |
| DNS alias record | CNAME |
| Directory lookup of hostnames and IPs | DNS |
| Device that filters by security rules | Firewall |
| Ping to the /26 broadcast address .63 | Yes, PC2 replies if both ports are in the same VLAN |
| Devices on access switches (choose 3) | Desktops, IP phones, printers |
| Static route to SRV1 (10.10.3.0/24) | `ip route 10.10.3.0 255.255.255.0 10.1.1.1` |
| Standard firewall (choose 3) | Examines both directions; barrier between networks; has a presence on the network |
| VLAN truth | Splits a large broadcast domain into smaller ones |
| Broadcast in VLAN 20 | Seen only by VLAN 20 devices |
| Video traffic | Drop-sensitive |
| `ip address` rejected at `R1(config)#` | Wrong context (must be in interface mode) |
| TCP/UDP (choose 3) | UDP inside IP packets; destination port = server application; source port = client application for replies |
| Destination port 8008 | HTTP |
| Stateful firewall | Knows the connection phase (setup, transfer, teardown) |
| Plan with `172.16.0.96/26` | Invalid block (/26 must start at 0, 64, 128 or 192) |
| Layers that encapsulate the request and assign the source port | Transport, application |
| IP information on Linux or macOS | `ifconfig` |
| Segmenting with an L2 switch (choose 2) | More user bandwidth; isolates traffic between segments |
| DNS query destination | DNS server IP, port 53 |
| Most common cause of outages | Manual misconfiguration |
| Cut-through fast-forward | Frames with errors can be forwarded |

## Answer-key warnings

- **Q322, "Find which router drops or delays packets".** The key marks *netstat*. That is wrong; the options were merged when the bank was built. The correct answer is **traceroute**. `netstat` shows local connections and ports.
- **Q108, "The PC-C subnet can hold 256 hosts".** A `/24` has 256 **addresses** but only **254 usable hosts**. Pick it here because the other options are clearly false, but remember the rule: 2^n − 2.
