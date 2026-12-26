# CCNA Automation 200-901 – Study Notes and Interactive Portal

[![Exam](https://img.shields.io/badge/exam-CCNA%20Automation%20200--901-263a58?style=flat-square)](https://learningnetwork.cisco.com/s/ccnaauto-exam-topics)
[![Blueprint](https://img.shields.io/badge/blueprint-CCNAAUTO%20v1.1-263a58?style=flat-square)](https://learningnetwork.cisco.com/s/ccnaauto-exam-topics)
[![Formerly](https://img.shields.io/badge/formerly-DevNet%20Associate-263a58?style=flat-square)](https://learningnetwork.cisco.com/s/ccnaauto-exam-topics)
[![Stack](https://img.shields.io/badge/stack-React%20·%20TypeScript%20·%20Vite-263a58?style=flat-square)](portal)

**Compass** is a free, open study kit for the Cisco CCNA Automation exam (200-901 CCNAAUTO v1.1, formerly DevNet Associate): concise domain-wise notes, and an interactive study portal generated from them, with a chapter reader, exam-style drills, practice papers with a mock exam, and a last-day cram sheet.

<a href="https://wwwin-github.cisco.com/pages/ikataria/CCNA_200-901/"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/open-portal-dark.svg"><img src="docs/open-portal-light.svg" alt="Open the study portal" height="44"></picture></a>

## Highlights

| Feature | What you get |
| --- | --- |
| **Chapter notes** | Six domains, one section per exam objective, with readiness tracking weighted by exam percentage |
| **Flash-drill** | 255 cards built from every practice-bank pattern. Recall and self-grade, or pick from four plausible answers |
| **Fill in the blank** | 22 exercises completing Python `requests`, cURL, RESTCONF, Dockerfile, Ansible and Git from a token bank with look-alike distractors |
| **Drag and drop** | 9 sets: HTTP status codes, planes, OSI layers, ports, DevNet resources, platform auth, product renames, SD-WAN and Git |
| **Read the exhibit** | 24 exhibit-first questions: HTTP responses, YANG trees, diffs, playbooks, sequence diagrams and topologies |
| **Practice papers** | 323 practice-bank questions with corrected answer keys, practice by domain, a 75-question mock exam weighted like the real one, and a retry list |
| **Review tools** | Last-day cram sheet, a 3-week study plan, quick-reference drawer and instant search across every table |

## Exam facts

| Item | Value |
| --- | --- |
| Exam | 200-901 CCNAAUTO v1.1 (this was the "DevNet Associate" exam) |
| Time | 120 minutes, about 90–110 questions (the practice test uses 75) |
| Question types | Multiple choice (single and multi), drag-and-drop, fill-in-the-blank, code reading |
| Price | USD 300 |
| Passing score | Not published. Aim for 85% or higher on the practice bank |

## Domains and weights

| # | Domain | Weight | Notes |
| --- | --- | --- | --- |
| 1 | Software Development and Design | 15% | [01-software-development-and-design.md](01-software-development-and-design.md) |
| 2 | Understanding and Using APIs | **20%** | [02-understanding-and-using-apis.md](02-understanding-and-using-apis.md) |
| 3 | Cisco Platforms and Development | 15% | [03-cisco-platforms-and-development.md](03-cisco-platforms-and-development.md) |
| 4 | Application Deployment and Security | 15% | [04-application-deployment-and-security.md](04-application-deployment-and-security.md) |
| 5 | Infrastructure and Automation | **20%** | [05-infrastructure-and-automation.md](05-infrastructure-and-automation.md) |
| 6 | Network Fundamentals | 15% | [06-network-fundamentals.md](06-network-fundamentals.md) |
| – | Last-day revision | – | [99-last-day-cheat-sheet.md](99-last-day-cheat-sheet.md) |

Each domain file has the same layout:

1. **Core notes**: the simplified theory, one section per exam objective.
2. **Practice-bank patterns**: how the question is usually asked, and the answer to pick.
3. **Answer-key warnings**: places where the practice bank marks something that is wrong or garbled.

## Product name changes in v1.1

The exam now uses the new product names, but most practice questions and docs still use the old ones. Know both.

| New name (exam v1.1) | Old name (in practice papers and docs) |
| --- | --- |
| Cisco Catalyst Center | Cisco DNA Center (DNAC); APIC-EM was the earlier version |
| Cisco Catalyst SD-WAN Manager / Controller / Validator | vManage / vSmart / vBond (Viptela) |
| Cisco XDR | SecureX |
| Cisco Secure Endpoint | AMP for Endpoints (Advanced Malware Protection) |
| Cisco Secure Malware Analytics | Threat Grid |
| Cisco Secure Firewall (exam still says Firepower) | Firepower (FMC, FTD, FDM) |
| Cisco Modeling Labs (CML) | VIRL |
| Webex (messaging) | Webex Teams, Cisco Spark (`api.ciscospark.com`) |

## Suggested 3-week plan

| Week | Focus |
| --- | --- |
| 1 | Domains 2 and 5 (40% of the exam). Practise `curl` and Python `requests` against the free DevNet sandboxes (Meraki, Catalyst Center, IOS XE always-on). |
| 2 | Domains 1 and 3. Do Git commands hands-on. Read one SDK example each for Meraki, Catalyst Center, Webex and UCS. |
| 3 | Domains 4 and 6, then two full practice tests a day. Review every miss against these notes. |

## Exam-day tips

- Most questions are "read this code, request or output and say what it does". Read the exhibit **before** the options.
- In multi-select questions, the question tells you how many to pick. Rule out wrong options first.
- For a 4xx error, look at: wrong header name (`Authentication` vs `Authorization`), wrong method, malformed JSON (missing comma), wrong URL path, or an expired token.
- Know the port numbers, HTTP status codes, Git commands, Dockerfile instructions and NETCONF/RESTCONF operations by heart. They are the cheapest marks on the exam.

## Run the portal locally

Requires Node.js 22 or later.

```bash
git clone https://wwwin-github.cisco.com/ikataria/CCNA_200-901.git
cd CCNA_200-901/portal
npm install
npm run dev      # http://localhost:5173
npm run build    # content audit + typecheck + static build in dist/
```

The build fails if any heading, code block, table row or list item in the notes is dropped, if any drill item links to a section that does not exist, or if a practice-paper answer key is malformed. See [portal/README.md](portal/README.md) for the architecture, keyboard shortcuts and deployment.

## Repository layout

| Path | Contents |
| --- | --- |
| `01-…` to `06-…` | Domain notes (the source of the portal's chapters, flash cards and drag-and-drop sets) |
| `99-last-day-cheat-sheet.md` | Cram sheet |
| `portal/` | The React + TypeScript + Vite study portal |
| `portal/src/data/practice-papers.json` | Practice-paper questions with corrected answer keys |
| `portal/src/data/fillBlanks.ts`, `exhibits.ts` | Hand-written drills, each linked to the notes section it tests |

## Sources

- Cisco: [200-901 CCNAAUTO v1.1 exam topics](https://learningnetwork.cisco.com/s/ccnaauto-exam-topics) and the DevNet documentation for each platform.
- The 324-question main practice bank in [ikataria/ccna-200-901-practice](https://wwwin-github.cisco.com/ikataria/ccna-200-901-practice) (the video set is not included). Answer keys the notes identify as wrong are corrected.

## Disclaimer

This is an independent study resource. It is not affiliated with, endorsed by or sponsored by Cisco Systems, Inc. Cisco, CCNA, DevNet and the product names above are trademarks of Cisco Systems, Inc. Exam details can change; always confirm against Cisco's official exam topics before you book.

## Author

Made by **Ishan Kataria**. Sister project: [CCNA 200-301 v2.0 study portal](https://wwwin-github.cisco.com/ikataria/CCNA_200-301).
